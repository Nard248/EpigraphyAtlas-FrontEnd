/**
 * Editor action functions for manipulating the contenteditable DOM.
 * These wrap selections in TEI-mapped <span data-epidoc="..."> elements.
 */

/**
 * Wrap the current selection in a TEI-mapped span.
 * @param tag - TEI element name (e.g., 'hi', 'w', 'persName')
 * @param attrs - Additional attributes (e.g., { rend: 'ligature' })
 */
export function wrapSelection(tag: string, attrs: Record<string, string> = {}) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);

  // Empty elements (lb, gap, space) don't need selected text
  if (range.collapsed && !['lb', 'gap', 'space', 'cb'].includes(tag)) {
    return; // Nothing selected
  }

  const span = document.createElement('span');

  // Build data-epidoc value
  let data = tag;
  if (tag === 'hi' && attrs.rend) data = `hi ${attrs.rend}`;
  if (tag === 'g' && attrs.type) data = `g ${attrs.type}`;
  span.setAttribute('data-epidoc', data);

  // Store all attributes both as individual dataset props (for CSS)
  // and as a JSON blob (for round-trip preservation)
  const attrBlob: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (!v) continue;
    // Map known attrs to dataset for CSS rendering
    if (k === 'value') span.dataset.value = v;
    else if (k === 'system') span.dataset.system = v;
    else if (k === 'subtype') span.dataset.subtype = v;
    else if (k === 'ref') span.dataset.ref = v;
    else if (k === 'cert') span.dataset.cert = v;
    else if (k === 'type') span.dataset.type = v;
    else if (k === 'place') span.dataset.place = v;
    else if (k === 'corresp') span.dataset.corresp = v;
    else if (k === 'ana') span.dataset.ana = v;
    else if (k === 'quantity') span.dataset.quantity = v;
    else if (k === 'xml:id') span.dataset.xmlid = v;

    // Build the XML attr name for the blob
    // 'rend' is already in data-epidoc, 'type' for <g> is also in data-epidoc
    if (k !== 'rend') {
      attrBlob[k] = v;
    }
  }
  // Also store rend/type in the blob for round-trip
  if (attrs.rend) attrBlob['rend'] = attrs.rend;
  if (tag === 'g' && attrs.type) attrBlob['type'] = attrs.type;

  if (Object.keys(attrBlob).length > 0) {
    span.dataset.attrs = JSON.stringify(attrBlob);
  }

  span.appendChild(range.extractContents());
  range.insertNode(span);

  // Move cursor after the inserted span
  range.setStartAfter(span);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Scan the editor for existing xml:ids matching a prefix (e.g. "lig" or "j")
 * and return the next available integer suffix.
 */
export function nextXmlIdNumber(root: HTMLElement, prefix: string): number {
  let max = 0;
  const re = new RegExp(`^${prefix}(\\d+)$`);
  root.querySelectorAll<HTMLElement>('[data-xmlid]').forEach((el) => {
    const id = el.dataset.xmlid || '';
    const m = id.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > max) max = n;
    }
  });
  return max + 1;
}

/**
 * Wrap the current selection as a ligature fragment with the given xml:id.
 * Returns the inserted span, or null if nothing was selected.
 */
export function wrapLigatureFragment(xmlId: string): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return null;

  const span = document.createElement('span');
  span.setAttribute('data-epidoc', 'hi ligature');
  span.dataset.xmlid = xmlId;
  span.dataset.attrs = JSON.stringify({ rend: 'ligature', 'xml:id': xmlId });
  span.appendChild(range.extractContents());
  range.insertNode(span);

  range.setStartAfter(span);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
  return span;
}

/**
 * Append a hidden <join> span at the end of the editor root, linking two ligature ids.
 */
export function insertJoinNode(
  root: HTMLElement,
  joinId: string,
  targets: string[],
  result = 'ligature'
) {
  const targetAttr = targets.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
  const span = document.createElement('span');
  span.setAttribute('data-epidoc', 'join');
  span.style.display = 'none';
  span.dataset.attrs = JSON.stringify({
    'xml:id': joinId,
    result,
    target: targetAttr,
  });
  root.appendChild(span);
}

/**
 * Insert a pre-built XML fragment (e.g. the full nested `<date>` template)
 * at the current selection. Replaces selected text if any.
 */
export function insertXMLFragment(fragment: DocumentFragment) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (!range.collapsed) range.deleteContents();

  // Capture last child BEFORE inserting — after insertNode, the fragment is empty
  const lastChild = fragment.lastChild;
  range.insertNode(fragment);

  if (lastChild) {
    range.setStartAfter(lastChild);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
}

/**
 * Insert an empty element (lb, gap, space, cb) at cursor position.
 */
export function insertEmpty(kind: string, attrs: Record<string, string> = {}) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);

  const span = document.createElement('span');
  span.setAttribute('data-epidoc', kind);

  // Store attributes for gap/space/cb
  if (kind === 'gap') {
    span.setAttribute('data-gap-reason', attrs.reason || 'lost');
    span.setAttribute('data-gap-unit', attrs.unit || 'char');
    span.setAttribute('data-gap-extent', attrs.extent || 'unknown');
  }
  if (kind === 'space') {
    span.setAttribute('data-space-extent', attrs.extent || '1');
  }
  if (kind === 'cb') {
    span.setAttribute('data-n', attrs.n || '');
  }

  range.insertNode(span);
  range.setStartAfter(span);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Create an abbreviation with hidden expansion.
 * Wraps selected text as abbreviation, prompts for expansion text.
 */
export function wrapAbbreviation(expansionText: string, ana?: string) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return;

  // Build <expan [ana]><abbr>SELECTED</abbr><ex>EXPANSION</ex></expan>.
  // The expansion (ex) is a visible sibling (shown in brackets via CSS), and
  // honorific status is carried solely by @ana — never an <emph> wrapper (5b).
  const expan = document.createElement('span');
  expan.setAttribute('data-epidoc', 'expan');
  if (ana) {
    expan.dataset.ana = ana;
    expan.dataset.attrs = JSON.stringify({ ana });
  }

  const abbr = document.createElement('span');
  abbr.setAttribute('data-epidoc', 'abbr');
  abbr.appendChild(range.extractContents());
  expan.appendChild(abbr);

  if (expansionText) {
    const ex = document.createElement('span');
    ex.setAttribute('data-epidoc', 'ex');
    ex.textContent = expansionText;
    expan.appendChild(ex);
  }

  range.insertNode(expan);
  range.setStartAfter(expan);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Remove the data-epidoc annotation from the innermost annotated span
 * containing the current selection (unwrap).
 */
export function unwrapSelection() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  let node: Node | null = sel.anchorNode;
  while (node && node !== document.body) {
    if (node instanceof HTMLElement && node.hasAttribute('data-epidoc')) {
      const parent = node.parentNode;
      if (!parent) return;
      while (node.firstChild) {
        parent.insertBefore(node.firstChild, node);
      }
      parent.removeChild(node);
      return;
    }
    node = node.parentNode;
  }
}
