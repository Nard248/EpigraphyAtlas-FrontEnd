import type { ApiSource } from '../api';

/**
 * Marker colours per data source.
 *
 * The backend owns the assignment (`Source.color`), so a source keeps its colour
 * for life and a newly added source gets the next slot without a frontend
 * release. The palette below is only the fallback for a source that has no colour
 * yet; it is the same ordered, validated set the backend assigns from (checked as
 * a set for colour-vision-deficiency and normal-vision separation on the map's
 * land tone; greens are absent because the basemap of the region is forest green).
 */
export const SOURCE_PALETTE = ['#2a78d6', '#d95926', '#4a3aa7', '#e87ba4', '#eda100'] as const;

/** Inscriptions without a source (should not happen) — a neutral that is not a series colour. */
export const NEUTRAL_MARKER = '#6b7280';

export interface SourceStyle {
  xmlId: string;
  name: string;
  color: string;
  total: number;
}

const HEX = /^#[0-9a-f]{6}$/i;

export function buildSourceStyles(sources: ApiSource[] | undefined | null): SourceStyle[] {
  const list = [...(sources ?? [])].sort((a, b) => a.id - b.id);
  const taken = new Set(list.map((s) => (HEX.test(s.color ?? '') ? s.color.toLowerCase() : '')));
  const free = SOURCE_PALETTE.filter((c) => !taken.has(c));
  return list.map((s) => ({
    xmlId: s.xml_id,
    name: s.name,
    color: HEX.test(s.color ?? '') ? s.color : free.shift() ?? NEUTRAL_MARKER,
    total: s.inscription_count,
  }));
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/**
 * A record's marker colour. `ownColor` — the source colour carried on the record itself
 * (`source_color` from the list API) — is preferred when present, so a marker is never grey
 * while `styles` (built from a separately-timed sources request) is still empty; `styles` is the
 * fallback for callers that do not have it (and is how the aggregate legend gets its colours).
 */
export function colorOf(styles: SourceStyle[], xmlId: string | null | undefined, ownColor?: string | null): string {
  if (ownColor && HEX_COLOR.test(ownColor)) return ownColor;
  return styles.find((s) => s.xmlId === xmlId)?.color ?? NEUTRAL_MARKER;
}

/** One arc of a cluster donut, as a stroke-dasharray on a circle of circumference `c`. */
export interface DonutArc {
  color: string;
  dash: number;
  offset: number;
}

/**
 * Split a ring of circumference `c` into arcs proportional to `counts`
 * (colour → markers of that colour in the cluster). Order follows `order` so a
 * colour always sits in the same place around every donut; a `gap` of surface
 * shows between arcs when there is more than one.
 */
export function donutArcs(counts: Map<string, number>, order: string[], c: number, gap = 2): DonutArc[] {
  const entries = order.filter((col) => (counts.get(col) ?? 0) > 0).map((col) => [col, counts.get(col)!] as const);
  for (const [col, n] of counts) if (!order.includes(col) && n > 0) entries.push([col, n]);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (!total) return [];
  if (entries.length === 1) return [{ color: entries[0][0], dash: c, offset: 0 }];
  const usable = c - gap * entries.length;
  let cursor = 0;
  return entries.map(([color, n]) => {
    // never let a minority vanish: every present source gets a visible sliver
    const dash = Math.max(3, (n / total) * usable);
    const arc = { color, dash, offset: cursor };
    cursor += dash + gap;
    return arc;
  });
}
