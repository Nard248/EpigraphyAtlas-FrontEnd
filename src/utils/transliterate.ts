/**
 * Armenian → Latin in the Hübschmann-Meillet system, the one classical and medieval Armenian
 * studies use (ē, ł, č, ǰ, tʿ …). It is a reading aid produced from the Armenian text, not a
 * separate editorial act: the Armenian always stands beside it.
 *
 * Classical orthography, as the inscriptions are carved: ո is o, ու is u, և is ew, and the
 * editorial signs of an edition (⸢ ⸣ ⸤ ⸥ ⎣ ⎦ …) pass through untouched.
 */

export const TRANSLITERATION_SYSTEM = 'Hübschmann-Meillet';

// digraphs first — ու must not be read as ո + ւ
const DIGRAPHS: [string, string][] = [
  ['ու', 'u'],
  ['և', 'ew'],
  ['եւ', 'ew'],
];

const LETTERS: Record<string, string> = {
  ա: 'a', բ: 'b', գ: 'g', դ: 'd', ե: 'e', զ: 'z', է: 'ē', ը: 'ə', թ: 'tʿ', ժ: 'ž',
  ի: 'i', լ: 'l', խ: 'x', ծ: 'c', կ: 'k', հ: 'h', ձ: 'j', ղ: 'ł', ճ: 'č', մ: 'm',
  յ: 'y', ն: 'n', շ: 'š', ո: 'o', չ: 'čʿ', պ: 'p', ջ: 'ǰ', ռ: 'ṙ', ս: 's', վ: 'v',
  տ: 't', ր: 'r', ց: 'cʿ', ւ: 'w', փ: 'pʿ', ք: 'kʿ', օ: 'ō', ֆ: 'f',
};

// Armenian punctuation, given its nearest Latin sense so a transliterated line reads
const PUNCTUATION: Record<string, string> = {
  '։': '.', '՝': ',', '՛': '', '՜': '!', '՞': '?', '՟': '', '־': '-', '՚': '', 'ՙ': '',
};

const LIGATURES: Record<string, string> = {
  'ﬓ': 'մն', 'ﬔ': 'մե', 'ﬕ': 'մի', 'ﬖ': 'վն', 'ﬗ': 'մխ',
};

/** Capitalise a transliterated letter ("ē" → "Ē", "ǰ" → "J̌"). */
function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function transliterate(text: string | null | undefined): string {
  if (!text) return '';
  let src = String(text);
  for (const [lig, expansion] of Object.entries(LIGATURES)) src = src.split(lig).join(expansion);

  let out = '';
  for (let i = 0; i < src.length; i += 1) {
    const rest = src.slice(i);
    const digraph = DIGRAPHS.find(([arm]) => rest.toLowerCase().startsWith(arm));
    if (digraph) {
      const [arm, latin] = digraph;
      const source = rest.slice(0, arm.length);
      const allUpper = source === source.toUpperCase() && source !== source.toLowerCase();
      const firstUpper = source[0] !== source[0].toLowerCase();
      // ԵՒ inside a text carved in capitals is EW, not Ew
      out += allUpper ? latin.toUpperCase() : firstUpper ? capitalise(latin) : latin;
      i += arm.length - 1;
      continue;
    }
    const ch = src[i];
    const lower = ch.toLowerCase();
    if (LETTERS[lower]) {
      out += ch === lower ? LETTERS[lower] : capitalise(LETTERS[lower]);
    } else if (PUNCTUATION[ch] !== undefined) {
      out += PUNCTUATION[ch];
    } else {
      out += ch;                      // spaces, numerals, editorial signs, Latin text
    }
  }
  return out;
}

/** True when a text has Armenian letters worth transliterating. */
export function hasArmenian(text: string | null | undefined): boolean {
  return !!text && /[԰-֏ﬓ-ﬗ]/.test(text);
}
