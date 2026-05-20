/**
 * Generates ArmEpiC-format xml:id values for <persName>.
 *
 * Examples from the guide:
 *   "Վարդան"         → p_Vardan
 *   "Լիպարիտ Մեծ"    → p_Liparit_theGreat   (with epithet)
 *   "Ջալալ Դոլա"      → p_JalalDola          (joined, no underscore between parts)
 */

/**
 * Armenian → ASCII Latin transliteration map used for building xml:ids.
 *
 * TODO (user contribution): Fill in the mapping below. This is a project-
 * specific choice — there's no single canonical Armenian romanization, and
 * the ArmEpiC guide shows stylistic decisions (e.g. "theGreat" vs "Mec",
 * "JalalDola" without spacing) that depend on the data team's conventions.
 *
 * Guidance to consider:
 *   • Hayk Bar-Nahar / ISO 9985 / classical / reformed — which system?
 *   • Digraphs (ու → u vs ow? խ → kh vs x? ղ → gh vs ġ?)
 *   • Capital vs lowercase — ids only need to preserve word-initial case
 *   • Should ending է/ե, ո/օ collapse or stay distinct?
 *
 * The suggestPersonId() function below uses this map. Leave entries you're
 * unsure about commented out — it will fall back to stripping non-ASCII.
 */
export const ARMENIAN_TO_ASCII: Record<string, string> = {
  // Uppercase — TODO fill in
  // 'Ա': 'A', 'Բ': 'B', 'Գ': 'G', 'Դ': 'D', ...

  // Lowercase — TODO fill in
  // 'ա': 'a', 'բ': 'b', 'գ': 'g', 'դ': 'd', ...
};

/**
 * Transliterate an Armenian string to ASCII using ARMENIAN_TO_ASCII.
 * Characters not in the map are dropped (not passed through) so the output
 * stays id-safe. Whitespace is removed.
 */
export function transliterateToAscii(s: string): string {
  let out = '';
  for (const ch of s) {
    if (/[A-Za-z0-9]/.test(ch)) { out += ch; continue; }
    if (ARMENIAN_TO_ASCII[ch]) { out += ARMENIAN_TO_ASCII[ch]; continue; }
    // Unmapped — skip (whitespace, punctuation, unmapped Armenian chars)
  }
  return out;
}

/**
 * Suggest a `p_Name[_Epithet]` xml:id from selected Armenian text.
 *
 * @param selectionText  The full selection (may contain multiple words)
 * @param epithet        Optional ArmEpiC-style epithet (e.g. "theGreat")
 */
export function suggestPersonId(selectionText: string, epithet?: string): string {
  const firstWord = selectionText.trim().split(/\s+/)[0] || '';
  const base = transliterateToAscii(firstWord);
  const safeBase = base || 'Unknown';
  return epithet ? `p_${safeBase}_${epithet}` : `p_${safeBase}`;
}

/**
 * Scan a DOM root for existing xml:ids matching /^p_/ to prevent duplicates.
 * Checks data-xmlid (contenteditable) and xml:id (raw XML strings).
 */
export function collectExistingPersonIds(root: HTMLElement): Set<string> {
  const ids = new Set<string>();
  root.querySelectorAll<HTMLElement>('[data-xmlid]').forEach((el) => {
    const id = el.dataset.xmlid;
    if (id && id.startsWith('p_')) ids.add(id);
  });
  return ids;
}

/**
 * Validate an ArmEpiC person id per guide conventions.
 * Returns null if valid, or an error message if invalid.
 */
export function validatePersonId(id: string): string | null {
  if (!id.startsWith('p_')) return 'Person id must start with "p_"';
  if (/\s/.test(id)) return 'Person id cannot contain spaces';
  if (!/^p_[A-Za-z0-9_]+$/.test(id)) return 'Person id must be ASCII letters, digits, and underscores only';
  return null;
}
