// Static pages: what a crawler, a citation manager or a reader without JavaScript receives.
// Each page is the SPA shell with its own <head> and the record written into #root; the app
// replaces #root when it starts.

import { readFileSync } from 'node:fs';
import { citedPage, clip, esc, isoDay, longDate, num, scriptJson, textOf } from './html.mjs';

// the data model's prose lives in one file the app reads too, so the two cannot drift
const MODEL = JSON.parse(readFileSync(new URL('../../src/content/dataModel.json', import.meta.url), 'utf8'));
const { contributors: CONTRIBUTORS } = JSON.parse(readFileSync(new URL('../../src/content/contributors.json', import.meta.url), 'utf8'));
const { members: TEAM } = JSON.parse(readFileSync(new URL('../../src/content/team.json', import.meta.url), 'utf8'));

export const SITE_NAME = 'Artsakh Epigraphy Atlas';
export const DEFAULT_LICENCE = {
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  images: 'Images are not covered by this licence: rights remain with the photographers and publications credited with each image.',
};

const STYLE = `<style>
.pr-bar{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--color-border,#e5e7eb)}
.pr-bar a{color:inherit;text-decoration:none}.pr-brand{font-weight:600;font-family:var(--font-heading,Georgia,serif);margin-right:auto}
.pr{max-width:1120px;margin:0 auto;padding:24px 16px 48px;color:var(--color-text,#1f2937);line-height:1.6}
.pr h1{font-family:var(--font-heading,Georgia,serif);font-size:1.75rem;line-height:1.25;margin:0 0 4px}
.pr h2{font-family:var(--font-heading,Georgia,serif);font-size:1.1rem;margin:0 0 8px}
.pr a{color:var(--color-primary,#1e3a5f)}.pr-muted{color:var(--color-text-muted,#6b7280)}
.pr-grid{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:32px;margin-top:20px}
@media (max-width:800px){.pr-grid{grid-template-columns:minmax(0,1fr)}}
.pr section{margin:0 0 28px}.pr-text{white-space:pre-line}
.pr dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 16px;margin:0}
.pr dt{color:var(--color-text-muted,#6b7280)}.pr dd{margin:0;overflow-wrap:anywhere}
.pr-cite{padding:12px 16px;border-left:3px solid var(--color-primary,#1e3a5f);background:var(--color-bg-alt,#f5f5f2);overflow-wrap:anywhere}
.pr-figs{display:flex;flex-wrap:wrap;gap:12px}.pr-figs figure{margin:0;width:220px}.pr-figs img{width:100%;height:auto;display:block}
.pr-figs figcaption{font-size:.85em}.pr-list{padding-left:1.2em}.pr-list li{margin:0 0 6px}
.pr-foot{border-top:1px solid var(--color-border,#e5e7eb);padding-top:16px;font-size:.9em;color:var(--color-text-muted,#6b7280)}
.pr-team{display:flow-root;margin:0 0 28px}.pr-team img{float:left;width:144px;height:auto;margin:0 16px 8px 0;background:#fff}
.pr-table{border-collapse:collapse;margin:12px 0;width:100%;max-width:38rem}
.pr-table td{border-bottom:1px solid var(--color-border,#e5e7eb);padding:6px 8px}
.pr-table td:last-child{text-align:right;font-variant-numeric:tabular-nums}
.pr-table.pr-wide{max-width:none}.pr-table.pr-wide td,.pr-table.pr-wide th{text-align:left;vertical-align:top}
.pr-table.pr-wide td:last-child{text-align:left}
.pr code{overflow-wrap:anywhere}
@media (max-width:640px){.pr-table.pr-wide{display:block;overflow-x:auto}}
</style>`;

function siteFoot() {
  return '<footer class="pr pr-foot"><p>Texts and data: '
    + `<a rel="license" href="${DEFAULT_LICENCE.url}">${DEFAULT_LICENCE.name}</a>. ${esc(DEFAULT_LICENCE.images)}</p>`
    + '<p><a href="/about/data">About the data</a> · <a href="/about/data-model">Data model</a> · <a href="/about/team">Research team</a></p>'
    + CONTRIBUTORS.map((c) => `<p>Contributions: ${esc(c.short)} by <a href="${esc(c.href)}">${esc(c.name)}</a>`
      + ` — ${esc(c.people.join(', '))}.</p>`).join('')
    + '</footer>';
}

function siteBar() {
  return `<header class="pr-bar"><a class="pr-brand" href="/">${SITE_NAME}</a>`
    + '<a href="/inscriptions">Inscriptions</a><a href="/map">Map</a><a href="/about">About</a>'
    + '<a href="/about/data">About the data</a><a href="/about/data-model">Data model</a></header>';
}

/** Put a page into the SPA shell. Throws if the shell no longer has the expected slots. */
export function renderPage(shell, { title, description, head = '', body = '', noindex = false }) {
  const slots = [/<title>[\s\S]*?<\/title>/, /<meta name="description"[^>]*>/, '</head>', '<div id="root"></div>'];
  for (const slot of slots) {
    if (!(typeof slot === 'string' ? shell.includes(slot) : slot.test(shell))) {
      throw new Error(`index.html has no ${slot} — update scripts/prerender/pages.mjs`);
    }
  }
  const extraHead = [noindex ? '<meta name="robots" content="noindex" />' : '', head, STYLE].filter(Boolean).join('\n    ');
  // replacer functions, not strings: "$&" or "$'" in a record's text must stay literal
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(description)}" />`)
    .replace('</head>', () => `  ${extraHead}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}${noindex ? '' : siteFoot()}</div>`);
}

function commonHead({ url, title, description, type = 'website', image }) {
  return [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
  ].filter(Boolean).join('\n    ');
}

// ─── one inscription ────────────────────────────────────────────────────────

const label = (o) => (o ? o.name_en || o.name_hy || '' : '');

/** The record's title without the full stop the editors end it with. */
export function titleOf(ins, lang = 'en') {
  const t = lang === 'hy' ? ins.title_hy || '' : ins.title_en || ins.title_hy || '';
  return t.trim().replace(/[\s.]+$/, '');
}

export function bibliographyText(c) {
  const b = c.bibliography_detail || {};
  const page = citedPage(c.cited_page);
  return [b.author ? `${b.author}. ` : '', b.title || '', b.date_published ? ` (${b.date_published})` : '', page ? `, ${page}` : '']
    .join('').trim();
}

export const BASIS = {
  image: ['Checked against an image', 'An editor has read this text against a photograph of the stone published here.'],
  print: ['Follows a printed edition', 'The text is taken from the publication cited below and checked against its printed page, not against the stone.'],
  document: ["Follows a contributor's record", 'The text comes from the documentation the contributor made of the monument, not from a published edition.'],
  none: ['No reading yet', 'This record carries description and metadata; its text has not been transcribed.'],
};

function imageCaption(img) {
  return [img.kind_label || (img.is_drawing ? 'Drawing' : 'Photograph'), img.photographer, img.date_taken]
    .filter(Boolean).join(', ');
}

/** How the record was made: what the reading rests on, who recorded it, from what. */
function provenance(ins) {
  const [label, note] = BASIS[ins.edition_basis] || BASIS.none;
  const source = ins.source_detail;
  const citations = (ins.bibliography_citations || []).slice(0, 2).map(bibliographyText);
  const images = (ins.images || []).map(imageCaption).filter(Boolean);
  const rows = [
    ['Reading', `${label}. ${note}`],
    ['Recorded by', source ? [source.name, ins.source_record_id].filter(Boolean).join(' · ') : ''],
    ['Published in', citations.join('; ')],
    ['Images', images.join('; ')],
    ['Record', [ins.created_at ? `created ${longDate(ins.created_at)}` : '',
                ins.updated_at ? `last revised ${longDate(ins.updated_at)}` : ''].filter(Boolean).join(', ')],
  ].filter(([, v]) => v);
  return `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}

function dateLine(ins) {
  if (ins.date_text) return ins.date_text;
  if (ins.date_gregorian) return `${ins.date_gregorian} CE`;
  if (ins.date_not_before && ins.date_not_after) return `${ins.date_not_before}–${ins.date_not_after} CE`;
  return '';
}

function temporalCoverage(ins) {
  if (ins.date_gregorian_int) return String(ins.date_gregorian_int);
  if (ins.date_not_before && ins.date_not_after) return `${ins.date_not_before}/${ins.date_not_after}`;
  return undefined;
}

export function inscriptionDescription(ins) {
  const facts = [label(ins.object_type_detail), ins.location_display, dateLine(ins)].filter(Boolean).join(', ');
  const lead = [ins.xml_id, titleOf(ins)].filter(Boolean).join(': ');
  const text = ins.translation_en ? ` “${clip(ins.translation_en, 140)}”` : '';
  return clip(`${lead}. ${facts ? `${facts}.` : ''}${text}`, 300);
}

export function inscriptionJsonLd(ins, { site }) {
  const url = ins.permalink || `${site}/inscriptions/${ins.xml_id}`;
  const licence = ins.licence || DEFAULT_LICENCE;
  const photo = (ins.images || []).find((i) => !i.is_drawing) || (ins.images || [])[0];
  const place = ins.location_display
    ? {
        '@type': 'Place',
        name: ins.location_display,
        ...(ins.latitude != null && ins.longitude != null
          ? { geo: { '@type': 'GeoCoordinates', latitude: ins.latitude, longitude: ins.longitude } }
          : {}),
      }
    : undefined;
  // what the record rests on: the dataset it came from and the first publication citing it
  const basedOn = [
    ...(ins.source_detail?.name ? [{ '@type': 'Dataset', name: ins.source_detail.name }] : []),
    ...(ins.bibliography_citations?.length ? [{ '@type': 'CreativeWork', name: bibliographyText(ins.bibliography_citations[0]) }] : []),
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': url,
    url,
    identifier: { '@type': 'PropertyValue', propertyID: SITE_NAME, value: ins.xml_id },
    name: titleOf(ins) || ins.xml_id,
    ...(ins.title_hy && ins.title_en ? { alternateName: titleOf(ins, 'hy') } : {}),
    description: inscriptionDescription(ins),
    inLanguage: 'hy',
    isPartOf: { '@type': 'Dataset', '@id': `${site}/#dataset`, name: SITE_NAME, url: `${site}/` },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: `${site}/` },
    license: licence.url,
    ...(ins.created_at ? { datePublished: isoDay(ins.created_at) } : {}),
    ...(ins.updated_at ? { dateModified: isoDay(ins.updated_at) } : {}),
    ...(temporalCoverage(ins) ? { temporalCoverage: temporalCoverage(ins) } : {}),
    ...(place ? { spatialCoverage: place } : {}),
    ...(ins.monument_detail ? { about: { '@type': 'LandmarksOrHistoricalBuildings', name: label(ins.monument_detail) } } : {}),
    ...(photo ? { image: photo.medium_url || photo.image_url_full || photo.image } : {}),
    encoding: [
      {
        '@type': 'MediaObject',
        encodingFormat: 'application/tei+xml',
        contentUrl: ins.tei_url || `${url}.xml`,
        name: `${ins.xml_id} (TEI/EpiDoc)`,
      },
      { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: `${url}.md`, name: `${ins.xml_id} (plain text)` },
    ],
    ...(ins.bibliography_citations?.length ? { citation: ins.bibliography_citations.map(bibliographyText) } : {}),
    ...(basedOn.length ? { isBasedOn: basedOn } : {}),
    ...(ins.citation ? { creditText: ins.citation } : {}),
  };
}

function metaTags(ins, { site }) {
  const url = ins.permalink || `${site}/inscriptions/${ins.xml_id}`;
  const licence = ins.licence || DEFAULT_LICENCE;
  const title = titleOf(ins) || ins.xml_id;
  const tags = [
    // Highwire Press / Dublin Core: read by Zotero, Mendeley and Google Scholar
    ['citation_title', `${ins.xml_id}: ${title}`],
    ['citation_publisher', SITE_NAME],
    ['citation_publication_date', isoDay(ins.created_at).replace(/-/g, '/')],
    ['citation_online_date', isoDay(ins.updated_at).replace(/-/g, '/')],
    ['citation_public_url', url],
    ['citation_language', 'hy'],
    ['DC.title', title],
    ['DC.identifier', ins.xml_id],
    ['DC.identifier', url],
    ['DC.publisher', SITE_NAME],
    ['DC.type', 'Text'],
    ['DC.language', 'hy'],
    ['DC.coverage', ins.location_display],
    ['DC.date.modified', isoDay(ins.updated_at)],
    ['DC.rights', licence.url],
  ];
  return tags.filter(([, v]) => v).map(([k, v]) => `<meta name="${k}" content="${esc(v)}" />`).join('\n    ');
}

const CITATION_FILES = [['bibtex', 'application/x-bibtex', 'BibTeX'], ['ris', 'application/x-research-info-systems', 'RIS'],
  ['csl', 'application/vnd.citationstyles.csl+json', 'CSL-JSON']];

/** Citation files for reference managers, served by the API (one citation module for every format). */
function citationLinks(ins, api) {
  if (!api) return '';
  return CITATION_FILES.map(([style, type, name]) => `<link rel="alternate" type="${type}" title="${name}" `
    + `href="${esc(`${api}/inscriptions/${encodeURIComponent(ins.xml_id)}/cite/?style=${style}`)}" />`).join('\n    ');
}

export function inscriptionHead(ins, { site, api }) {
  const url = ins.permalink || `${site}/inscriptions/${ins.xml_id}`;
  const photo = (ins.images || []).find((i) => !i.is_drawing) || (ins.images || [])[0];
  const licence = ins.licence || DEFAULT_LICENCE;
  return [
    commonHead({
      url,
      title: `${ins.xml_id}: ${titleOf(ins) || 'Inscription'}`,
      description: inscriptionDescription(ins),
      type: 'article',
      image: photo ? photo.medium_url || photo.image_url_full : undefined,
    }),
    `<link rel="alternate" type="application/tei+xml" title="TEI/EpiDoc" href="${esc(ins.tei_url || `${url}.xml`)}" />`,
    `<link rel="alternate" type="text/markdown" title="Plain text" href="${esc(`${url}.md`)}" />`,
    `<link rel="license" href="${esc(licence.url)}" />`,
    citationLinks(ins, api),
    metaTags(ins, { site }),
    `<script type="application/ld+json">${scriptJson(inscriptionJsonLd(ins, { site }))}</script>`,
  ].filter(Boolean).join('\n    ');
}

function section(heading, inner, attrs = '') {
  return inner ? `<section${attrs}><h2>${esc(heading)}</h2>${inner}</section>` : '';
}

function textBlock(text, lang) {
  return text ? `<div class="pr-text"${lang ? ` lang="${lang}"` : ''}>${esc(text)}</div>` : '';
}

function detailsList(ins) {
  const dims = [['H', ins.dimensions_h], ['W', ins.dimensions_w], ['D', ins.dimensions_d]]
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${k} ${num(v)}`)
    .join(' × ');
  const rows = [
    ['Place', ins.location_display],
    ['Monument', ins.monument_detail ? [label(ins.monument_detail), ins.monument_detail.monument_type_en].filter(Boolean).join(' — ') : ''],
    ['Date', dateLine(ins)],
    ['Armenian date', ins.date_armenian],
    ['Object', label(ins.object_type_detail)],
    ['Kind of inscription', (ins.inscription_types_detail || []).map(label).join(', ')],
    ['Material', label(ins.material_detail)],
    ['Script', (ins.scripts_detail || []).map(label).join(', ')],
    ['Technique', label(ins.technique_detail)],
    ['Condition', label(ins.condition_detail)],
    ['Dimensions (cm)', dims],
    ['Lines', ins.line_count ? String(ins.line_count) : ''],
    ['Position', ins.layout_en],
    ['Coordinates', ins.latitude != null && ins.longitude != null ? `${ins.latitude}, ${ins.longitude}` : ''],
    ['Source', ins.source_detail ? [ins.source_detail.name, ins.source_record_id].filter(Boolean).join(' · ') : ''],
  ];
  return `<dl>${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}

function citeBlock(ins, { site }) {
  const url = ins.permalink || `${site}/inscriptions/${ins.xml_id}`;
  const licence = ins.licence || DEFAULT_LICENCE;
  const citation = ins.citation || `${SITE_NAME}, ${ins.xml_id}. ${url}`;
  const former = ins.former_identifiers?.length ? ` (formerly ${esc(ins.former_identifiers.join(', '))})` : '';
  return `<p class="pr-cite">${esc(citation)}</p>`
    + '<p class="pr-muted">When citing, add the date you consulted the record.</p>'
    + '<dl>'
    + `<dt>Permanent link</dt><dd><a href="${esc(url)}">${esc(url)}</a></dd>`
    + `<dt>Identifier</dt><dd>${esc(ins.xml_id)}${former}</dd>`
    + (ins.updated_at ? `<dt>Last revised</dt><dd><time datetime="${esc(ins.updated_at)}">${esc(longDate(ins.updated_at))}</time></dd>` : '')
    + `<dt>TEI/EpiDoc</dt><dd><a href="${esc(ins.tei_url || `${url}.xml`)}">${esc(ins.xml_id)}.xml</a></dd>`
    + `<dt>Licence</dt><dd>Texts and data: <a rel="license" href="${esc(licence.url)}">${esc(licence.name)}</a>. ${esc(licence.images)}</dd>`
    + '</dl>';
}

export function inscriptionBody(ins, { site }) {
  const title = titleOf(ins);
  const images = (ins.images || []).filter((i) => i.medium_url || i.image_url_full || i.image);
  const figures = images.length
    ? `<div class="pr-figs">${images.map((img) => {
        const src = img.medium_url || img.image_url_full || img.image;
        const caption = imageCaption(img);
        return `<figure><a href="${esc(img.image_url_full || img.image || src)}"><img src="${esc(src)}" alt="${esc(`${caption} of ${ins.xml_id}`)}" loading="lazy" /></a>`
          + `<figcaption class="pr-muted">${esc(caption)}</figcaption></figure>`;
      }).join('')}</div>`
    : '';
  const bibliography = (ins.bibliography_citations || []).length
    ? `<ul class="pr-list">${ins.bibliography_citations.map((c) => `<li>${esc(bibliographyText(c))}</li>`).join('')}</ul>`
    : '';
  const hasCoords = ins.latitude != null && ins.longitude != null;

  return siteBar()
    + '<main class="pr">'
    + `<nav class="pr-muted" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/inscriptions">Inscriptions</a> › ${esc(ins.xml_id)}</nav>`
    + '<article>'
    + `<h1>${esc(ins.xml_id)}${title ? `: ${esc(title)}` : ''}</h1>`
    + (ins.title_hy && ins.title_en ? `<p class="pr-muted" lang="hy">${esc(titleOf(ins, 'hy'))}</p>` : '')
    + '<div class="pr-grid"><div>'
    + `<p class="pr-muted">${esc((BASIS[ins.edition_basis] || BASIS.none)[0])}</p>`
    // edition_html comes from the backend's TEI renderer, which escapes all text
    + section('Edition', ins.edition_html ? `<div lang="hy">${ins.edition_html}</div>` : '')
    + section('Diplomatic transcription', textBlock(ins.edition_diplomatic, 'hy'))
    + section('Interpretive text', ins.edition_html ? '' : textBlock(ins.edition_interpretive, 'hy'))
    + section('English translation', textBlock(ins.translation_en))
    + section('Armenian translation', textBlock(ins.translation_hy, 'hy'))
    + section('Commentary', textBlock(ins.commentary_en) + textBlock(ins.commentary_hy, 'hy'))
    + section('Images', figures)
    + '</div><div>'
    + section('Details', detailsList(ins) + (hasCoords ? `<p><a href="/map?inscription=${encodeURIComponent(ins.xml_id)}">View on the map</a></p>` : ''))
    + section('How this record was made', provenance(ins))
    + section('Bibliography', bibliography)
    + section('Cite this record', citeBlock(ins, { site }))
    + '</div></div></article></main>';
}

/** Detail JSON the app reads on start instead of fetching it again (no spinner, no flash). */
export function prerenderData(ins, builtAt) {
  return `<script type="application/json" id="prerender-data">${scriptJson({ builtAt, inscription: ins })}</script>`;
}

export function inscriptionPage(shell, ins, { site, builtAt, api }) {
  return renderPage(shell, {
    title: `${ins.xml_id}: ${titleOf(ins) || 'Inscription'} · ${SITE_NAME}`,
    description: inscriptionDescription(ins),
    head: inscriptionHead(ins, { site, api }),
    body: inscriptionBody(ins, { site }) + prerenderData(ins, builtAt),
  });
}

/** A moved address (legacy numeric id, former identifier): points permanently at the record. */
export function redirectPage(targetPath, { site, xmlId }) {
  const url = `${site}${targetPath}`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${esc(xmlId)} · ${SITE_NAME}</title>
    <link rel="canonical" href="${esc(url)}" />
    <meta http-equiv="refresh" content="0; url=${esc(targetPath)}" />
    <script>location.replace(${scriptJson(targetPath)} + location.search + location.hash)</script>
  </head>
  <body><p>This record is at <a href="${esc(targetPath)}">${esc(url)}</a>.</p></body>
</html>
`;
}

// ─── collection pages ───────────────────────────────────────────────────────

export function listPage(shell, rows, { site }) {
  const items = rows.map((r) => {
    const facts = [r.object_type_name, r.monument_name || r.place_name, r.display_date !== 'Date unknown' ? r.display_date : '']
      .filter(Boolean).join(' · ');
    return `<li><a href="/inscriptions/${encodeURIComponent(r.xml_id)}">${esc(r.xml_id)}</a> ${esc(titleOf(r))}`
      + (facts ? ` <span class="pr-muted">— ${esc(facts)}</span>` : '') + '</li>';
  }).join('');
  const description = `All ${rows.length} inscriptions in the ${SITE_NAME}, each with a permanent address, edition or description, place, date and bibliography.`;
  return renderPage(shell, {
    title: `Inscriptions · ${SITE_NAME}`,
    description,
    head: commonHead({ url: `${site}/inscriptions`, title: `Inscriptions · ${SITE_NAME}`, description }),
    body: `${siteBar()}<main class="pr"><h1>Inscriptions</h1><p class="pr-muted">${esc(description)}</p><ul class="pr-list">${items}</ul></main>`,
  });
}

export function datasetJsonLd(rows, { site, corpusUrl, lastModified }) {
  const years = rows.map((r) => Number(r.date_gregorian)).filter((y) => Number.isInteger(y) && y > 0);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: SITE_NAME },
      {
        '@type': 'Dataset',
        '@id': `${site}/#dataset`,
        url: `${site}/`,
        name: SITE_NAME,
        description: `A digital corpus of the Armenian inscriptions of Artsakh (Nagorno-Karabakh): ${rows.length} records `
          + 'of inscriptions on monasteries, churches, khachkars and tombstones, with editions encoded in TEI/EpiDoc, '
          + 'translations, photographs and drawings, bibliography and a map. Every record has a permanent identifier and address.',
        keywords: ['Armenian epigraphy', 'inscriptions', 'Artsakh', 'Nagorno-Karabakh', 'khachkar', 'TEI', 'EpiDoc', 'digital humanities'],
        inLanguage: ['hy', 'en'],
        isAccessibleForFree: true,
        license: DEFAULT_LICENCE.url,
        creator: { '@type': 'Organization', name: SITE_NAME, url: `${site}/` },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: `${site}/` },
        spatialCoverage: {
          '@type': 'Place',
          name: 'Artsakh (Nagorno-Karabakh)',
          geo: { '@type': 'GeoShape', box: '38.8 45.5 40.6 47.3' },
        },
        ...(years.length ? { temporalCoverage: `${Math.min(...years)}/${Math.max(...years)}` } : {}),
        ...(lastModified ? { dateModified: lastModified } : {}),
        distribution: [{
          '@type': 'DataDownload',
          name: 'TEI/EpiDoc corpus (zip)',
          encodingFormat: 'application/zip',
          contentUrl: corpusUrl,
        }],
      },
    ],
  };
}

export function homePage(shell, rows, { site, corpusUrl, lastModified }) {
  const bySource = new Map();
  for (const r of rows) bySource.set(r.source_name || 'Other', (bySource.get(r.source_name || 'Other') ?? 0) + 1);
  const description = `A digital corpus of the Armenian inscriptions of Artsakh: ${rows.length} records with editions, `
    + 'translations, photographs, bibliography and a map, each at a permanent address.';
  const sources = [...bySource].map(([name, n]) => `<li>${esc(name)}: ${n} records</li>`).join('');
  const body = `${siteBar()}<main class="pr"><h1>${SITE_NAME}</h1>`
    + `<p>${esc(description)}</p><ul class="pr-list">${sources}</ul>`
    + '<p><a href="/inscriptions">Browse the inscriptions</a> · <a href="/map">Open the map</a> · <a href="/about">About the project</a></p>'
    + '<section><h2>Data and citation</h2><ul class="pr-list">'
    + '<li>Every record has a permanent identifier (ART0042, DHV5_0042) and address, <code>/inscriptions/&lt;identifier&gt;</code>; identifiers are never renumbered or reused.</li>'
    + '<li>Each record page gives a suggested citation and its TEI/EpiDoc file (<code>/inscriptions/&lt;identifier&gt;.xml</code>).</li>'
    + `<li><a href="${esc(corpusUrl)}">Download the whole corpus</a> as TEI/EpiDoc (zip, with a manifest and licence).</li>`
    + `<li>Texts and data: <a rel="license" href="${DEFAULT_LICENCE.url}">${DEFAULT_LICENCE.name}</a>. ${esc(DEFAULT_LICENCE.images)}</li>`
    + '</ul></section></main>';
  return renderPage(shell, {
    title: SITE_NAME,
    description,
    head: [
      commonHead({ url: `${site}/`, title: SITE_NAME, description }),
      `<link rel="license" href="${DEFAULT_LICENCE.url}" />`,
      `<script type="application/ld+json">${scriptJson(datasetJsonLd(rows, { site, corpusUrl, lastModified }))}</script>`,
    ].join('\n    '),
    body,
  });
}

export function aboutDataPage(shell, stats, { site }) {
  const c = stats.coverage || {};
  const total = stats.total_inscriptions || 0;
  const basis = stats.by_edition_basis || {};
  const row = (label, value) => (value === undefined || value === null ? ''
    : `<tr><td>${esc(label)}</td><td>${esc(String(value))}</td></tr>`);
  const table = (rows) => `<table class="pr-table"><tbody>${rows.join('')}</tbody></table>`;
  const description = `What the ${SITE_NAME} contains, how its records were made and checked, and which gaps remain.`;
  const body = `${siteBar()}<main class="pr"><h1>About the data</h1>`
    + `<p>${esc(description)}</p>`
    + '<section><h2>Where the records come from</h2>'
    + `${table(Object.entries(stats.by_source || {}).map(([name, n]) => row(name, `${n} records`)))}`
    + '<p>The ArmEpiC records were read against their printed sources page by page in September 2026: one reader '
    + 'reported every difference, a second reader tried to refute it, and only confirmed differences were changed. '
    + 'The community records were transcribed from Divan hay vimagrutyan vol. 5 and carry its page scans.</p></section>'
    + '<section><h2>What each reading rests on</h2>'
    + table([row('Follows a printed edition', basis.print), row("Follows a contributor's record", basis.document),
             row('Checked against an image published here', basis.image ?? 0), row('No reading yet', basis.none)])
    + '</section>'
    + '<section><h2>Coverage</h2>'
    + table([row('Inscriptions', total), row('Monuments', stats.total_monuments), row('Places', stats.total_places),
             row('With a transcription', c.with_edition), row('With an English translation', c.with_translation_en),
             row('With an Armenian translation', c.with_translation_hy),
             row('With a photograph of the stone', c.with_photograph), row('With a drawing', c.with_drawing),
             row('With a scan of the printed page', c.with_page_scan), row('With a bibliography', c.with_bibliography),
             row('Placed on the map', c.with_coordinates), row('Dated to an exact year', stats.dated_records),
             row('Date range', stats.earliest_year && stats.latest_year ? `${stats.earliest_year}–${stats.latest_year} CE` : null)])
    + '</section>'
    + '<section><h2>Known gaps</h2><ul class="pr-list">'
    + `<li>Most records have no transcription: the ${esc(String(c.without_edition ?? ''))} community records carry metadata, a drawing and the page scan, but not the text.</li>`
    + '<li>No reading has yet been checked against a photograph published here; readings follow the printed editions and the contributors\' records.</li>'
    + '<li>Not every transcription is encoded in TEI; some exist as plain text from a contributor\'s document.</li>'
    + '<li>Coordinates come from the monument or the settlement, not from a survey of each stone.</li>'
    + '<li>Nobody has confirmed that every photograph shows the stone its record describes.</li>'
    + '<li>49 confirmed scholarly problems await an editor\'s decision, and 54 more a second reader could not decide.</li>'
    + '</ul></section>'
    + '<section><h2>Using the data</h2><ul class="pr-list">'
    + '<li>Every record has a permanent identifier and address, and a suggested citation. Identifiers are never renumbered or reused.</li>'
    + '<li>Each record publishes its TEI/EpiDoc file at <code>/inscriptions/&lt;identifier&gt;.xml</code>.</li>'
    + `<li>Texts and data: <a rel="license" href="${DEFAULT_LICENCE.url}">${DEFAULT_LICENCE.name}</a>. ${esc(DEFAULT_LICENCE.images)}</li>`
    + '</ul></section></main>';
  return renderPage(shell, {
    title: `About the data · ${SITE_NAME}`,
    description,
    head: commonHead({ url: `${site}/about/data`, title: `About the data · ${SITE_NAME}`, description }),
    body,
  });
}

function fillAddresses(text, { site, api }) {
  return text.split('{site}').join(site).split('{api}').join(api);
}

/** The data model, documented: the same content as the app's page, from the same JSON. */
export function dataModelPage(shell, vocab, { site, api }) {
  const cell = (v) => `<td>${v}</td>`;
  const table = (rows) => `<table class="pr-table pr-wide"><tbody>${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table>`;
  const terms = (list) => `<table class="pr-table pr-wide"><thead><tr><th>Term</th><th>Identifier</th><th>Meaning</th><th>Records</th></tr></thead><tbody>`
    + list.map((t) => `<tr><td>${esc(t.name_en || t.name_hy)}${t.name_en && t.name_hy ? ` <span lang="hy">· ${esc(t.name_hy)}</span>` : ''}</td>`
      + `<td><code>${esc(t.xml_id)}</code></td><td>${t.description_en ? esc(t.description_en) : 'Not yet defined'}</td><td>${t.records}</td></tr>`).join('')
    + '</tbody></table>';

  const groups = MODEL.fieldGroups.map((g) => `<h3>${esc(g.title)}</h3>`
    + table(g.fields.map(([field, label, meaning]) => [`<strong>${esc(label)}</strong><br><code>${esc(field)}</code>`,
      esc(fillAddresses(meaning, { site, api }))]))).join('');
  const vocabularies = MODEL.vocabularies.map(([key, title, prefix]) => {
    const list = vocab.vocabularies[key] || [];
    return `<details><summary>${esc(title)} (${esc(prefix)}…, ${list.length})</summary>${terms(list)}</details>`;
  }).join('');
  const sources = `<details><summary>Sources (SRC_…, ${vocab.vocabularies.sources.length})</summary>`
    + table(vocab.vocabularies.sources.map((src) => [esc(src.name), `<code>${esc(src.xml_id)}</code>`,
      esc(src.description || 'Not yet described'), String(src.records)])) + '</details>';
  const identifiers = table(vocab.identifiers.map((i) => [`<code>${esc(i.prefix)}</code>`, esc(i.meaning),
    i.urn ? `<code>${esc(i.urn)}&lt;id&gt;</code>` : '—']));
  const signs = table(MODEL.signs.map(([sign, meaning]) => [esc(sign), esc(meaning)]));
  const access = table(MODEL.access.map(([what, where, note]) => [`<strong>${esc(what)}</strong>`,
    `<code>${esc(fillAddresses(where, { site, api }))}</code>`, esc(fillAddresses(note, { site, api }))]));

  const description = 'How the Artsakh Epigraphy Atlas is structured: identifiers, the fields of a record, the controlled vocabularies, the editorial signs and how to get the data.';
  const body = `${siteBar()}<main class="pr"><h1>Data model</h1><p>${esc(MODEL.intro)}</p>`
    + `<section><h2>Identifiers</h2>${identifiers}</section>`
    + `<section><h2>A record, field by field</h2>${groups}</section>`
    + `<section><h2>Controlled vocabularies</h2>${vocabularies}${sources}</section>`
    + `<section><h2>Reading the text: the editorial signs</h2>${signs}</section>`
    + `<section><h2>Getting the data</h2>${access}</section></main>`;
  return renderPage(shell, {
    title: `Data model · ${SITE_NAME}`,
    description,
    head: commonHead({ url: `${site}/about/data-model`, title: `Data model · ${SITE_NAME}`, description }),
    body,
  });
}

/** For AI and research tools: what this site is and where its data is, in plain text. */
export function llmsTxt({ site, api, total }) {
  return `# ${SITE_NAME}

> A digital corpus of the Armenian inscriptions of Artsakh (Nagorno-Karabakh): ${total} records, each with a permanent address, a TEI/EpiDoc file and a plain-text version. Some carry a full edition, transcription and translation; most are catalogue entries from the printed corpus of 1982 (place, object, date, page scan) without a reading yet. With photographs, drawings, bibliography and a map. Texts and data are licensed ${DEFAULT_LICENCE.name}; images are not covered by that licence.

Every record has a permanent identifier (ART0042, DHV5_0042) and a permanent address that is never renumbered or reused.

## Records
- [All inscriptions](${site}/inscriptions): the list, each record linked
- Record page: ${site}/inscriptions/<identifier> (text, place, bibliography, suggested citation)
- Record as TEI/EpiDoc XML: ${site}/inscriptions/<identifier>.xml
- Record as plain text (Markdown): ${site}/inscriptions/<identifier>.md
- [Whole corpus as plain text](${site}/llms-full.txt): every record, one after another
- [Sitemap](${site}/sitemap.xml)

## Search and indices
- [Search](${site}/search?q=Gandzasar): inscriptions, monuments, settlements, publications and terms at once; Armenian or any romanisation (Gandzasar = Ganjasar = Գանձասար); editorial brackets need not be typed
- Search as data: ${api}/search/?q=<words> (JSON: ranked results with matched passages; filters by place, monument, object type, century, person named, date range, distance; facet counts with facets=true) and ${api}/search/suggest/?q=<name> (identifiers for a name)
- Indices: [places](${site}/indices/places), [types](${site}/indices/types), [chronology](${site}/indices/dates), [names in the texts](${site}/indices/names)
- MCP server for AI assistants, streamable HTTP: ${api.replace(/\/api$/, '')}/mcp (tools: search_atlas, resolve_name, list_values, get_inscription, get_inscription_tei, get_record; read-only, no account)

## Data and documentation
- [About the data](${site}/about/data): coverage, provenance and known gaps
- [Data model](${site}/about/data-model): fields, identifiers, controlled vocabularies, editorial signs
- [Research team](${site}/about/team): who is behind the project
- [Whole corpus, TEI/EpiDoc zip](${api}/inscriptions/tei-corpus/)
- [OAI-PMH endpoint](${site}/oai?verb=Identify): oai_dc and tei, one set per source
- [JSON API](${api}/inscriptions/): read-only without an account
- [Authority files](${api}/vocabularies/)

## Citing
Each record page gives a suggested citation. Cite the record's identifier and revision date, not a database id.
`;
}

/** The research team, from the content the app reads too: every biography in the page's own HTML. */
export function teamPage(shell, { site }) {
  const title = 'Research team';
  const description = 'The people behind the Artsakh Epigraphy Atlas: its epigraphers, digital humanists, data managers, engineers and students.';
  const bio = ({ bio: text, link }) => (link
    ? esc(text).replace(esc(link.text), `<a href="${esc(link.href)}">${esc(link.text)}</a>`)
    : esc(text));
  const members = TEAM.map((m) => `<article class="pr-team" id="${esc(m.id)}">`
    + `<img src="${esc(m.photo)}" alt="Portrait of ${esc(m.name)}" width="400" height="500" loading="lazy" />`
    + `<h2>${esc(m.credential ? `${m.name}, ${m.credential}` : m.name)}</h2><p>${bio(m)}</p></article>`).join('');
  return renderPage(shell, {
    title: `${title} · ${SITE_NAME}`,
    description,
    head: commonHead({ url: `${site}/about/team`, title: `${title} · ${SITE_NAME}`, description }),
    body: `${siteBar()}<main class="pr"><h1>Research Team</h1><p>${esc(description)}</p>${members}</main>`,
  });
}

export function simplePage(shell, { site, path, title, description, heading, text, canonicalPath }) {
  const url = `${site}${canonicalPath ?? path}`;
  return renderPage(shell, {
    title: `${title} · ${SITE_NAME}`,
    description,
    head: commonHead({ url, title: `${title} · ${SITE_NAME}`, description }),
    body: `${siteBar()}<main class="pr"><h1>${esc(heading ?? title)}</h1>${text.map((p) => `<p>${esc(p)}</p>`).join('')}</main>`,
  });
}

export function notFoundPage(shell) {
  return renderPage(shell, {
    title: `Page not found · ${SITE_NAME}`,
    description: 'This address does not exist in the Artsakh Epigraphy Atlas.',
    noindex: true,
    body: `${siteBar()}<main class="pr"><h1>Page not found</h1><p>This address does not exist. `
      + 'Records live at <code>/inscriptions/&lt;identifier&gt;</code>, e.g. <a href="/inscriptions/ART0001">/inscriptions/ART0001</a>.</p></main>',
  });
}

export function sitemap(entries) {
  const urls = entries.map(({ loc, lastmod }) => `  <url><loc>${esc(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function robots(site) {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`;
}

export { textOf };
