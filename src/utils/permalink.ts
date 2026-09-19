/**
 * Permanent addresses. A record lives at /inscriptions/<identifier> (ART0042, DHV5_0042) for
 * ever; database ids are not stable and never appear in links. Old numeric links still resolve
 * (the API accepts them) and are replaced by the identifier on load.
 */

export const SITE_URL = 'https://armenianepigraphy.com';

export function inscriptionPath(xmlId: string): string {
  return `/inscriptions/${encodeURIComponent(xmlId)}`;
}

export function inscriptionUrl(xmlId: string): string {
  return `${SITE_URL}${inscriptionPath(xmlId)}`;
}

/** The map with this record selected (the map keeps the selection in its address). */
export function mapPath(xmlId: string): string {
  return `/map?inscription=${encodeURIComponent(xmlId)}`;
}

/** Numeric route parameters are pre-identifier database ids. */
export function isLegacyNumericId(param: string | null | undefined): boolean {
  return !!param && /^\d+$/.test(param);
}
