import { describe, it, expect } from 'vitest';
import { loadXMLIntoEditor } from '../xmlParser';
import { serializeToXML } from '../xmlSerializer';

/**
 * Parse an edition XML fragment into the contenteditable DOM and serialize it
 * straight back, the same path the live editor uses on every keystroke.
 */
function roundtrip(xml: string): string {
  const editor = document.createElement('div');
  loadXMLIntoEditor(xml, editor);
  return serializeToXML(editor);
}

describe('EpiDoc editor XML round-trip', () => {
  // ── Issue 1: interleaved <abbr>/<ex> inside <expan> must all survive ──
  it('preserves an interleaved abbr/ex/abbr expansion (issue 1: տևառն)', () => {
    const input =
      '<w lemma="տեառն" pos="n">' +
      '<expan ana="urn:armepic:abbrtype:honorific">' +
      '<abbr>տ</abbr><ex>եառ</ex><abbr>ն</abbr>' +
      '</expan></w>';
    const out = roundtrip(input);
    expect(out).toContain(
      '<expan ana="urn:armepic:abbrtype:honorific"><abbr>տ</abbr><ex>եառ</ex><abbr>ն</abbr></expan>'
    );
  });

  it('preserves a single abbr + ex expansion (issue 1: Սուրբ)', () => {
    const input =
      '<w lemma="Սուրբ" pos="adj">' +
      '<expan ana="urn:armepic:abbrtype:honorific"><abbr>Սբ</abbr><ex>Սուրբ</ex></expan>' +
      '</w>';
    const out = roundtrip(input);
    expect(out).toContain('<abbr>Սբ</abbr><ex>Սուրբ</ex>');
  });

  // ── Issue 5b: honorific carried by @ana only, never wrapped in <emph> ──
  it('does not introduce <emph rend="bold"> around a honorific expansion (issue 5b)', () => {
    const input =
      '<w lemma="Սուրբ" pos="adj">' +
      '<expan ana="urn:armepic:abbrtype:honorific"><abbr>Սբ</abbr><ex>Սուրբ</ex></expan>' +
      '</w>';
    const out = roundtrip(input);
    expect(out).not.toContain('<emph');
  });

  // ── Issue 3: pretty-print whitespace inside a <w> is not real text ──
  it('strips pretty-print whitespace between ligatures inside a word (issue 3)', () => {
    const input =
      '<w lemma="հրաման" pos="n">հր\n' +
      '          <hi rend="ligature">ամ</hi>\n' +
      '          <hi rend="ligature">ան</hi>\n' +
      '          <hi rend="ligature">աւ</hi>\n' +
      '            </w>';
    const out = roundtrip(input);
    expect(out).toContain('հր<hi rend="ligature">ամ</hi><hi rend="ligature">ան</hi><hi rend="ligature">աւ</hi>');
    expect(out).not.toMatch(/հր\s+<hi/);
  });

  it('keeps real spaces between separate word tokens', () => {
    const input = '<w>ա</w> <w>բ</w>';
    const out = roundtrip(input);
    expect(out).toContain('<w>ա</w> <w>բ</w>');
  });

  // ── Issue 4: editorial XML comments must survive a round-trip ──
  it('preserves XML comments instead of deleting them (issue 4)', () => {
    const input = '<w>Խաչ</w><!-- validate this place --><w>ինո</w>';
    const out = roundtrip(input);
    expect(out).toContain('<!-- validate this place -->');
  });

  // ── Issue 8: vacant space unit must be "character", never "char" ──
  it('serializes <space> with unit="character" (issue 8)', () => {
    const out = roundtrip('<space quantity="3" unit="character"/>');
    expect(out).toContain('unit="character"');
    expect(out).not.toContain('unit="char"');
  });

  // ── Issue 1/5a: empty <abbr/> + visible <ex> (the Աստուծոյ case) ──
  it('keeps an empty abbr, the expansion, and the trailing abbr', () => {
    const input =
      '<w lemma="աստուած" pos="n">' +
      '<hi rend="ligature">Ա</hi>' +
      '<expan ana="urn:armepic:abbrtype:honorific"><abbr/><ex>ստուծո</ex><abbr>յ</abbr></expan>' +
      '</w>';
    const out = roundtrip(input);
    expect(out).toContain('<ex>ստուծո</ex>');
    expect(out).toContain('<abbr>յ</abbr>');
  });

  // ── Issue 7: roleName wrapping a word round-trips unchanged ──
  it('preserves <roleName><w>…</w></roleName> nesting', () => {
    const input = '<roleName type="ecclesiasticalOffice"><w lemma="կաթողիկոս" pos="n">Կաթողիկէս</w></roleName>';
    expect(roundtrip(input)).toBe(input);
  });
});

describe('EpiDoc editor visual structure', () => {
  // ── Issue 6: a <br> precedes every <lb> except the first ──
  it('places a line break before each lb except the first (issue 6)', () => {
    const editor = document.createElement('div');
    loadXMLIntoEditor('<lb n="1"/><w>ա</w><lb n="2"/><w>բ</w><lb n="3"/><w>գ</w>', editor);
    const brs = editor.querySelectorAll('br');
    expect(brs.length).toBe(2); // before lb2 and lb3, not lb1
    // the node right after each <br> must be an lb marker
    brs.forEach((br) => {
      const next = br.nextSibling as HTMLElement | null;
      expect(next?.getAttribute?.('data-epidoc')).toBe('lb');
    });
    // first lb has no preceding <br>
    const firstLb = editor.querySelector('span[data-epidoc="lb"]');
    expect((firstLb?.previousSibling as HTMLElement | null)?.nodeName).not.toBe('BR');
  });
});
