import type { ApiInscriptionDetail } from '../api';

/**
 * A static record page (scripts/prerender.mjs) embeds the record it shows. The app starts
 * from it instead of fetching it again, so the page goes straight from the static text to
 * the full view with no spinner, then refreshes in the background.
 */
interface Embedded {
  builtAt: number;
  inscription: ApiInscriptionDetail;
}

let embedded: Embedded | null | undefined;

function read(): Embedded | null {
  if (embedded !== undefined) return embedded;
  embedded = null;
  try {
    const el = typeof document !== 'undefined' ? document.getElementById('prerender-data') : null;
    if (el?.textContent) embedded = JSON.parse(el.textContent) as Embedded;
  } catch {
    embedded = null;
  }
  return embedded;
}

/** The embedded record when `id` names it (by identifier, any case, or database id). */
export function prerenderedInscription(id: number | string | null): ApiInscriptionDetail | undefined {
  const data = read();
  if (!data || id === null) return undefined;
  const ins = data.inscription;
  const key = String(id);
  return key.toLowerCase() === ins.xml_id.toLowerCase() || key === String(ins.id) ? ins : undefined;
}

/** When the embedded record was fetched, so it is refreshed like any other stale data. */
export function prerenderedAt(): number | undefined {
  return read()?.builtAt;
}

/** Tests only. */
export function resetPrerendered() {
  embedded = undefined;
}
