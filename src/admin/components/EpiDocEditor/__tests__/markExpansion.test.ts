import { describe, it, expect } from 'vitest';
import { loadXMLIntoEditor } from '../xmlParser';
import { serializeToXML } from '../xmlSerializer';
import { markExpansion } from '../editorActions';

/**
 * DOM-surgery tests for the "Mark expansion" action (Divan ⸤ ⸥ convention):
 * the selected letters — supplied by the editor inside a word — become an
 * <ex> segment with correct <expan><abbr/><ex/>… interleaving.
 *
 * Each test builds a detached editor div via loadXMLIntoEditor, creates a
 * Range over the target letters, runs markExpansion(range), serializes, and
 * asserts the exact XML plus round-trip stability (load → serialize unchanged).
 */

function buildEditor(xml: string): HTMLDivElement {
  const editor = document.createElement('div');
  loadXMLIntoEditor(xml, editor);
  return editor;
}

function rangeOver(textNode: Text, start: number, end: number): Range {
  const r = document.createRange();
  r.setStart(textNode, start);
  r.setEnd(textNode, end);
  return r;
}

/** First text node inside the element matching the data-epidoc selector. */
function textIn(editor: HTMLElement, epidoc: string): Text {
  const el = editor.querySelector(`span[data-epidoc="${epidoc}"]`);
  if (!el || el.firstChild?.nodeType !== Node.TEXT_NODE) {
    throw new Error(`no text node inside [data-epidoc="${epidoc}"]`);
  }
  return el.firstChild as Text;
}

/** Assert the XML survives a load → serialize cycle unchanged. */
function expectRoundtripStable(xml: string) {
  const editor = buildEditor(xml);
  expect(serializeToXML(editor)).toBe(xml);
}

describe('markExpansion: split inside an existing <abbr>', () => {
  it('splits abbr into abbr/ex/abbr around a mid-abbr selection (կ|ա|թողիկոս)', () => {
    const editor = buildEditor('<w><expan><abbr>կաթողիկոս</abbr></expan></w>');
    const text = textIn(editor, 'abbr'); // "կաթողիկոս"
    const res = markExpansion(rangeOver(text, 1, 2)); // "ա"

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('<w><expan><abbr>կ</abbr><ex>ա</ex><abbr>թողիկոս</abbr></expan></w>');
    expectRoundtripStable(out);
  });

  it('omits the trailing abbr when the selection reaches the end of the abbr (Թվ|ին)', () => {
    const editor = buildEditor('<expan><abbr>Թվին</abbr></expan>');
    const text = textIn(editor, 'abbr'); // "Թվին"
    const res = markExpansion(rangeOver(text, 2, 4)); // "ին"

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('<expan><abbr>Թվ</abbr><ex>ին</ex></expan>');
    expectRoundtripStable(out);
  });

  it('keeps interleaving intact when splitting one abbr of an already-interleaved expan', () => {
    // <abbr>տն</abbr> → split "ն" off: տ|եառ|ն needs two passes; here we mark "ն"
    const editor = buildEditor('<w><expan><abbr>տ</abbr><ex>եառ</ex><abbr>նէ</abbr></expan></w>');
    const abbrs = editor.querySelectorAll('span[data-epidoc="abbr"]');
    const lastAbbrText = abbrs[1].firstChild as Text; // "նէ"
    const res = markExpansion(rangeOver(lastAbbrText, 1, 2)); // "է"

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('<w><expan><abbr>տ</abbr><ex>եառ</ex><abbr>ն</abbr><ex>է</ex></expan></w>');
    expectRoundtripStable(out);
  });
});

describe('markExpansion: wrap a plain-text word', () => {
  it('replaces the containing word with abbr/ex/abbr, leaving surrounding text put', () => {
    const editor = buildEditor('ամէն կաթողիկոս ամէն');
    const text = editor.firstChild as Text; // the whole string
    // word = "կաթողիկոս" (offsets 5..14); select "ա" at 6..7
    const res = markExpansion(rangeOver(text, 6, 7));

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('ամէն <expan><abbr>կ</abbr><ex>ա</ex><abbr>թողիկոս</abbr></expan> ամէն');
    expectRoundtripStable(out);
  });

  it('wraps a word inside a <w> token, keeping the w wrapper', () => {
    const editor = buildEditor('<w>Թվին</w>');
    const text = textIn(editor, 'w'); // "Թվին"
    const res = markExpansion(rangeOver(text, 2, 4)); // "ին"

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('<w><expan><abbr>Թվ</abbr><ex>ին</ex></expan></w>');
    expectRoundtripStable(out);
  });

  it('produces an expan that BEGINS with <ex> for a word-initial selection', () => {
    const editor = buildEditor('<w>Աստուծոյ</w>');
    const text = textIn(editor, 'w'); // "Աստուծոյ"
    const res = markExpansion(rangeOver(text, 0, 3)); // "Աստ"

    expect(res.ok).toBe(true);
    const out = serializeToXML(editor);
    expect(out).toBe('<w><expan><ex>Աստ</ex><abbr>ուծոյ</abbr></expan></w>');
    expectRoundtripStable(out);
  });
});

describe('markExpansion: rejection cases (no change, clear reason)', () => {
  it('rejects a selection inside an existing <ex>', () => {
    const input = '<w><expan><abbr>տ</abbr><ex>եառ</ex><abbr>ն</abbr></expan></w>';
    const editor = buildEditor(input);
    const exText = textIn(editor, 'ex'); // "եառ"
    const res = markExpansion(rangeOver(exText, 0, 2));

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/already inside an expansion/);
    expect(serializeToXML(editor)).toBe(input);
  });

  it('rejects a selection spanning element boundaries', () => {
    const input = '<w>աբ<hi rend="ligature">գդ</hi></w>';
    const editor = buildEditor(input);
    const w = editor.querySelector('span[data-epidoc="w"]')!;
    const plainText = w.firstChild as Text; // "աբ"
    const ligText = textIn(editor, 'hi ligature'); // "գդ"
    const r = document.createRange();
    r.setStart(plainText, 1);
    r.setEnd(ligText, 1);
    const res = markExpansion(r);

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/spans element boundaries/);
    expect(serializeToXML(editor)).toBe(input);
  });

  it('rejects an empty (collapsed) selection', () => {
    const input = '<w>Թվին</w>';
    const editor = buildEditor(input);
    const text = textIn(editor, 'w');
    const res = markExpansion(rangeOver(text, 2, 2));

    expect(res.ok).toBe(false);
    expect(serializeToXML(editor)).toBe(input);
  });

  it('rejects a whitespace-only selection', () => {
    const input = 'աբ գդ';
    const editor = buildEditor(input);
    const text = editor.firstChild as Text;
    const res = markExpansion(rangeOver(text, 2, 3)); // the space

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/whitespace/);
    expect(serializeToXML(editor)).toBe(input);
  });

  it('rejects a selection directly inside an <expan> but outside its <abbr>', () => {
    // Malformed-ish content: bare text directly inside expan
    const input = '<expan><abbr>ա</abbr>բգ</expan>';
    const editor = buildEditor(input);
    const expan = editor.querySelector('span[data-epidoc="expan"]')!;
    const bareText = expan.lastChild as Text; // "բգ"
    const res = markExpansion(rangeOver(bareText, 0, 1));

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toMatch(/inside an <expan>/);
    expect(serializeToXML(editor)).toBe(input);
  });
});
