/**
 * The search page's address and the search API's parameters.
 *
 * The page keeps everything it shows in the address (like the inscription list), so a search can
 * be linked, bookmarked and cited. Most names are the API's own; the year range uses the short
 * from/to the list pages use.
 */

import type { ApiSearchHit, ApiSearchKind } from '../api';
import { inscriptionPath, mapPath } from './permalink';

/** Facets the page can filter by, in the order the sidebar shows them. */
export const SEARCH_FACETS: { name: string; label: string }[] = [
  { name: 'source', label: 'Source' },
  { name: 'object_type', label: 'Object type' },
  { name: 'inscription_type', label: 'Inscription type' },
  { name: 'place', label: 'Settlement' },
  { name: 'monument', label: 'Monument' },
  { name: 'monument_type', label: 'Monument type' },
  { name: 'century', label: 'Century' },
  { name: 'person', label: 'Person named in the text' },
  { name: 'place_named', label: 'Place named in the text' },
  { name: 'script', label: 'Script' },
  { name: 'evidence', label: 'Images' },
  { name: 'has_edition', label: 'Has a transcription' },
  { name: 'edition_basis', label: 'Reading rests on' },
  { name: 'material', label: 'Material' },
  { name: 'technique', label: 'Technique' },
  { name: 'condition', label: 'Condition' },
  { name: 'bibliography', label: 'Cited in' },
  { name: 'vocabulary', label: 'Vocabulary' },
];

export const SEARCH_KINDS: { value: ApiSearchKind; label: string; plural: string }[] = [
  { value: 'inscription', label: 'Inscription', plural: 'Inscriptions' },
  { value: 'monument', label: 'Monument', plural: 'Monuments' },
  { value: 'submonument', label: 'Part of a monument', plural: 'Parts of monuments' },
  { value: 'place', label: 'Settlement', plural: 'Settlements' },
  { value: 'term', label: 'Term', plural: 'Terms' },
  { value: 'bibliography', label: 'Publication', plural: 'Bibliography' },
];

/** Where a search can be limited to (the API's `in`). */
export const SEARCH_SCOPES: { value: string; label: string; hint: string }[] = [
  { value: '', label: 'Everything', hint: 'Names, texts, translations and context' },
  { value: 'names', label: 'Names & titles', hint: 'Identifiers, titles, names and former names' },
  { value: 'text', label: 'Inscription text', hint: 'The text as carved: edition, diplomatic and interpretive texts, lemmata' },
  { value: 'translation', label: 'Translations', hint: 'Translations and commentary' },
  { value: 'context', label: 'Context', hint: 'Location, classification, date, bibliography' },
];

const PASSED = ['q', 'kind', 'in', 'sort', 'page', ...SEARCH_FACETS.map((f) => f.name)];
const RENAMED: Record<string, string> = { from: 'year_from', to: 'year_to' };

export const RESULTS_PER_PAGE = 20;

/** The API parameters for what the page's address asks for. */
export function apiParamsFromUrl(params: URLSearchParams): URLSearchParams {
  const out = new URLSearchParams();
  for (const [key, value] of params.entries()) {
    if (!value) continue;
    if (PASSED.includes(key)) out.set(key, value);
    else if (RENAMED[key] && /^-?\d+$/.test(value)) out.set(RENAMED[key], value);
  }
  out.set('facets', 'true');
  out.set('page_size', String(RESULTS_PER_PAGE));
  return out;
}

/** The values selected for a facet (comma-separated in the address: alternatives). */
export function selectedValues(params: URLSearchParams, facet: string): string[] {
  return (params.get(facet) || '').split(',').filter(Boolean);
}

/** The address with one facet value switched on or off; any change returns to the first page. */
export function toggleFacet(params: URLSearchParams, facet: string, value: string): URLSearchParams {
  const next = new URLSearchParams(params);
  const values = selectedValues(params, facet);
  const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
  if (updated.length) next.set(facet, updated.join(','));
  else next.delete(facet);
  next.delete('page');
  return next;
}

/** Set (or clear) one parameter, returning to the first page. */
export function withParam(params: URLSearchParams, key: string, value: string | null): URLSearchParams {
  const next = new URLSearchParams(params);
  if (value) next.set(key, value);
  else next.delete(key);
  if (key !== 'page') next.delete('page');
  return next;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'" };

function decodeEntities(text: string): string {
  return text.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (_m, name: string) => ENTITIES[name]);
}

/**
 * A snippet as plain text parts, the matched ones flagged. The server sends HTML in which only
 * <mark> is markup and everything else is escaped; reading it into parts (never inserting it as
 * HTML) means nothing in a record's text can ever be rendered as markup on this page.
 */
export function snippetParts(html: string): { text: string; marked: boolean }[] {
  const parts: { text: string; marked: boolean }[] = [];
  let marked = false;
  for (const piece of html.split(/(<\/?mark>)/)) {
    if (piece === '<mark>') marked = true;
    else if (piece === '</mark>') marked = false;
    else if (piece) parts.push({ text: decodeEntities(piece), marked });
  }
  return parts;
}

/** Where a result leads on this site. */
export function hitPath(hit: Pick<ApiSearchHit, 'kind' | 'id' | 'url'>): string {
  if (hit.kind === 'inscription') return inscriptionPath(hit.id);
  if (!hit.url) return '/search';
  try {
    const url = new URL(hit.url);
    return `${url.pathname}${url.search}`;
  } catch {
    return hit.url;
  }
}

/** The map, centred on a result (an inscription is also selected there). */
export function hitMapPath(hit: Pick<ApiSearchHit, 'kind' | 'id' | 'location'>): string | null {
  if (!hit.location) return null;
  if (hit.kind === 'inscription') return mapPath(hit.id);
  return `/map?lat=${hit.location.lat.toFixed(5)}&lng=${hit.location.lon.toFixed(5)}`;
}

export function kindLabel(kind: string): string {
  return SEARCH_KINDS.find((k) => k.value === kind)?.label ?? kind;
}
