/**
 * Pure builders for the XML fragments the editor dialogs insert.
 * Kept side-effect free (no DOM/selection) so the EpiDoc structure they emit
 * can be unit-tested directly.
 */

export function escXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function escAttr(s: string): string {
  return escXml(s).replace(/"/g, '&quot;');
}

export interface RoleNameInput {
  /** honorific | ecclesiasticalOffice | secularTitle | royalTitle | sanctity */
  type: string;
  /** person xml:id, with or without a leading '#'; blank for none */
  corresp?: string;
  /** abbreviated written form, e.g. "Տր"; blank if the word is not abbreviated */
  abbr?: string;
  /** editorial expansion of the abbreviation, e.g. "Տեր" */
  ex?: string;
  /** dictionary form of the word */
  lemma?: string;
  /** literal word text to use when there is no abbreviation */
  selectionText?: string;
}

/**
 * Build a role/title fragment.
 *
 * The named-entity element WRAPS the word token — `<roleName><w>…</w></roleName>`
 * — not the other way around (issue 7). Honorific status is expressed by
 * `@ana="urn:armepic:abbrtype:honorific"` on `<expan>` (and `@type="honorific"`
 * on `<roleName>`); it is never wrapped in `<emph rend="bold">` (issue 5b).
 */
export function buildRoleNameXml(o: RoleNameInput): string {
  const isHonorific = o.type.trim() === 'honorific';
  const anaUrn = `urn:armepic:abbrtype:${isHonorific ? 'honorific' : 'graphic'}`;

  const typeAttr = o.type.trim() ? ` type="${escAttr(o.type.trim())}"` : '';
  const correspRaw = (o.corresp || '').trim();
  const correspAttr = correspRaw
    ? ` corresp="${escAttr(correspRaw.startsWith('#') ? correspRaw : '#' + correspRaw)}"`
    : '';
  const lemmaAttr = (o.lemma || '').trim() ? ` lemma="${escAttr(o.lemma!.trim())}"` : '';

  let inner: string;
  if ((o.abbr || '').trim()) {
    inner =
      `<expan ana="${escAttr(anaUrn)}">` +
      `<abbr>${escXml(o.abbr!.trim())}</abbr><ex>${escXml((o.ex || '').trim())}</ex>` +
      `</expan>`;
  } else {
    inner = escXml(o.selectionText || '…');
  }

  return `<roleName${typeAttr}${correspAttr}><w${lemmaAttr} pos="n">${inner}</w></roleName>`;
}
