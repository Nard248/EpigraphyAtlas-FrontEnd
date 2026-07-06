/**
 * Serialize the contenteditable DOM back to TEI XML.
 *
 * Uses a generic data-attrs JSON blob to preserve ALL original XML attributes
 * that were stored during parsing. The getStoredAttrs() function merges these
 * with any attributes the serializer explicitly sets, preventing data loss.
 */

export function serializeToXML(container: HTMLElement): string {
  return walkNode(container);
}

/**
 * Read the stored attribute blob from data-attrs JSON.
 * Returns an attribute string like ` calendar="..." when-custom="..."`.
 * Excludes attributes that the caller will handle explicitly (via `exclude`).
 */
function getStoredAttrs(el: HTMLElement, exclude: string[] = []): string {
  try {
    const attrs: Record<string, string> = JSON.parse(el.dataset.attrs || '{}');
    return Object.entries(attrs)
      .filter(([k]) => !exclude.includes(k))
      .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
      .join('');
  } catch {
    return '';
  }
}

function walkNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeXML(node.textContent || '');
  }
  // Editorial comments are preserved verbatim (issue 4).
  if (node.nodeType === Node.COMMENT_NODE) {
    return `<!--${node.textContent || ''}-->`;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;

  // <br> → skip (visual-only; <lb/> handles line breaks in TEI)
  if (el.tagName === 'BR') return '';

  // <strong> → <emph rend="bold">
  if (el.tagName === 'STRONG') {
    return `<emph rend="bold">${childrenXML(el)}</emph>`;
  }

  const data = el.getAttribute('data-epidoc');
  if (!data) return childrenXML(el);

  const parts = data.split(' ');
  const name = parts[0];

  switch (name) {
    // ─── Empty / self-closing ────────────────────────
    case 'lb': {
      const n = el.getAttribute('data-n');
      const extra = getStoredAttrs(el, ['n']);
      return n ? `<lb n="${escapeAttr(n)}"${extra}/>` : `<lb${extra}/>`;
    }

    case 'cb': {
      const n = el.getAttribute('data-n');
      const extra = getStoredAttrs(el, ['n']);
      return n ? `<cb n="${escapeAttr(n)}"${extra}/>` : `<cb${extra}/>`;
    }

    case 'gap': {
      const reason = el.getAttribute('data-gap-reason') || 'lost';
      const unit = el.getAttribute('data-gap-unit') || 'char';
      const extent = el.getAttribute('data-gap-extent') || 'unknown';
      const extra = getStoredAttrs(el, ['reason', 'unit', 'extent']);
      return `<gap reason="${escapeAttr(reason)}" unit="${escapeAttr(unit)}" extent="${escapeAttr(extent)}"${extra}/>`;
    }

    case 'space': {
      const extent = el.getAttribute('data-space-extent') || '1';
      // Preserve the original @unit if present, defaulting to the EpiDoc-correct
      // "character" rather than the abbreviated "char" (issue 8).
      let unit = 'character';
      try {
        unit = JSON.parse(el.dataset.attrs || '{}').unit || 'character';
      } catch { /* keep default */ }
      const extra = getStoredAttrs(el, ['quantity', 'extent', 'unit']);
      return `<space quantity="${escapeAttr(extent)}" unit="${escapeAttr(unit)}"${extra}/>`;
    }

    // ─── Join (hidden metadata) ──────────────────────
    case 'join': {
      const extra = getStoredAttrs(el);
      return `<join${extra}/>`;
    }

    // ─── Highlight ───────────────────────────────────
    case 'hi': {
      const rend = parts[1] || '';
      const xmlId = el.dataset.xmlid ? ` xml:id="${escapeAttr(el.dataset.xmlid)}"` : '';
      const extra = getStoredAttrs(el, ['rend', 'xml:id']);
      return `<hi rend="${escapeAttr(rend)}"${xmlId}${extra}>${childrenXML(el)}</hi>`;
    }

    // ─── Words ───────────────────────────────────────
    case 'w': {
      const a: string[] = [];
      if (el.dataset.lemma) a.push(`lemma="${escapeAttr(el.dataset.lemma)}"`);
      if (el.dataset.pos) a.push(`pos="${escapeAttr(el.dataset.pos)}"`);
      const extra = getStoredAttrs(el, ['lemma', 'pos']);
      return `<w${a.length ? ' ' + a.join(' ') : ''}${extra}>${childrenXML(el)}</w>`;
    }

    // ─── Named entities ──────────────────────────────
    case 'persName': {
      const ref = el.dataset.ref ? ` ref="${escapeAttr(el.dataset.ref)}"` : '';
      const xmlId = el.dataset.xmlid ? ` xml:id="${escapeAttr(el.dataset.xmlid)}"` : '';
      const extra = getStoredAttrs(el, ['ref', 'xml:id']);
      return `<persName${xmlId}${ref}${extra}>${childrenXML(el)}</persName>`;
    }

    case 'forename': {
      const extra = getStoredAttrs(el);
      return `<forename${extra}>${childrenXML(el)}</forename>`;
    }

    case 'surname': {
      const extra = getStoredAttrs(el);
      return `<surname${extra}>${childrenXML(el)}</surname>`;
    }

    case 'addName': {
      const type = el.dataset.type ? ` type="${escapeAttr(el.dataset.type)}"` : '';
      const extra = getStoredAttrs(el, ['type']);
      return `<addName${type}${extra}>${childrenXML(el)}</addName>`;
    }

    case 'placeName': {
      const ref = el.dataset.ref ? ` ref="${escapeAttr(el.dataset.ref)}"` : '';
      const extra = getStoredAttrs(el, ['ref']);
      return `<placeName${ref}${extra}>${childrenXML(el)}</placeName>`;
    }

    case 'roleName': {
      const type = el.dataset.type ? ` type="${escapeAttr(el.dataset.type)}"` : '';
      const corresp = el.dataset.corresp ? ` corresp="${escapeAttr(el.dataset.corresp)}"` : '';
      const extra = getStoredAttrs(el, ['type', 'corresp']);
      return `<roleName${type}${corresp}${extra}>${childrenXML(el)}</roleName>`;
    }

    case 'date': {
      const extra = getStoredAttrs(el);
      return `<date${extra}>${childrenXML(el)}</date>`;
    }

    // ─── Numerals ────────────────────────────────────
    case 'num': {
      const a: string[] = [];
      if (el.dataset.value) a.push(`value="${escapeAttr(el.dataset.value)}"`);
      if (el.dataset.system) a.push(`type="${escapeAttr(el.dataset.system)}"`);
      const extra = getStoredAttrs(el, ['value', 'type']);
      return `<num${a.length ? ' ' + a.join(' ') : ''}${extra}>${childrenXML(el)}</num>`;
    }

    // ─── Glyphs / symbols ───────────────────────────
    case 'g': {
      const gType = parts[1] || 'unknown-mark';
      const subtype = el.dataset.subtype ? ` subtype="${escapeAttr(el.dataset.subtype)}"` : '';
      const quantity = el.dataset.quantity ? ` quantity="${escapeAttr(el.dataset.quantity)}"` : '';
      const ref = el.dataset.ref ? ` ref="${escapeAttr(el.dataset.ref)}"` : '';
      const ana = el.dataset.ana ? ` ana="${escapeAttr(el.dataset.ana)}"` : '';
      const extra = getStoredAttrs(el, ['type', 'subtype', 'quantity', 'ref', 'ana']);
      return `<g type="${escapeAttr(gType)}"${subtype}${quantity}${ref}${ana}${extra}>${childrenXML(el)}</g>`;
    }

    // ─── Text certainty ─────────────────────────────
    case 'unclear': {
      const extra = getStoredAttrs(el);
      return `<unclear${extra}>${childrenXML(el)}</unclear>`;
    }

    case 'supplied': {
      const reason = el.dataset.reason ? ` reason="${escapeAttr(el.dataset.reason)}"` : '';
      const extra = getStoredAttrs(el, ['reason']);
      return `<supplied${reason}${extra}>${childrenXML(el)}</supplied>`;
    }

    // ─── Scribe additions ───────────────────────────
    case 'add': {
      const place = el.dataset.place ? ` place="${escapeAttr(el.dataset.place)}"` : '';
      const extra = getStoredAttrs(el, ['place']);
      return `<add${place}${extra}>${childrenXML(el)}</add>`;
    }

    // ─── Abbreviations: <expan> wraps ordered <abbr>/<ex> children ──
    // Each abbr (written marks) and ex (editorial expansion) is its own span,
    // so any number of them round-trips in order (issue 1).
    case 'expan': {
      const ana = el.dataset.ana ? ` ana="${escapeAttr(el.dataset.ana)}"` : '';
      const extra = getStoredAttrs(el, ['ana']);
      return `<expan${ana}${extra}>${childrenXML(el)}</expan>`;
    }

    case 'abbr': {
      const extra = getStoredAttrs(el);
      return `<abbr${extra}>${childrenXML(el)}</abbr>`;
    }

    case 'ex': {
      const extra = getStoredAttrs(el);
      return `<ex${extra}>${childrenXML(el)}</ex>`;
    }

    // ─── Choice (orig/reg round-trip) ───────────────
    case 'choice': {
      // Visible children are the <orig> content
      const origContent = Array.from(el.childNodes)
        .filter((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) {
            const de = (n as HTMLElement).getAttribute('data-epidoc');
            return de !== 'reg-hidden';
          }
          return true;
        })
        .map(walkNode)
        .join('');

      // Hidden reg content
      const regSpan = Array.from(el.childNodes).find(
        (n): n is HTMLElement =>
          n.nodeType === Node.ELEMENT_NODE &&
          (n as HTMLElement).getAttribute('data-epidoc') === 'reg-hidden'
      );
      const regXml = regSpan?.dataset.xml || '';

      const extra = getStoredAttrs(el);
      if (regXml) {
        return `<choice${extra}><orig>${origContent}</orig><reg>${regXml}</reg></choice>`;
      }
      return `<choice${extra}><orig>${origContent}</orig></choice>`;
    }

    case 'reg-hidden':
      return '';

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
