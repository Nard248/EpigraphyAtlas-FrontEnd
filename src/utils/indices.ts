/**
 * The indices of the atlas (places, types, chronology, names), built from the search API's
 * records and facet counts. Pure functions, so what an index shows can be tested.
 */

import type { ApiSearchFacetValue, ApiSearchHit } from '../api';

export function ordinal(n: number): string {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

export interface CenturyBar {
  century: number;
  label: string;          // "13th century"
  span: string;           // "1201–1300"
  count: number;
}

/** Inscriptions per century, every century from the earliest to the latest, empty ones included:
 * a gap in the record is part of the record, and leaving it out would bend the time axis. */
export function centurySeries(values: ApiSearchFacetValue[] | undefined): CenturyBar[] {
  const counts = new Map((values ?? []).map((v) => [Number(v.value), v.count]));
  const centuries = [...counts.keys()].filter(Number.isFinite);
  if (!centuries.length) return [];
  const bars: CenturyBar[] = [];
  for (let c = Math.min(...centuries); c <= Math.max(...centuries); c += 1) {
    bars.push({ century: c, label: `${ordinal(c)} century`, span: `${(c - 1) * 100 + 1}–${c * 100}`, count: counts.get(c) ?? 0 });
  }
  return bars;
}

/** Clean axis ticks from 0 to at least `max` (0 / 50 / 100 / 150). */
export function niceTicks(max: number, target = 4): number[] {
  if (max <= 0) return [0];
  const raw = max / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= raw) ?? 10 * magnitude;
  const ticks = [];
  for (let t = 0; t < max + step; t += step) ticks.push(Math.round(t * 100) / 100);
  return ticks;
}

/** A letter-insensitive, accent-insensitive "contains" for narrowing a list as one types. */
export function fold(text: string | null | undefined): string {
  return (text ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/[ʿʻ']/g, '').toLowerCase();
}

export function matches(query: string, ...texts: (string | null | undefined | string[])[]): boolean {
  const q = fold(query).trim();
  if (!q) return true;
  return texts.flat().some((t) => fold(t as string).includes(q));
}

export interface PlaceEntry {
  place: ApiSearchHit;
  count: number;
  monuments: { monument: ApiSearchHit; count: number }[];
}

export interface RegionGroup {
  region: string;
  places: PlaceEntry[];
  count: number;
}

const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title);

/**
 * Settlements grouped by region, each with its monuments and the number of inscriptions at it.
 * A settlement enters the index when an inscription is recorded there (on a monument or at the
 * settlement itself).
 */
export function groupPlaces(
  places: ApiSearchHit[],
  monuments: ApiSearchHit[],
  placeCounts: Record<string, number>,
  monumentCounts: Record<string, number>,
): RegionGroup[] {
  const monumentsByPlace = new Map<string, ApiSearchHit[]>();
  for (const m of monuments) {
    const place = String(m.meta.place ?? '');
    if (!place) continue;
    monumentsByPlace.set(place, [...(monumentsByPlace.get(place) ?? []), m]);
  }
  const regions = new Map<string, PlaceEntry[]>();
  for (const place of places) {
    const count = placeCounts[place.id] ?? 0;
    if (!count) continue;
    const region = String(place.meta.region || 'Region not recorded');
    const entry: PlaceEntry = {
      place,
      count,
      monuments: (monumentsByPlace.get(place.id) ?? [])
        .map((monument) => ({ monument, count: monumentCounts[monument.id] ?? 0 }))
        .filter((m) => m.count > 0)
        .sort((a, b) => byTitle(a.monument, b.monument)),
    };
    regions.set(region, [...(regions.get(region) ?? []), entry]);
  }
  return [...regions.entries()]
    .map(([region, entries]) => ({
      region,
      places: entries.sort((a, b) => byTitle(a.place, b.place)),
      count: entries.reduce((sum, e) => sum + e.count, 0),
    }))
    .sort((a, b) => a.region.localeCompare(b.region));
}

/** facet values → { id: count } */
export function countsOf(values: ApiSearchFacetValue[] | undefined): Record<string, number> {
  return Object.fromEntries((values ?? []).map((v) => [v.value, v.count]));
}

/** The vocabularies of the types index, in the order it shows them. */
export const VOCABULARIES: { key: string; label: string; note: string }[] = [
  { key: 'object_type', label: 'Object types', note: 'What the inscription is carved or painted on.' },
  { key: 'inscription_type', label: 'Inscription types', note: 'What the text does: builds, donates, commemorates …' },
  { key: 'script', label: 'Scripts', note: 'The letter forms of the inscription.' },
  { key: 'material', label: 'Materials', note: 'The stone or other material of the object.' },
  { key: 'technique', label: 'Techniques', note: 'How the letters were made.' },
  { key: 'condition', label: 'Condition', note: 'The state of the inscription when recorded.' },
  { key: 'source', label: 'Sources', note: 'The dataset a record comes from.' },
];
