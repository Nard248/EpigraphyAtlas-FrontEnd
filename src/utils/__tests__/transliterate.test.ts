import { describe, expect, it } from 'vitest';
import { hasArmenian, transliterate } from '../transliterate';

describe('Hübschmann-Meillet transliteration', () => {
  it('reads the letters of classical orthography', () => {
    expect(transliterate('Վարդան')).toBe('Vardan');
    expect(transliterate('Թիւ')).toBe('Tʿiw');
    expect(transliterate('Գանձասար')).toBe('Gandzasar'.replace('dz', 'j'));   // ձ = j
    expect(transliterate('Յոհանէս')).toBe('Yohanēs');
    expect(transliterate('ղազար')).toBe('łazar');
    expect(transliterate('ջուր')).toBe('ǰur');
  });

  it('keeps ու and և together', () => {
    expect(transliterate('ուխտ')).toBe('uxt');
    expect(transliterate('Ուխտ')).toBe('Uxt');
    expect(transliterate('և')).toBe('ew');
    expect(transliterate('եւ')).toBe('ew');
    expect(transliterate('ԵՒ')).toBe('EW');                 // a text carved in capitals
    expect(transliterate('Եւ')).toBe('Ew');
    expect(transliterate('ԵԶՆԵՒԱՅԼՆ')).toBe('EZNEWAYLN');
    expect(transliterate('ՈՒԽՏ')).toBe('UXT');
  });

  it('leaves editorial signs, numerals and Latin text alone', () => {
    expect(transliterate('⸢Վար⸣դան')).toBe('⸢Var⸣dan');
    expect(transliterate('Ք⎣րիստոս⎦')).toBe('Kʿ⎣ristos⎦');
    expect(transliterate('ՉԻ-720')).toBe('ČʿI-720');
    expect(transliterate('Gandzasar 1271')).toBe('Gandzasar 1271');
  });

  it('renders Armenian punctuation as its Latin sense', () => {
    expect(transliterate('Յոհանէս՝ որդի։')).toBe('Yohanēs, ordi.');
  });

  it('handles empty input and detects Armenian', () => {
    expect(transliterate('')).toBe('');
    expect(transliterate(null)).toBe('');
    expect(hasArmenian('Վարդան')).toBe(true);
    expect(hasArmenian('Vardan')).toBe(false);
  });
});
