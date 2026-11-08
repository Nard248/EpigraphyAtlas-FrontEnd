// @vitest-environment node
// Machine-readable metadata on record pages and the MCP server card for AI clients.
import { describe, expect, it } from 'vitest';
import { mcpServerCard } from './discovery.mjs';
import { inscriptionHead, inscriptionJsonLd } from './pages.mjs';

const SITE = 'https://armenianepigraphy.com';
const API = 'https://api.test/api';
const RECORD = {
  xml_id: 'ART0042',
  permalink: `${SITE}/inscriptions/ART0042`,
  title_en: 'Building inscription of the Kathoghike',
  citation: `Artsakh Epigraphy Atlas, ART0042: “Building inscription of the Kathoghike”. Record last revised 19 September 2026. ${SITE}/inscriptions/ART0042`,
  source_detail: { name: 'ArmEpiC' },
  bibliography_citations: [{ bibliography_detail: { author: 'Barkhudaryan', title: 'Divan V', date_published: '1982' }, cited_page: '12' }],
  updated_at: '2026-09-19T06:45:17Z',
  created_at: '2026-06-10T11:14:17Z',
};

describe('record JSON-LD', () => {
  const ld = inscriptionJsonLd(RECORD, { site: SITE });
  it('has a typed identifier, its basis and a credit line', () => {
    expect(ld.identifier).toEqual({ '@type': 'PropertyValue', propertyID: 'Artsakh Epigraphy Atlas', value: 'ART0042' });
    expect(ld.isBasedOn).toEqual([
      { '@type': 'Dataset', name: 'ArmEpiC' },
      { '@type': 'CreativeWork', name: 'Barkhudaryan. Divan V (1982), 12' },
    ]);
    expect(ld.creditText).toBe(RECORD.citation);
    expect(ld.citation).toEqual(['Barkhudaryan. Divan V (1982), 12']);
  });
  it('offers the TEI and the plain text as encodings', () => {
    expect(ld.encoding.map((e) => e.encodingFormat)).toEqual(['application/tei+xml', 'text/markdown']);
    expect(ld.encoding[1].contentUrl).toBe(`${SITE}/inscriptions/ART0042.md`);
  });
  it('a record without source or bibliography has no isBasedOn', () => {
    const bare = inscriptionJsonLd({ xml_id: 'DHV5_0001', title_en: 'x' }, { site: SITE });
    expect(bare.isBasedOn).toBeUndefined();
    expect(JSON.stringify(bare)).not.toMatch(/undefined|null/);
  });
});

describe('record head', () => {
  it('links the three citation files on the API', () => {
    const head = inscriptionHead(RECORD, { site: SITE, api: API });
    expect(head).toContain(`<link rel="alternate" type="application/x-bibtex" title="BibTeX" href="${API}/inscriptions/ART0042/cite/?style=bibtex" />`);
    expect(head).toContain(`href="${API}/inscriptions/ART0042/cite/?style=ris"`);
    expect(head).toContain(`href="${API}/inscriptions/ART0042/cite/?style=csl"`);
  });
  it('without an API address it links no citation files', () => {
    expect(inscriptionHead(RECORD, { site: SITE })).not.toContain('/cite/');
  });
});

describe('MCP server card', () => {
  const card = mcpServerCard({ site: SITE, api: API });
  it('describes the public server and its endpoint', () => {
    expect(card.name).toBe('com.armenianepigraphy/atlas');
    expect(card.websiteUrl).toBe(SITE);
    expect(card.remotes).toEqual([{ type: 'streamable-http', url: 'https://api.test/mcp' }]);
    expect(JSON.stringify(card)).not.toContain('/mcp/admin');
  });
  it('names the tools and the workflows in its namespaced metadata', () => {
    const meta = card._meta['com.armenianepigraphy/atlas'];
    expect(meta.tools).toEqual(['search_atlas', 'resolve_name', 'list_values', 'get_inscription', 'get_inscription_tei', 'get_record']);
    expect(meta.prompts).toEqual(['study_inscription', 'survey_place', 'trace_name', 'compare_with_source', 'check_record']);
    expect(meta.authentication).toBe('none');
  });
});
