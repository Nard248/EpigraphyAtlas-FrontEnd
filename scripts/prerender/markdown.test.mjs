// @vitest-environment node
// Plain-text records for AI readers: /inscriptions/<id>.md and /llms-full.txt.
import { describe, expect, it } from 'vitest';
import { editionText, inscriptionMarkdown, llmsFullTxt } from './markdown.mjs';
import { inscriptionHead, llmsTxt } from './pages.mjs';

const SITE = 'https://armenianepigraphy.com';

const FULL = {
  xml_id: 'ART0042',
  permalink: `${SITE}/inscriptions/ART0042`,
  title_en: 'Donation of Ter Vardan.',
  title_hy: 'Տեր Վարդանի նվիրատվությունը',
  citation: `Artsakh Epigraphy Atlas, ART0042: “Donation of Ter Vardan”. Record last revised 19 September 2026. ${SITE}/inscriptions/ART0042`,
  edition_html: '<div class="epidoc-edition"><span class="epidoc-lb">1</span>Կամաւն Ա<span>⸤ստուծո⸥</span>յ, ես Վարդան<br>'
    + '<span class="epidoc-lb" data-break="no">2</span>ալին &amp; տվի</div>',
  edition_diplomatic: 'ԿԱՄԱՒՆԱՅ',
  translation_en: 'By the will of God, I, Vardan, gave.',
  translation_hy: '',
  commentary_en: '',
  location_display: 'Gavit, Gandzasar, Vank',
  date_text: 'Armenian year 720 (1271 CE)',
  object_type_detail: { name_en: 'tympanum' },
  bibliography_citations: [{ bibliography_detail: { author: 'Barkhudaryan', title: 'Divan V', date_published: '1982' }, cited_page: '12' }],
  source_detail: { name: 'ArmEpiC' },
  licence: { name: 'CC BY-NC-SA 4.0', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' },
  updated_at: '2026-09-19T06:45:17Z',
};

const CATALOGUE_ONLY = {
  xml_id: 'DHV5_0088',
  permalink: `${SITE}/inscriptions/DHV5_0088`,
  title_en: 'Tombstone inscription',
  edition_html: '',
  edition_diplomatic: '',
  translation_en: '',
  location_display: 'Vank',
  date_text: '',
  bibliography_citations: [],
  source_detail: { name: 'Corpus' },
};

describe('editionText', () => {
  it('numbers the lines and keeps the editorial signs', () => {
    expect(editionText(FULL.edition_html)).toBe('1 Կամաւն Ա⸤ստուծո⸥յ, ես Վարդան\n2 ալին & տվի');
    expect(editionText('')).toBe('');
  });
});

describe('inscriptionMarkdown', () => {
  it('has the heading, the sections and the citation', () => {
    const md = inscriptionMarkdown(FULL, { site: SITE });
    expect(md.startsWith('# ART0042: Donation of Ter Vardan\n')).toBe(true);
    for (const heading of ['## Edition', '## English translation', '## Place and date', '## Bibliography', '## Cite this record']) {
      expect(md).toContain(heading);
    }
    expect(md).toContain('1 Կամաւն Ա⸤ստուծո⸥յ');
    expect(md).toContain('⸤ ⸥ an abbreviation written out by the editor');
    expect(md).toContain('Barkhudaryan. Divan V (1982), 12');
    expect(md).toContain(FULL.citation);
    expect(md).toContain('CC BY-NC-SA 4.0');
  });

  it('a catalogue-only record has no empty sections', () => {
    const md = inscriptionMarkdown(CATALOGUE_ONLY, { site: SITE });
    expect(md).not.toContain('## Edition');
    expect(md).not.toContain('## English translation');
    expect(md).not.toContain('## Bibliography');
    expect(md).not.toMatch(/undefined|null|NaN/);
    expect(md).not.toMatch(/##[^\n]*\n\s*\n##/);
    expect(md).toContain('No reading yet');
    expect(md).toContain(`${SITE}/inscriptions/DHV5_0088`);
  });

  it('omits the signs key when the edition has no signs', () => {
    const plain = { ...FULL, edition_html: '<div><span class="epidoc-lb">1</span>Թիւ</div>' };
    expect(inscriptionMarkdown(plain, { site: SITE })).not.toContain('Editorial signs');
  });
});

describe('llms-full.txt and llms.txt', () => {
  it('holds every record once, separated, with the licence at the top', () => {
    const txt = llmsFullTxt([FULL, CATALOGUE_ONLY], { site: SITE });
    expect(txt.split('\n---\n')).toHaveLength(3);
    expect(txt.match(/CC BY-NC-SA 4\.0/g).length).toBeGreaterThanOrEqual(1);
    expect(txt.indexOf('CC BY-NC-SA 4.0')).toBeLessThan(txt.indexOf('# ART0042'));
    expect(txt).toContain('# DHV5_0088');
  });

  it('llms.txt links the full text and the per-record Markdown', () => {
    const txt = llmsTxt({ site: SITE, api: 'https://api.test/api', total: 2 });
    expect(txt).toContain(`${SITE}/llms-full.txt`);
    expect(txt).toContain(`${SITE}/inscriptions/<identifier>.md`);
  });

  it('a record page names its Markdown alternate', () => {
    expect(inscriptionHead(FULL, { site: SITE })).toContain(
      `<link rel="alternate" type="text/markdown" title="Plain text" href="${SITE}/inscriptions/ART0042.md" />`);
  });
});
