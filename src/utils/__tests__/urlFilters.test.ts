import { describe, expect, it } from 'vitest';
import { filtersFromParams, paramsFromFilters } from '../../hooks/useUrlFilters';

describe('filters in the address', () => {
  it('reads every facet', () => {
    const params = new URLSearchParams(
      'q=Վարդան&source=SRC_ARMEPIDOC&settlement=PLC_VANK&monument=MON_GANDZASAR&object=OBJ_KHACHKAR'
      + '&kind=INSTYPE_DONATION&condition=COND_FAIR&monument_type=monastery&basis=print&from=1200&to=1300&text=yes'
    );
    expect(filtersFromParams(params)).toEqual({
      search: 'Վարդան',
      source__xml_id: 'SRC_ARMEPIDOC',
      settlement: 'PLC_VANK',
      monument__xml_id: 'MON_GANDZASAR',
      object_type__xml_id: 'OBJ_KHACHKAR',
      inscription_type__xml_id: 'INSTYPE_DONATION',
      condition__xml_id: 'COND_FAIR',
      monument_type: 'monastery',
      edition_basis: 'print',
      year_from: 1200,
      year_to: 1300,
      has_edition: true,
    });
  });

  it('ignores empty and unparseable values', () => {
    expect(filtersFromParams(new URLSearchParams('q=&from=&to=abc&text=maybe'))).toEqual({});
  });

  it('writes filters back and keeps the selected record', () => {
    const kept = new URLSearchParams('inscription=ART0001&q=old&page=3');
    const params = paramsFromFilters({ search: 'Վարդան', year_from: 1200, has_image: false }, kept);
    expect(params.get('inscription')).toBe('ART0001');     // the selection survives a filter change
    expect(params.get('q')).toBe('Վարդան');
    expect(params.get('from')).toBe('1200');
    expect(params.get('image')).toBe('no');
    expect(params.get('page')).toBeNull();                 // a new result set starts at page 1
  });

  it('round-trips', () => {
    const filters = { search: 'kolatak', settlement: 'PLC_KOLATAK', year_to: 1300, has_edition: false };
    expect(filtersFromParams(paramsFromFilters(filters))).toEqual(filters);
  });
});
