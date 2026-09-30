import { describe, expect, it } from 'vitest';
import type { ApiSearchHit } from '../../api';
import { centurySeries, countsOf, groupPlaces, matches, niceTicks, ordinal } from '../indices';

const hit = (kind: ApiSearchHit['kind'], id: string, title: string, meta: Record<string, string> = {}): ApiSearchHit => ({
  kind, id, title, title_hy: '', subtitle: '', url: null, api_url: null, score: null, match: null,
  matched_fields: [], snippets: [], date: null, location: null, thumbnail: null, meta,
});

describe('chronology', () => {
  it('names centuries', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal)).toEqual(
      ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd']);
  });

  it('keeps the empty centuries between the earliest and the latest', () => {
    const bars = centurySeries([
      { value: '13', label: '', count: 130 }, { value: '10', label: '', count: 6 }, { value: '12', label: '', count: 40 },
    ]);
    expect(bars.map((b) => [b.century, b.count])).toEqual([[10, 6], [11, 0], [12, 40], [13, 130]]);
    expect(bars[3]).toMatchObject({ label: '13th century', span: '1201–1300' });
    expect(centurySeries(undefined)).toEqual([]);
  });

  it('puts clean ticks on the axis', () => {
    expect(niceTicks(130)).toEqual([0, 50, 100, 150]);
    expect(niceTicks(7)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(0)).toEqual([0]);
  });
});

describe('places', () => {
  it('groups settlements with inscriptions by region, with their monuments', () => {
    const places = [
      hit('place', 'PLC_VANK', 'Vank', { region: 'Martakert' }),
      hit('place', 'PLC_TOGH', 'Togh', { region: 'Hadrut' }),
      hit('place', 'PLC_EMPTY', 'Nowhere', { region: 'Hadrut' }),
      hit('place', 'PLC_ARAJADZOR', 'Arajadzor', { region: 'Martakert' }),
    ];
    const monuments = [
      hit('monument', 'MON_GANDZASAR', 'Gandzasar', { place: 'PLC_VANK' }),
      hit('monument', 'MON_BARE', 'Bare', { place: 'PLC_VANK' }),
    ];
    const groups = groupPlaces(places, monuments,
      { PLC_VANK: 12, PLC_TOGH: 3, PLC_ARAJADZOR: 1 }, { MON_GANDZASAR: 9 });
    expect(groups.map((g) => [g.region, g.count, g.places.map((p) => p.place.id)])).toEqual([
      ['Hadrut', 3, ['PLC_TOGH']],
      ['Martakert', 13, ['PLC_ARAJADZOR', 'PLC_VANK']],
    ]);
    expect(groups[1].places[1].monuments.map((m) => [m.monument.id, m.count])).toEqual([['MON_GANDZASAR', 9]]);
  });

  it('turns facet values into counts', () => {
    expect(countsOf([{ value: 'A', label: 'a', count: 2 }])).toEqual({ A: 2 });
  });
});

describe('narrowing a list', () => {
  it('ignores case, accents and the aspiration mark', () => {
    expect(matches('dadivank', 'Dadivankʿ')).toBe(true);
    expect(matches('ELISE', 'Ełišē')).toBe(false);          // ł is a letter of its own
    expect(matches('ghishe', ['x', 'Yeghishe'])).toBe(true);
    expect(matches('', 'anything')).toBe(true);
    expect(matches('Գանձ', 'Գանձասար')).toBe(true);
  });
});
