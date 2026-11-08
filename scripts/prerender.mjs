#!/usr/bin/env node
/**
 * Static pages for search engines, harvesters, citation managers and readers without
 * JavaScript. Runs after `vite build` (see package.json) against the live API and writes
 * into dist/:
 *
 *   inscriptions/<ID>.html   the record: head (canonical, JSON-LD, citation_*, DC) + full text
 *   inscriptions/<ID>.xml    its TEI/EpiDoc file
 *   inscriptions/<n>.html    redirects from pre-identifier numeric addresses and former identifiers
 *   inscriptions.html        every record, linked
 *   index.html, map.html, about*.html   pages with their own head
 *   sitemap.xml, robots.txt, 404.html (noindex), app.html (the bare app for app-only routes)
 *
 * The build fails if the API cannot deliver every record: a site without its static pages
 * must not replace one that has them.
 *
 *   PRERENDER=0 npm run build    skip (offline builds)
 *   SITE_URL=…                   canonical site (default https://armenianepigraphy.com)
 */
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isoDay } from './prerender/html.mjs';
import { inscriptionMarkdown, llmsFullTxt } from './prerender/markdown.mjs';
import { mcpServerCard } from './prerender/discovery.mjs';
import {
  aboutDataPage, dataModelPage, homePage, inscriptionPage, llmsTxt, listPage, notFoundPage, redirectPage, robots, simplePage, sitemap, teamPage,
} from './prerender/pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || 'https://armenianepigraphy.com').replace(/\/$/, '');
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 8);
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

if (process.env.PRERENDER === '0') {
  console.log('prerender: skipped (PRERENDER=0)');
  process.exit(0);
}

/** The API base URL the app is built with (same precedence as Vite's .env files). */
function viteEnv(name) {
  if (process.env[name]) return process.env[name];
  for (const file of ['.env.production.local', '.env.production', '.env.local', '.env']) {
    const p = path.join(ROOT, file);
    if (!existsSync(p)) continue;
    const m = readFileSync(p, 'utf8').match(new RegExp(`^\\s*${name}\\s*=\\s*(.*)$`, 'm'));
    if (m) return m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return undefined;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, as = 'json') {
  let last;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (res.ok) return as === 'json' ? res.json() : res.text();
      last = new Error(`${res.status} ${res.statusText} — ${url}`);
      if (res.status < 500 && res.status !== 429) throw Object.assign(last, { fatal: true });
    } catch (err) {
      if (err.fatal) throw err;
      last = err;
    }
    await sleep(1000 * 2 ** (attempt - 1));
  }
  throw last;
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }));
  return out;
}

async function write(rel, content) {
  const file = path.join(DIST, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

async function main() {
  const started = Date.now();
  const API = (viteEnv('VITE_API_BASE_URL') || '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(API)) throw new Error('VITE_API_BASE_URL is not set');
  if (/127\.0\.0\.1|localhost/.test(API) && !process.env.PRERENDER_ALLOW_LOCAL) {
    throw new Error(`refusing to prerender from a local API (${API}); set PRERENDER_ALLOW_LOCAL=1 to allow`);
  }

  // The bare app shell: dist/index.html straight from Vite (app.html on a re-run).
  let shell = await readFile(path.join(DIST, 'index.html'), 'utf8');
  if (!shell.includes('<div id="root"></div>')) {
    shell = await readFile(path.join(DIST, 'app.html'), 'utf8');
  }

  // Every record, in identifier order.
  const rows = [];
  let url = `${API}/inscriptions/?page_size=1000&ordering=xml_id`;
  let expected = null;
  while (url) {
    const page = await get(url);
    expected ??= page.count;
    rows.push(...page.results);
    url = page.next;
  }
  if (!rows.length || rows.length !== expected) {
    throw new Error(`the API listed ${rows.length} records but reported ${expected}`);
  }
  const stats = await get(`${API}/stats/`);
  const vocab = await get(`${API}/vocabularies/`);
  const unsafe = rows.filter((r) => !SAFE_ID.test(r.xml_id)).map((r) => r.xml_id);
  if (unsafe.length) throw new Error(`identifiers that cannot be file names: ${unsafe.join(', ')}`);
  console.log(`prerender: ${rows.length} records from ${API}`);

  let done = 0;
  const records = await mapLimit(rows, CONCURRENCY, async (row) => {
    const id = encodeURIComponent(row.xml_id);
    const [detail, tei] = await Promise.all([
      get(`${API}/inscriptions/${id}/`),
      get(`${API}/inscriptions/${id}/tei/?download=0`, 'text'),
    ]);
    if (detail.xml_id !== row.xml_id) throw new Error(`asked for ${row.xml_id}, got ${detail.xml_id}`);
    if (!tei.startsWith('<?xml')) throw new Error(`TEI for ${row.xml_id} is not XML`);
    if (++done % 100 === 0) console.log(`prerender: ${done}/${rows.length}`);
    return { detail, tei };
  });

  const builtAt = Date.now();
  const taken = new Set(rows.map((r) => r.xml_id));
  let redirects = 0;
  for (const { detail, tei } of records) {
    const target = `/inscriptions/${detail.xml_id}`;
    await write(`inscriptions/${detail.xml_id}.html`, inscriptionPage(shell, detail, { site: SITE, builtAt, api: API }));
    await write(`inscriptions/${detail.xml_id}.xml`, tei);
    await write(`inscriptions/${detail.xml_id}.md`, inscriptionMarkdown(detail, { site: SITE }));
    // addresses that pointed here before: the database id (pre-identifier links) and former identifiers
    for (const old of [String(detail.id), ...(detail.former_identifiers || [])]) {
      if (taken.has(old) || !SAFE_ID.test(old)) continue;
      taken.add(old);
      await write(`inscriptions/${old}.html`, redirectPage(target, { site: SITE, xmlId: detail.xml_id }));
      redirects++;
    }
  }

  const lastModified = records.map((r) => r.detail.updated_at).filter(Boolean).sort().at(-1);
  const corpusUrl = `${API}/inscriptions/tei-corpus/`;

  await write('app.html', shell);
  await write('404.html', notFoundPage(shell));
  await write('index.html', homePage(shell, rows, { site: SITE, corpusUrl, lastModified: isoDay(lastModified) }));
  await write('inscriptions.html', listPage(shell, rows, { site: SITE }));
  await write('map.html', simplePage(shell, {
    site: SITE, path: '/map', title: 'Map',
    description: 'Map of the inscriptions of Artsakh: every record placed at its monument or settlement, coloured by source.',
    text: ['The interactive map needs JavaScript. Every record is also listed on the inscriptions page.'],
  }));
  const about = {
    site: SITE, title: 'About the project', canonicalPath: '/about',
    description: 'About the Artsakh Epigraphy Atlas: the project, its method, team, partners and licence.',
    text: [
      'The Artsakh Epigraphy Atlas documents, preserves and makes accessible the Armenian inscriptions of Artsakh (Nagorno-Karabakh): the monasteries, churches, khachkars and tombstones of the region and the texts carved on them.',
      'Every record has a permanent identifier and address, a suggested citation and a TEI/EpiDoc file. The texts and data are licensed under CC BY-NC-SA 4.0; images remain the rights of the photographers and publications credited with them.',
    ],
  };
  for (const p of ['/about', '/about/methodology']) {
    await write(`${p.slice(1)}.html`, simplePage(shell, { ...about, path: p }));
  }
  await write('about/team.html', teamPage(shell, { site: SITE }));
  await write('about/data.html', aboutDataPage(shell, stats, { site: SITE }));
  await write('about/data-model.html', dataModelPage(shell, vocab, { site: SITE, api: API }));
  await write('llms.txt', llmsTxt({ site: SITE, api: API, total: rows.length }));
  await write('llms-full.txt', llmsFullTxt(records.map((r) => r.detail), { site: SITE }));
  const card = `${JSON.stringify(mcpServerCard({ site: SITE, api: API }), null, 2)}\n`;
  await write('.well-known/mcp/server-card.json', card);
  await write('.well-known/mcp.json', card);

  const sitemapEntries = [
    { loc: `${SITE}/`, lastmod: isoDay(lastModified) },
    { loc: `${SITE}/inscriptions`, lastmod: isoDay(lastModified) },
    { loc: `${SITE}/map` },
    { loc: `${SITE}/about` },
    { loc: `${SITE}/about/team` },
    { loc: `${SITE}/about/data`, lastmod: isoDay(lastModified) },
    { loc: `${SITE}/about/data-model`, lastmod: isoDay(lastModified) },
    ...records.map(({ detail }) => ({ loc: `${SITE}/inscriptions/${detail.xml_id}`, lastmod: isoDay(detail.updated_at) })),
  ];
  await write('sitemap.xml', sitemap(sitemapEntries));
  await write('robots.txt', robots(SITE));

  console.log(`prerender: ${records.length} record pages + TEI, ${redirects} redirects, sitemap `
    + `(${sitemapEntries.length} URLs) in ${((Date.now() - started) / 1000).toFixed(1)} s`);
}

main().catch((err) => {
  console.error(`prerender failed: ${err.stack || err}`);
  process.exit(1);
});
