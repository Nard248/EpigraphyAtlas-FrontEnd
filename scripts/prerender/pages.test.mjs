// @vitest-environment node
// (the prerender runs in Node; there is no DOM here, and import.meta.url must be a file URL)
import { describe, expect, it } from 'vitest';
import { citedPage, clip, esc, longDate, scriptJson } from './html.mjs';
import {
  aboutDataPage, bibliographyText, dataModelPage, homePage, inscriptionPage, listPage, notFoundPage, redirectPage, renderPage,
  llmsTxt, robots, sitemap, teamPage, titleOf,
} from './pages.mjs';
import { existsSync, readFileSync } from 'node:fs';

const SITE = 'https://armenianepigraphy.com';
const SHELL = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Artsakh Epigraphy Atlas</title>
    <meta name="description" content="Interactive atlas" />
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const RECORD = {
  id: 31,
  xml_id: 'ART0001',
  permalink: `${SITE}/inscriptions/ART0001`,
  tei_url: `${SITE}/inscriptions/ART0001.xml`,
  citation: `Artsakh Epigraphy Atlas, ART0001: “Donation of $& Ter Hovhannes”. Record last revised 19 September 2026. ${SITE}/inscriptions/ART0001`,
  licence: { name: 'CC BY-NC-SA 4.0', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', images: 'Images are not covered.' },
  former_identifiers: ['ART0001-OLD'],
  title_en: 'Donation of $& Ter Hovhannes </script><script>alert(1)</script>.',
  title_hy: 'Տեր Հովհաննեսի նվիրատվական վիմագիրը.',
  location_display: 'Gavit, Gandzasar, Vank',
  latitude: 40.2233,
  longitude: 46.7411,
  date_text: 'Armenian year 720 (1271 CE)',
  date_gregorian_int: 1271,
  object_type_detail: { name_en: 'tympanum' },
  monument_detail: { name_en: 'Gandzasar', monument_type_en: 'monastery' },
  inscription_types_detail: [{ name_en: 'Donation' }],
  scripts_detail: [],
  dimensions_h: '158.00',
  edition_html: '<div class="epidoc-edition"><span class="epidoc-lb">1</span>Թիւ</div>',
  translation_en: 'In the year 720',
  bibliography_citations: [{ bibliography_detail: { author: 'Orbeli', title: 'Inscriptions', date_published: '2016' }, cited_page: ', p. 19' }],
  images: [{ image: 'https://x/a b.jpg', medium_url: 'https://x/m.jpg', photographer: 'A. H.', is_drawing: false }],
  source_detail: { name: 'ArmEpiC' },
  edition_basis: 'print',
  created_at: '2026-06-10T11:14:17Z',
  updated_at: '2026-09-19T06:45:17Z',
};

function jsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  return JSON.parse(m[1]);
}

describe('html helpers', () => {
  it('escapes markup and keeps JSON inside <script> inert', () => {
    expect(esc('<a href="x">&\'')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
    const out = scriptJson({ t: '</script><b> ' });
    expect(out).not.toContain('</script');
    expect(JSON.parse(out).t).toBe('</script><b> ');
  });

  it('formats dates, clips, and cleans cited pages', () => {
    expect(longDate('2026-09-19T23:59:00Z')).toBe('19 September 2026');
    expect(clip('alpha beta gamma delta', 18)).toBe('alpha beta gamma…');
    expect(citedPage(', p. 19')).toBe('p. 19');
    expect(bibliographyText(RECORD.bibliography_citations[0])).toBe('Orbeli. Inscriptions (2016), p. 19');
    expect(titleOf(RECORD, 'hy')).toBe('Տեր Հովհաննեսի նվիրատվական վիմագիրը');
  });
});

describe('record page', () => {
  const html = inscriptionPage(SHELL, RECORD, { site: SITE, builtAt: 1 });

  it('has one canonical address and the tags citation managers read', () => {
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain(`<link rel="canonical" href="${SITE}/inscriptions/ART0001" />`);
    expect(html).toContain(`<link rel="alternate" type="application/tei+xml" title="TEI/EpiDoc" href="${SITE}/inscriptions/ART0001.xml" />`);
    expect(html).toContain('<meta name="citation_publication_date" content="2026/06/10" />');
    expect(html).toContain('<meta name="DC.identifier" content="ART0001" />');
  });

  it('never lets record text break out of the page ($ patterns, script tags)', () => {
    expect(html).toContain('Donation of $&amp; Ter Hovhannes');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html.match(/<script/g).length).toBe(3);   // app bundle, JSON-LD, embedded record
  });

  it('writes the record into #root with its text, bibliography and citation', () => {
    const root = html.slice(html.indexOf('<div id="root">'));
    for (const text of ['<span class="epidoc-lb">1</span>Թիւ', 'In the year 720', 'Orbeli. Inscriptions (2016), p. 19',
      'Record last revised 19 September 2026', 'formerly ART0001-OLD', 'Dimensions (cm)</dt><dd>H 158',
      'href="/map?inscription=ART0001"']) {
      expect(root).toContain(text);
    }
  });

  it('carries valid JSON-LD and the record for the app', () => {
    const ld = jsonLd(html);
    expect(ld['@type']).toBe('CreativeWork');
    expect(ld.identifier).toEqual({ '@type': 'PropertyValue', propertyID: 'Artsakh Epigraphy Atlas', value: 'ART0001' });
    expect(ld.temporalCoverage).toBe('1271');
    expect(ld.spatialCoverage.geo.latitude).toBe(40.2233);
    expect(ld.encoding[0].contentUrl).toBe(`${SITE}/inscriptions/ART0001.xml`);
    const data = JSON.parse(html.match(/<script type="application\/json" id="prerender-data">([\s\S]*?)<\/script>/)[1]);
    expect(data.inscription.title_en).toBe(RECORD.title_en);
  });

  it('refuses a shell without the expected slots', () => {
    expect(() => renderPage('<html><head></head><body></body></html>', { title: 't', description: 'd' })).toThrow(/index.html has no/);
  });
});

describe('site pages', () => {
  const rows = [{ xml_id: 'ART0001', title_en: 'A.', source_name: 'ArmEpiC', date_gregorian: '1271', display_date: 'Date unknown' },
    { xml_id: 'DHV5_0042', title_en: 'B', source_name: 'Community Narek C.', date_gregorian: '1230', place_name: 'Kolatak' }];

  it('home publishes the Dataset with its download', () => {
    const ld = jsonLd(homePage(SHELL, rows, { site: SITE, corpusUrl: 'https://api/tei-corpus/', lastModified: '2026-09-19' }));
    const dataset = ld['@graph'].find((n) => n['@type'] === 'Dataset');
    expect(dataset.distribution[0].contentUrl).toBe('https://api/tei-corpus/');
    expect(dataset.temporalCoverage).toBe('1230/1271');
    expect(dataset.description.length).toBeGreaterThan(50);
  });

  it('the list links every record and hides "Date unknown"', () => {
    const html = listPage(SHELL, rows, { site: SITE });
    expect(html).toContain('<a href="/inscriptions/DHV5_0042">DHV5_0042</a>');
    expect(html).not.toContain('Date unknown');
  });

  it('404 is noindex; redirects point permanently at the record', () => {
    expect(notFoundPage(SHELL)).toContain('<meta name="robots" content="noindex" />');
    const r = redirectPage('/inscriptions/ART0001', { site: SITE, xmlId: 'ART0001' });
    expect(r).toContain('<meta http-equiv="refresh" content="0; url=/inscriptions/ART0001" />');
    expect(r).toContain(`<link rel="canonical" href="${SITE}/inscriptions/ART0001" />`);
  });

  it('sitemap and robots', () => {
    expect(sitemap([{ loc: `${SITE}/inscriptions/ART0001`, lastmod: '2026-09-19' }]))
      .toContain(`<url><loc>${SITE}/inscriptions/ART0001</loc><lastmod>2026-09-19</lastmod></url>`);
    expect(robots(SITE)).toBe(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);
  });
});

describe('provenance and the data page', () => {
  it('a record says what its reading rests on and where it came from', () => {
    const root = inscriptionPage(SHELL, RECORD, { site: SITE, builtAt: 1 });
    const body = root.slice(root.indexOf('<div id="root">'));
    expect(body).toContain('Follows a printed edition');
    expect(body).toContain('How this record was made');
    expect(body).toContain('Recorded by</dt><dd>ArmEpiC');
    expect(body).toContain('last revised 19 September 2026');
  });

  it('the data page reports coverage and gaps', () => {
    const stats = {
      total_inscriptions: 657, total_monuments: 60, total_places: 40,
      by_source: { ArmEpiC: 77, 'Community Narek C.': 580 },
      by_edition_basis: { print: 50, document: 22, none: 585 },
      coverage: { with_edition: 72, without_edition: 585, with_translation_en: 57, with_translation_hy: 64,
        with_photograph: 77, with_drawing: 200, with_page_scan: 580, with_bibliography: 651, with_coordinates: 655 },
      dated_records: 300, earliest_year: 581, latest_year: 1998,
    };
    const html = aboutDataPage(SHELL, stats, { site: SITE });
    expect(html).toContain('<link rel="canonical" href="https://armenianepigraphy.com/about/data" />');
    for (const text of ['Community Narek C.', '580 records', 'With a photograph of the stone', 'Known gaps',
      '581–1998 CE', 'Checked against an image published here']) {
      expect(html).toContain(text);
    }
  });
});

describe('data model, licence footer and llms.txt', () => {
  const vocab = {
    identifiers: [{ prefix: 'ART', meaning: 'An inscription recorded by ArmEpiC.', urn: 'urn:armepic:artsakh:ins:' }],
    vocabularies: {
      object_types: [{ xml_id: 'OBJ_KHACHKAR', name_en: 'khachkar', name_hy: 'խաչքար', description_en: '', description_hy: '', records: 5 }],
      inscription_types: [], materials: [], techniques: [], scripts: [],
      conditions: [{ xml_id: 'COND_FAIR', name_en: 'fair', name_hy: 'բավարար', description_en: 'Readable, if worn.', description_hy: '', records: 3 }],
      sources: [{ xml_id: 'SRC_ARMEPIDOC', name: 'ArmEpiC', description: '', url: '', records: 77 }],
    },
  };

  it('the team page carries every person, under its own address', () => {
    const { members } = JSON.parse(readFileSync(new URL('../../src/content/team.json', import.meta.url), 'utf8'));
    const html = teamPage(SHELL, { site: SITE });
    expect(html).toContain('<link rel="canonical" href="https://armenianepigraphy.com/about/team" />');
    expect(html).toContain('<a href="https://www.3darmenia.org/">www.3DArmenia.org</a>');
    expect(members).toHaveLength(9);
    expect(new Set(members.map((m) => m.id)).size).toBe(9);
    for (const m of members) {
      expect(html).toContain(`id="${m.id}"`);
      expect(html).toContain(`alt="Portrait of ${m.name}"`);
      expect(m.bio.startsWith(m.name)).toBe(true);
      expect(existsSync(new URL(`../../public${m.photo}`, import.meta.url))).toBe(true);
    }
  });

  it('the data model page is built from the shared content and the live vocabularies', () => {
    const html = dataModelPage(SHELL, vocab, { site: SITE, api: 'https://api.test/api' });
    for (const text of ['<link rel="canonical" href="https://armenianepigraphy.com/about/data-model" />',
      'A record, field by field', 'date_gregorian_int', 'never mistakes',           // shared content
      'OBJ_KHACHKAR', 'Not yet defined', 'Readable, if worn.', 'ArmEpiC',        // live vocabularies, gaps stated
      'https://armenianepigraphy.com/oai', 'https://api.test/api/vocabularies/',   // addresses filled in
      'urn:armepic:artsakh:ins:&lt;id&gt;']) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain('{site}');
    expect(html).not.toContain('{api}');
  });

  it('every indexable page carries the licence for texts and for images; the 404 does not', () => {
    for (const html of [homePage(SHELL, [], { site: SITE, corpusUrl: 'x', lastModified: '' }), listPage(SHELL, [], { site: SITE }),
      inscriptionPage(SHELL, RECORD, { site: SITE, builtAt: 1 })]) {
      expect(html).toContain('class="pr pr-foot"');
      expect(html).toContain('rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/"');
      expect(html).toContain('Images are not covered by this licence');
      expect(html).toContain('Armenian Culture In Numbers');
      expect(html).toContain('Mane Melikyan, Marta Mkrtchyan, Narek Chilingaryan');
    }
    expect(notFoundPage(SHELL)).not.toContain('class="pr pr-foot"');   // the style rule may be there; the element is not
  });

  it('llms.txt says what the site is and where the data is', () => {
    const txt = llmsTxt({ site: SITE, api: 'https://api.test/api', total: 657 });
    for (const text of ['# Artsakh Epigraphy Atlas', '657 records', `${SITE}/inscriptions/<identifier>.xml`,
      `${SITE}/oai?verb=Identify`, 'https://api.test/api/vocabularies/', 'CC BY-NC-SA 4.0',
      'https://api.test/api/search/?q=', `${SITE}/indices/names`, 'search_atlas', 'https://api.test/mcp']) {
      expect(txt).toContain(text);
    }
  });
});
