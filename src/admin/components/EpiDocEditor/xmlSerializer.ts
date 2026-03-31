/**
 * Serialize the contenteditable DOM back to TEI XML.
 * Walks the DOM tree and converts <span data-epidoc="..."> elements
 * to their TEI XML equivalents.
 */

export function serializeToXML(container: HTMLElement): string {
  return walkNode(container);
}

function walkNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeXML(node.textContent || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;

  // Handle <br> elements (visual line breaks in editor) — skip them
  // since <lb/> elements handle line breaks in TEI
  if (el.tagName === 'BR') return '';

  // Handle <strong> → <emph rend="bold">
  if (el.tagName === 'STRONG') {
    return `<emph rend="bold">${childrenXML(el)}</emph>`;
  }

  const data = el.getAttribute('data-epidoc');
  if (!data) return childrenXML(el);

  const parts = data.split(' ');
  const name = parts[0];

  switch (name) {
    case 'lb': {
      const n = el.getAttribute('data-n');
      return n ? `<lb n="${escapeAttr(n)}"/>` : '<lb/>';
    }

    case 'hi': {
      const rend = parts[1] || '';
      return `<hi rend="${escapeAttr(rend)}">${childrenXML(el)}</hi>`;
    }

    case 'w': {
      const attrs: string[] = [];
      if (el.dataset.lemma) attrs.push(`lemma="${escapeAttr(el.dataset.lemma)}"`);
      if (el.dataset.pos) attrs.push(`pos="${escapeAttr(el.dataset.pos)}"`);
      const attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
      return `<w${attrStr}>${childrenXML(el)}</w>`;
    }

    case 'persName': {
      const ref = el.dataset.ref ? ` ref="${escapeAttr(el.dataset.ref)}"` : '';
      return `<persName${ref}>${childrenXML(el)}</persName>`;
    }

    case 'placeName': {
      const ref = el.dataset.ref ? ` ref="${escapeAttr(el.dataset.ref)}"` : '';
      return `<placeName${ref}>${childrenXML(el)}</placeName>`;
    }

    case 'roleName':
      return `<roleName>${childrenXML(el)}</roleName>`;

    case 'date':
      return `<date>${childrenXML(el)}</date>`;

    case 'num': {
      const attrs: string[] = [];
      if (el.dataset.value) attrs.push(`value="${escapeAttr(el.dataset.value)}"`);
      if (el.dataset.system) attrs.push(`type="${escapeAttr(el.dataset.system)}"`);
      const attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
      return `<num${attrStr}>${childrenXML(el)}</num>`;
    }

    case 'g': {
      const gType = parts[1] || 'unknown-mark';
      const subtype = el.dataset.subtype ? ` subtype="${escapeAttr(el.dataset.subtype)}"` : '';
      return `<g type="${escapeAttr(gType)}"${subtype}>${childrenXML(el)}</g>`;
    }

    case 'unclear':
      return `<unclear>${childrenXML(el)}</unclear>`;

    case 'supplied': {
      const reason = el.dataset.reason ? ` reason="${escapeAttr(el.dataset.reason)}"` : '';
      return `<supplied${reason}>${childrenXML(el)}</supplied>`;
    }

    case 'gap': {
      const reason = el.getAttribute('data-gap-reason') || 'lost';
      const unit = el.getAttribute('data-gap-unit') || 'char';
      const extent = el.getAttribute('data-gap-extent') || 'unknown';
      return `<gap reason="${escapeAttr(reason)}" unit="${escapeAttr(unit)}" extent="${escapeAttr(extent)}"/>`;
    }

    case 'space': {
      const extent = el.getAttribute('data-space-extent') || '1';
      return `<space quantity="${escapeAttr(extent)}" unit="char"/>`;
    }

    case 'cb': {
      const n = el.getAttribute('data-n');
      return n ? `<cb n="${escapeAttr(n)}"/>` : '<cb/>';
    }

    case 'abbr': {
      // Check for hidden expansion span
      const hiddenSpan = Array.from(el.childNodes).find(
        (n): n is HTMLElement =>
          n.nodeType === Node.ELEMENT_NODE &&
          (n as HTMLElement).getAttribute('data-epidoc') === 'expan-hidden'
      );

      const expText = hiddenSpan ? hiddenSpan.textContent || '' : '';

      // Get visible children (exclude hidden expansion)
      const visibleChildren = Array.from(el.childNodes)
        .filter((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) {
            return (n as HTMLElement).getAttribute('data-epidoc') !== 'expan-hidden';
          }
          return true;
        })
        .map(walkNode)
        .join('');

      if (expText) {
        return `<expan><abbr>${visibleChildren}</abbr><ex>${escapeXML(expText)}</ex></expan>`;
      }
      return `<abbr>${visibleChildren}</abbr>`;
    }

    case 'expan-hidden':
      return ''; // Never serialize the hidden expansion directly

    default:
      return childrenXML(el);
  }
}

function childrenXML(el: HTMLElement): string {
  return Array.from(el.childNodes).map(walkNode).join('');
}

function escapeXML(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
