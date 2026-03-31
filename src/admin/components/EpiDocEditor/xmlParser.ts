/**
 * Parse TEI XML fragment and convert to contenteditable DOM spans.
 * XML elements become <span data-epidoc="..."> elements.
 *
 * Security note: This processes trusted XML from the backend database,
 * not user-supplied HTML. The conversion creates DOM nodes programmatically
 * (createElement/createTextNode) rather than using innerHTML.
 */

export function loadXMLIntoEditor(xmlStr: string, editorEl: HTMLElement) {
  const doc = new DOMParser().parseFromString(
    `<ab xmlns="http://www.tei-c.org/ns/1.0">${xmlStr}</ab>`,
    'application/xml'
  );

  // Check for parse errors
  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    // Fallback: insert as plain text (safe)
    while (editorEl.firstChild) editorEl.removeChild(editorEl.firstChild);
    editorEl.textContent = xmlStr;
    return;
  }

  // Clear editor using DOM methods
  while (editorEl.firstChild) editorEl.removeChild(editorEl.firstChild);

  // Recursively convert XML nodes to safe DOM elements
  convertXMLToDOM(doc.documentElement, editorEl);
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
      case 'lb': {
        span.setAttribute('data-epidoc', 'lb');
        const n = el.getAttribute('n');
        if (n) span.setAttribute('data-n', n);
        domParent.appendChild(span);
        domParent.appendChild(document.createElement('br'));
        continue;
      }

      case 'hi': {
        const rend = el.getAttribute('rend') || '';
        span.setAttribute('data-epidoc', `hi ${rend}`);
        break;
      }

      case 'w': {
        span.setAttribute('data-epidoc', 'w');
        if (el.getAttribute('lemma')) span.dataset.lemma = el.getAttribute('lemma')!;
        if (el.getAttribute('pos')) span.dataset.pos = el.getAttribute('pos')!;
        break;
      }

      case 'persName': {
        span.setAttribute('data-epidoc', 'persName');
        if (el.getAttribute('ref')) span.dataset.ref = el.getAttribute('ref')!;
        break;
      }

      case 'placeName': {
        span.setAttribute('data-epidoc', 'placeName');
        if (el.getAttribute('ref')) span.dataset.ref = el.getAttribute('ref')!;
        break;
      }

      case 'roleName':
        span.setAttribute('data-epidoc', 'roleName');
        break;

      case 'date':
        span.setAttribute('data-epidoc', 'date');
        break;

      case 'num': {
        span.setAttribute('data-epidoc', 'num');
        if (el.getAttribute('value')) span.dataset.value = el.getAttribute('value')!;
        if (el.getAttribute('type')) span.dataset.system = el.getAttribute('type')!;
        break;
      }

      case 'g': {
        const gType = el.getAttribute('type') || 'unknown-mark';
        span.setAttribute('data-epidoc', `g ${gType}`);
        if (el.getAttribute('subtype')) span.dataset.subtype = el.getAttribute('subtype')!;
        break;
      }

      case 'unclear':
        span.setAttribute('data-epidoc', 'unclear');
        break;

      case 'supplied': {
        span.setAttribute('data-epidoc', 'supplied');
        if (el.getAttribute('reason')) span.dataset.reason = el.getAttribute('reason')!;
        break;
      }

      case 'gap': {
        span.setAttribute('data-epidoc', 'gap');
        if (el.getAttribute('reason')) span.setAttribute('data-gap-reason', el.getAttribute('reason')!);
        if (el.getAttribute('unit')) span.setAttribute('data-gap-unit', el.getAttribute('unit')!);
        if (el.getAttribute('extent')) span.setAttribute('data-gap-extent', el.getAttribute('extent')!);
        domParent.appendChild(span);
        continue;
      }

      case 'space': {
        span.setAttribute('data-epidoc', 'space');
        if (el.getAttribute('quantity')) span.setAttribute('data-space-extent', el.getAttribute('quantity')!);
        if (el.getAttribute('extent')) span.setAttribute('data-space-extent', el.getAttribute('extent')!);
        domParent.appendChild(span);
        continue;
      }

      case 'cb': {
        span.setAttribute('data-epidoc', 'cb');
        if (el.getAttribute('n')) span.setAttribute('data-n', el.getAttribute('n')!);
        domParent.appendChild(span);
        continue;
      }

      case 'expan': {
        span.setAttribute('data-epidoc', 'abbr');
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
        break;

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

      case 'choice': {
        const orig = el.querySelector('orig');
        if (orig) {
          convertXMLToDOM(orig, domParent);
        } else {
          convertXMLToDOM(el, domParent);
        }
        continue;
      }

      case 'join':
        continue;

      default:
        convertXMLToDOM(el, domParent);
        continue;
    }

    convertXMLToDOM(el, span);
    domParent.appendChild(span);
  }
}
