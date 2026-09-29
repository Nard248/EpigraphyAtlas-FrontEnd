import { describe, expect, it } from 'vitest';
import {
  apiParamsFromUrl, hitMapPath, hitPath, selectedValues, snippetParts, toggleFacet, withParam,
} from '../search';
import { filtersFromParams } from '../../hooks/useUrlFilters';

describe('the search page address', () => {
  it('passes the search and its filters to the API, with the year range renamed', () => {
    const api = apiParamsFromUrl(new URLSearchParams('q=Վարդան&kind=inscription&in=text&place=PLC_VANK&from=1200&to=1300&page=2&junk=x'));
    expect(api.get('q')).toBe('Վարդան');
    expect(api.get('kind')).toBe('inscription');
    expect(api.get('in')).toBe('text');
    expect(api.get('place')).toBe('PLC_VANK');
    expect(api.get('year_from')).toBe('1200');
    expect(api.get('year_to')).toBe('1300');
    expect(api.get('page')).toBe('2');
    expect(api.get('facets')).toBe('true');
    expect(api.has('junk')).toBe(false);
  });

  it('ignores a year that is not a number', () => {
    expect(apiParamsFromUrl(new URLSearchParams('from=soon')).has('year_from')).toBe(false);
  });

  it('toggles facet values as alternatives and returns to the first page', () => {
    let params = new URLSearchParams('q=x&page=3');
    params = toggleFacet(params, 'source', 'SRC_A');
    params = toggleFacet(params, 'source', 'SRC_B');
    expect(selectedValues(params, 'source')).toEqual(['SRC_A', 'SRC_B']);
    expect(params.has('page')).toBe(false);
    params = toggleFacet(toggleFacet(params, 'source', 'SRC_A'), 'source', 'SRC_B');
    expect(params.has('source')).toBe(false);
    expect(params.get('q')).toBe('x');
  });

  it('sets and clears one parameter', () => {
    const params = withParam(new URLSearchParams('q=a&page=4'), 'q', 'b');
    expect(params.toString()).toBe('q=b');
    expect(withParam(params, 'q', null).toString()).toBe('');
    expect(withParam(params, 'page', '2').get('page')).toBe('2');
  });
});

describe('snippets', () => {
  it('reads the marked words out of the server HTML', () => {
    expect(snippetParts('… ես <mark>Վարդան,</mark> որդի …')).toEqual([
      { text: '… ես ', marked: false },
      { text: 'Վարդան,', marked: true },
      { text: ' որդի …', marked: false },
    ]);
  });

  it('never yields markup: escaped text stays text', () => {
    const parts = snippetParts('&lt;script&gt;alert(1)&lt;/script&gt; <mark>Խաչ&lt;կա&gt;լս</mark> Hasan&#x27;s');
    expect(parts.map((p) => p.text).join('')).toBe("<script>alert(1)</script> Խաչ<կա>լս Hasan's");
    expect(parts.find((p) => p.marked)?.text).toBe('Խաչ<կա>լս');
  });

  it('does not treat a mark with attributes as markup', () => {
    const parts = snippetParts('<mark onclick="x">a</mark>');
    expect(parts.some((p) => p.marked && p.text === 'a')).toBe(false);
  });
});

describe('where a result leads', () => {
  it('uses the permanent address of an inscription', () => {
    expect(hitPath({ kind: 'inscription', id: 'DHV5_0042', url: 'https://armenianepigraphy.com/inscriptions/DHV5_0042' }))
      .toBe('/inscriptions/DHV5_0042');
  });

  it('takes the site path of other records', () => {
    expect(hitPath({ kind: 'place', id: 'PLC_VANK', url: 'https://armenianepigraphy.com/inscriptions?settlement=PLC_VANK' }))
      .toBe('/inscriptions?settlement=PLC_VANK');
  });

  it('points the map at a result', () => {
    expect(hitMapPath({ kind: 'inscription', id: 'ART0001', location: { lat: 40, lon: 46.5 } })).toBe('/map?inscription=ART0001');
    expect(hitMapPath({ kind: 'monument', id: 'MON_X', location: { lat: 40.03171, lon: 46.54213 } }))
      .toBe('/map?lat=40.03171&lng=46.54213');
    expect(hitMapPath({ kind: 'bibliography', id: 'BIBL_1', location: null })).toBeNull();
  });

  it('the inscription list understands the addresses results link to', () => {
    expect(filtersFromParams(new URLSearchParams('material=MAT_TUFF&script=SCR_BOLORGIR&technique=TEC_CARVED&part=SUBMON_X&bibl=BIBL_001')))
      .toEqual({
        material__xml_id: 'MAT_TUFF',
        scripts__xml_id: 'SCR_BOLORGIR',
        technique__xml_id: 'TEC_CARVED',
        submonument__xml_id: 'SUBMON_X',
        bibliography: 'BIBL_001',
      });
  });
});
