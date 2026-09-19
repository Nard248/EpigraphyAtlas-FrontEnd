import { afterEach, describe, expect, it } from 'vitest';
import { inscriptionPath, inscriptionUrl, isLegacyNumericId, mapPath } from '../permalink';
import { citationWithAccessDate, longDate } from '../citation';
import { prerenderedAt, prerenderedInscription, resetPrerendered } from '../prerendered';

describe('permanent addresses', () => {
  it('uses the identifier, never the database id', () => {
    expect(inscriptionPath('ART0042')).toBe('/inscriptions/ART0042');
    expect(inscriptionUrl('DHV5_0042')).toBe('https://armenianepigraphy.com/inscriptions/DHV5_0042');
    expect(mapPath('ART0042')).toBe('/map?inscription=ART0042');
    expect(inscriptionPath('A B/C')).toBe('/inscriptions/A%20B%2FC');
  });

  it('recognises pre-identifier numeric addresses', () => {
    expect(isLegacyNumericId('31')).toBe(true);
    expect(isLegacyNumericId('ART0031')).toBe(false);
    expect(isLegacyNumericId('')).toBe(false);
    expect(isLegacyNumericId(null)).toBe(false);
  });
});

describe('citation', () => {
  it('adds the access date in the long form', () => {
    expect(longDate('2026-09-19T06:45:17Z')).toBe('19 September 2026');
    expect(longDate('not a date')).toBe('');
    expect(citationWithAccessDate('Atlas, ART0001. https://x ', new Date('2026-09-20T12:00:00Z')))
      .toBe('Atlas, ART0001. https://x (accessed 20 September 2026).');
  });
});

describe('record embedded in a static page', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetPrerendered();
  });

  it('serves the embedded record for its identifier (any case) or database id only', () => {
    document.body.innerHTML = '<script type="application/json" id="prerender-data">'
      + JSON.stringify({ builtAt: 123, inscription: { id: 31, xml_id: 'ART0001' } }) + '</script>';
    expect(prerenderedInscription('ART0001')?.id).toBe(31);
    expect(prerenderedInscription('art0001')?.id).toBe(31);
    expect(prerenderedInscription(31)?.xml_id).toBe('ART0001');
    expect(prerenderedInscription('ART0002')).toBeUndefined();
    expect(prerenderedInscription(null)).toBeUndefined();
    expect(prerenderedAt()).toBe(123);
  });

  it('is absent on pages without one and survives bad JSON', () => {
    expect(prerenderedInscription('ART0001')).toBeUndefined();
    resetPrerendered();
    document.body.innerHTML = '<script type="application/json" id="prerender-data">{oops</script>';
    expect(prerenderedInscription('ART0001')).toBeUndefined();
  });
});
