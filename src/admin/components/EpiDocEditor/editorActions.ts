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

  // Store extra attributes as dataset
  if (attrs.value) span.dataset.value = attrs.value;
  if (attrs.system) span.dataset.system = attrs.system;
  if (attrs.subtype) span.dataset.subtype = attrs.subtype;
  if (attrs.ref) span.dataset.ref = attrs.ref;
  if (attrs.cert) span.dataset.cert = attrs.cert;
  if (attrs.typeAttr) span.dataset.typeAttr = attrs.typeAttr;

  span.appendChild(range.extractContents());
  range.insertNode(span);

  // Move cursor after the inserted span
  range.setStartAfter(span);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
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
export function wrapAbbreviation(expansionText: string) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return;

  const span = document.createElement('span');
  span.setAttribute('data-epidoc', 'abbr');

  span.appendChild(range.extractContents());

  // Add hidden expansion
  if (expansionText) {
    const hidden = document.createElement('span');
    hidden.setAttribute('data-epidoc', 'expan-hidden');
    hidden.style.display = 'none';
    hidden.textContent = expansionText;
    span.appendChild(hidden);
  }

  range.insertNode(span);
  range.setStartAfter(span);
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
