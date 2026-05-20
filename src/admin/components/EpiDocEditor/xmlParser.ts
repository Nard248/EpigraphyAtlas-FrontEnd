/**
 * Parse TEI XML fragment and convert to contenteditable DOM spans.
 * XML elements become <span data-epidoc="..."> elements.
 *
 * CRITICAL: Every element also gets a data-attrs JSON blob containing ALL
 * original XML attributes. This prevents attribute loss during round-trip
 * editing (XML → DOM → XML). The serializer reads this blob and merges it
 * with any explicitly-built attributes.
 *
 * Security note: This processes trusted XML from the backend database,
 * not user-supplied HTML. The conversion creates DOM nodes programmatically
 * (createElement/createTextNode) rather than using innerHTML.
 */

/**
 * Parse an XML fragment string into a DocumentFragment of contenteditable
 * spans, using the same element→span mapping as loadXMLIntoEditor.
 * Used to insert templates (e.g. full date structure) at the current cursor.
 */
export function parseXMLFragmentToDOM(xmlStr: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const doc = new DOMParser().parseFromString(
    `<ab xmlns="http://www.tei-c.org/ns/1.0">${xmlStr}</ab>`,
    'application/xml'
  );
  if (doc.querySelector('parsererror')) {
    fragment.appendChild(document.createTextNode(xmlStr));
    return fragment;
  }
  const tmp = document.createElement('div');
  convertXMLToDOM(doc.documentElement, tmp);
  while (tmp.firstChild) fragment.appendChild(tmp.firstChild);
  return fragment;
}

export function loadXMLIntoEditor(xmlStr: string, editorEl: HTMLElement) {
  const doc = new DOMParser().parseFromString(
    `<ab xmlns="http://www.tei-c.org/ns/1.0">${xmlStr}</ab>`,
    'application/xml'
  );

  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    while (editorEl.firstChild) editorEl.removeChild(editorEl.firstChild);
    editorEl.textContent = xmlStr;
    return;
  }

  while (editorEl.firstChild) editorEl.removeChild(editorEl.firstChild);
  convertXMLToDOM(doc.documentElement, editorEl);
}

/**
 * Capture ALL attributes from an XML element into a JSON blob,
 * skipping xmlns declarations. Stored as data-attrs on the span.
 */
function storeAllAttrs(el: Element, span: HTMLElement) {
  const allAttrs: Record<string, string> = {};
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('xmlns')) continue;
    allAttrs[attr.name] = attr.value;
  }
  if (Object.keys(allAttrs).length > 0) {
    span.dataset.attrs = JSON.stringify(allAttrs);
  }
}

function convertXMLToDOM(xmlNode: Node, domParent: HTMLElement) {
  for (const child of Array.from(xmlNode.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      domParent.appendChild(document.createTextNode(child.textContent || ''));
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as Element;
    const tag = el.localName;
    const span = document.createElement('span');

    switch (tag) {
      // ─── Line/column breaks (empty, self-closing) ──────
      case 'lb': {
        span.setAttribute('data-epidoc', 'lb');
        if (el.getAttribute('n')) span.setAttribute('data-n', el.getAttribute('n')!);
        storeAllAttrs(el, span);
        domParent.appendChild(span);
        domParent.appendChild(document.createElement('br'));
        continue;
      }

      case 'cb': {
        span.setAttribute('data-epidoc', 'cb');
        if (el.getAttribute('n')) span.setAttribute('data-n', el.getAttribute('n')!);
        storeAllAttrs(el, span);
        domParent.appendChild(span);
        continue;
      }

      case 'gap': {
        span.setAttribute('data-epidoc', 'gap');
        if (el.getAttribute('reason')) span.setAttribute('data-gap-reason', el.getAttribute('reason')!);
        if (el.getAttribute('unit')) span.setAttribute('data-gap-unit', el.getAttribute('unit')!);
        if (el.getAttribute('extent')) span.setAttribute('data-gap-extent', el.getAttribute('extent')!);
        storeAllAttrs(el, span);
        domParent.appendChild(span);
        continue;
      }

      case 'space': {
        span.setAttribute('data-epidoc', 'space');
        if (el.getAttribute('quantity')) span.setAttribute('data-space-extent', el.getAttribute('quantity')!);
        if (el.getAttribute('extent')) span.setAttribute('data-space-extent', el.getAttribute('extent')!);
        storeAllAttrs(el, span);
        domParent.appendChild(span);
        continue;
      }

      // ─── Highlight / rendering ─────────────────────────
      case 'hi': {
        const rend = el.getAttribute('rend') || '';
        span.setAttribute('data-epidoc', `hi ${rend}`);
        if (el.getAttribute('xml:id')) span.dataset.xmlid = el.getAttribute('xml:id')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Words ─────────────────────────────────────────
      case 'w': {
        span.setAttribute('data-epidoc', 'w');
        if (el.getAttribute('lemma')) span.dataset.lemma = el.getAttribute('lemma')!;
        if (el.getAttribute('pos')) span.dataset.pos = el.getAttribute('pos')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Named entities ────────────────────────────────
      case 'persName': {
        span.setAttribute('data-epidoc', 'persName');
        if (el.getAttribute('ref')) span.dataset.ref = el.getAttribute('ref')!;
        if (el.getAttribute('xml:id')) span.dataset.xmlid = el.getAttribute('xml:id')!;
        storeAllAttrs(el, span);
        break;
      }

      case 'forename':
        span.setAttribute('data-epidoc', 'forename');
        storeAllAttrs(el, span);
        break;

      case 'surname':
        span.setAttribute('data-epidoc', 'surname');
        storeAllAttrs(el, span);
        break;

      case 'addName': {
        span.setAttribute('data-epidoc', 'addName');
        if (el.getAttribute('type')) span.dataset.type = el.getAttribute('type')!;
        storeAllAttrs(el, span);
        break;
      }

      case 'placeName': {
        span.setAttribute('data-epidoc', 'placeName');
        if (el.getAttribute('ref')) span.dataset.ref = el.getAttribute('ref')!;
        storeAllAttrs(el, span);
        break;
      }

      case 'roleName': {
        span.setAttribute('data-epidoc', 'roleName');
        if (el.getAttribute('type')) span.dataset.type = el.getAttribute('type')!;
        if (el.getAttribute('corresp')) span.dataset.corresp = el.getAttribute('corresp')!;
        storeAllAttrs(el, span);
        break;
      }

      case 'date': {
        span.setAttribute('data-epidoc', 'date');
        storeAllAttrs(el, span);
        break;
      }

      // ─── Numerals ──────────────────────────────────────
      case 'num': {
        span.setAttribute('data-epidoc', 'num');
        if (el.getAttribute('value')) span.dataset.value = el.getAttribute('value')!;
        if (el.getAttribute('type')) span.dataset.system = el.getAttribute('type')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Glyphs / symbols ─────────────────────────────
      case 'g': {
        const gType = el.getAttribute('type') || 'unknown-mark';
        span.setAttribute('data-epidoc', `g ${gType}`);
        if (el.getAttribute('subtype')) span.dataset.subtype = el.getAttribute('subtype')!;
        if (el.getAttribute('quantity')) span.dataset.quantity = el.getAttribute('quantity')!;
        if (el.getAttribute('ref')) span.dataset.ref = el.getAttribute('ref')!;
        if (el.getAttribute('ana')) span.dataset.ana = el.getAttribute('ana')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Text certainty ───────────────────────────────
      case 'unclear':
        span.setAttribute('data-epidoc', 'unclear');
        storeAllAttrs(el, span);
        break;

      case 'supplied': {
        span.setAttribute('data-epidoc', 'supplied');
        if (el.getAttribute('reason')) span.dataset.reason = el.getAttribute('reason')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Scribe additions ─────────────────────────────
      case 'add': {
        span.setAttribute('data-epidoc', 'add');
        if (el.getAttribute('place')) span.dataset.place = el.getAttribute('place')!;
        storeAllAttrs(el, span);
        break;
      }

      // ─── Abbreviations ────────────────────────────────
      case 'expan': {
        span.setAttribute('data-epidoc', 'abbr');
        if (el.getAttribute('ana')) span.dataset.ana = el.getAttribute('ana')!;
        storeAllAttrs(el, span);
        const abbrEl = el.querySelector('abbr');
        const exEl = el.querySelector('ex');
        if (abbrEl) convertXMLToDOM(abbrEl, span);
        if (exEl) {
          const hidden = document.createElement('span');
          hidden.setAttribute('data-epidoc', 'expan-hidden');
          hidden.style.display = 'none';
          hidden.textContent = exEl.textContent || '';
          span.appendChild(hidden);
        }
        domParent.appendChild(span);
        continue;
      }

      case 'abbr':
        span.setAttribute('data-epidoc', 'abbr');
        storeAllAttrs(el, span);
        break;

      // ─── Choice (orig/reg) — preserve full structure ──
      case 'choice': {
        span.setAttribute('data-epidoc', 'choice');
        storeAllAttrs(el, span);
        // Render <orig> content visually
        const orig = el.querySelector('orig');
        if (orig) convertXMLToDOM(orig, span);
        // Store <reg> content in hidden span for round-trip
        const reg = el.querySelector('reg');
        if (reg) {
          const hiddenReg = document.createElement('span');
          hiddenReg.setAttribute('data-epidoc', 'reg-hidden');
          hiddenReg.style.display = 'none';
          // Store the raw inner XML of <reg>
          hiddenReg.dataset.xml = serializeXMLChildren(reg);
          span.appendChild(hiddenReg);
        }
        domParent.appendChild(span);
        continue;
      }

      // ─── Join (metadata, hidden) ──────────────────────
      case 'join': {
        span.setAttribute('data-epidoc', 'join');
        span.style.display = 'none';
        storeAllAttrs(el, span);
        domParent.appendChild(span);
        continue;
      }

      // ─── Emphasis ─────────────────────────────────────
      case 'emph': {
        if (el.getAttribute('rend') === 'bold') {
          const strong = document.createElement('strong');
          convertXMLToDOM(el, strong);
          domParent.appendChild(strong);
          continue;
        }
        convertXMLToDOM(el, domParent);
        continue;
      }

      // ─── Fallback: unknown elements → recurse ─────────
      default:
        convertXMLToDOM(el, domParent);
        continue;
    }

    // For elements with children, recurse into the span
    convertXMLToDOM(el, span);
    domParent.appendChild(span);
  }
}

/**
 * Serialize children of an XML element to a raw XML string.
 * Used to store <reg> inner content for round-trip preservation.
 */
function serializeXMLChildren(el: Element): string {
  let result = '';
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      result += child.textContent || '';
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const xmlSerializer = new XMLSerializer();
      let serialized = xmlSerializer.serializeToString(child);
      // Strip xmlns declarations added by XMLSerializer
      serialized = serialized.replace(/ xmlns="[^"]*"/g, '');
      result += serialized;
    }
  }
  return result;
}
