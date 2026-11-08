// Plain-text (Markdown) records for AI readers and anyone who wants the text without the page:
// /inscriptions/<id>.md for each record and /llms-full.txt for the whole corpus. Built from the
// same detail JSON as the record page, so both say the same thing.
import { BASIS, DEFAULT_LICENCE, SITE_NAME, bibliographyText, titleOf } from './pages.mjs';

const LINE = /<span class="epidoc-lb"[^>]*>\s*([^<]*?)\s*<\/span>/g;
const SIGNS = [
  ['⸤', '⸤ ⸥ an abbreviation written out by the editor'],
  ['⸢', '⸢ ⸣ letters read with difficulty or supplied by the editor'],
  ['[', '[ ] lost letters restored by the editor'],
  ['⎣', '⎣ ⎦ letters supplied in a contributor’s reading'],
];

function decode(text) {
  return text
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}

/** The rendered edition as numbered lines, keeping its editorial signs (same rules as the MCP server). */
export function editionText(html) {
  if (!html) return '';
  const text = decode(String(html).replace(/\s+/g, ' ')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(LINE, (_, n) => (n ? `\n${n} ` : '\n'))
    .replace(/<[^>]+>/g, ''));
  return text.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
}

function dateLine(ins) {
  if (ins.date_text) return ins.date_text;
  if (ins.date_gregorian) return `${ins.date_gregorian} CE`;
  if (ins.date_not_before && ins.date_not_after) return `${ins.date_not_before}–${ins.date_not_after} CE`;
  return '';
}

function block(heading, body) {
  const text = String(body ?? '').trim();
  return text ? `## ${heading}\n\n${text}\n` : '';
}

export function inscriptionMarkdown(ins, { site }) {
  const url = ins.permalink || `${site}/inscriptions/${ins.xml_id}`;
  const title = titleOf(ins);
  const edition = editionText(ins.edition_html) || String(ins.edition_interpretive || '').trim();
  const signs = SIGNS.filter(([sign]) => edition.includes(sign)).map(([, meaning]) => `- ${meaning}`);
  const place = [
    ins.location_display ? `- Place: ${ins.location_display}` : '',
    ins.object_type_detail?.name_en ? `- Object: ${ins.object_type_detail.name_en}` : '',
    dateLine(ins) ? `- Date: ${dateLine(ins)}` : '',
    ins.source_detail?.name ? `- Source: ${ins.source_detail.name}` : '',
  ].filter(Boolean).join('\n');
  const licence = ins.licence || DEFAULT_LICENCE;
  const citation = ins.citation || `${SITE_NAME}, ${ins.xml_id}. ${url}`;
  const head = `# ${ins.xml_id}${title ? `: ${title}` : ''}\n`
    + (ins.title_hy && ins.title_en ? `\n${titleOf(ins, 'hy')}\n` : '')
    + `\n${(BASIS[ins.edition_basis] || BASIS.none)[0]}. Permanent address: ${url}\n`;
  return [
    head,
    block('Edition', edition ? `\`\`\`\n${edition}\n\`\`\`` + (signs.length ? `\n\nEditorial signs:\n${signs.join('\n')}` : '') : ''),
    block('Diplomatic transcription', ins.edition_diplomatic),
    block('English translation', ins.translation_en),
    block('Armenian translation', ins.translation_hy),
    block('Commentary', [ins.commentary_en, ins.commentary_hy].filter(Boolean).join('\n\n')),
    block('Place and date', place),
    block('Bibliography', (ins.bibliography_citations || []).map((c) => `- ${bibliographyText(c)}`).join('\n')),
    block('Cite this record', `${citation}\n\nAdd the date you consulted the record. Texts and data: ${licence.name} (${licence.url}); images are not covered.`),
  ].filter(Boolean).join('\n');
}

export function llmsFullTxt(records, { site }) {
  const top = `# ${SITE_NAME} — full text\n\n`
    + `Every record of the corpus as plain text, ${records.length} records. Texts and data are licensed `
    + `${DEFAULT_LICENCE.name} (${DEFAULT_LICENCE.url}); cite each record by its permanent address. `
    + `Index: ${site}/llms.txt\n`;
  return [top, ...records.map((ins) => inscriptionMarkdown(ins, { site }))].join('\n---\n');
}
