import { describe, it, expect } from 'vitest';
import { buildMonumentOptions } from '../monumentOptions';
import type { ApiPlaceHierarchyCountry } from '../../api';

function hierarchyFixture(): ApiPlaceHierarchyCountry[] {
  return [
    {
      id: 1,
      xml_id: 'CTR_ARM',
      name_en: 'Armenia',
      name_hy: 'Հայաստան',
      type: 'country',
      regions: [
        {
          id: 10,
          xml_id: 'REG_ARTSAKH',
          name_en: 'Artsakh',
          name_hy: 'Արցախ',
          type: 'region',
          places: [
            {
              id: 100,
              xml_id: 'PLC_VANK',
              name_en: 'Vank',
              name_hy: 'Վանք',
              type: 'place',
              place_type: 'village',
              monuments: [
                {
                  id: 1000,
                  xml_id: 'MON_GANDZASAR',
                  name_en: 'Gandzasar',
                  name_hy: 'Գանձասար',
                  monument_type: 'monastery',
                  inscription_count: 5,
                },
                {
                  id: 1001,
                  xml_id: 'MON_EMPTY',
                  name_en: 'No Inscriptions Here',
                  name_hy: '',
                  monument_type: 'church',
                  inscription_count: 0,
                },
              ],
            },
            {
              id: 101,
              xml_id: 'PLC_OTHER',
              name_en: '',
              name_hy: 'Այլ',
              type: 'place',
              place_type: 'village',
              monuments: [
                {
                  id: 1002,
                  xml_id: 'MON_DADIVANK',
                  name_en: 'Dadivank',
                  name_hy: 'Դադիվանք',
                  monument_type: 'monastery',
                  inscription_count: 2,
                },
                {
                  id: 1003,
                  xml_id: 'MON_HY_ONLY',
                  name_en: '',
                  name_hy: 'Անանուն',
                  monument_type: 'khachkar',
                  inscription_count: 1,
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

describe('buildMonumentOptions', () => {
  it('includes monuments that have inscriptions (Gandzasar must be present)', () => {
    const options = buildMonumentOptions(hierarchyFixture());
    const ids = options.map((o) => o.xmlId);
    expect(ids).toContain('MON_GANDZASAR');
    expect(ids).toContain('MON_DADIVANK');
  });

  it('excludes monuments without inscriptions', () => {
    const options = buildMonumentOptions(hierarchyFixture());
    expect(options.map((o) => o.xmlId)).not.toContain('MON_EMPTY');
  });

  it('sorts alphabetically by name', () => {
    const options = buildMonumentOptions(hierarchyFixture());
    const names = options.map((o) => o.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it('falls back to the Armenian name when English is missing', () => {
    const options = buildMonumentOptions(hierarchyFixture());
    const hyOnly = options.find((o) => o.xmlId === 'MON_HY_ONLY');
    expect(hyOnly?.name).toBe('Անանուն');
    expect(hyOnly?.placeName).toBe('Այլ');
  });

  it('keeps the place name for disambiguation', () => {
    const options = buildMonumentOptions(hierarchyFixture());
    const gandzasar = options.find((o) => o.xmlId === 'MON_GANDZASAR');
    expect(gandzasar?.placeName).toBe('Vank');
    expect(gandzasar?.inscriptionCount).toBe(5);
  });

  it('handles empty / missing hierarchy', () => {
    expect(buildMonumentOptions(undefined)).toEqual([]);
    expect(buildMonumentOptions(null)).toEqual([]);
    expect(buildMonumentOptions([])).toEqual([]);
  });
});
