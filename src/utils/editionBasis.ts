/**
 * What a reading rests on. A reader should be able to tell, at a glance, a text checked
 * against the stone from one taken over from a publication — the backend records this per
 * record (Inscription.edition_basis) and the badge says it in words.
 */

export type EditionBasis = 'image' | 'print' | 'document' | 'none' | '' | undefined;

interface BasisDescription {
  label: string;
  note: string;
  tone: 'checked' | 'inherited' | 'absent';
}

const DESCRIPTIONS: Record<'image' | 'print' | 'document' | 'none', BasisDescription> = {
  image: {
    label: 'Checked against an image',
    note: 'An editor has read this text against a photograph of the stone published here.',
    tone: 'checked',
  },
  print: {
    label: 'Follows a printed edition',
    note: 'The text is taken from the publication cited below and checked against its printed page, not against the stone.',
    tone: 'inherited',
  },
  document: {
    label: "Follows a contributor's record",
    note: "The text comes from the documentation the contributor made of the monument, not from a published edition.",
    tone: 'inherited',
  },
  none: {
    label: 'No reading yet',
    note: 'This record carries description and metadata; its text has not been transcribed.',
    tone: 'absent',
  },
};

export function describeBasis(basis: EditionBasis): BasisDescription {
  return DESCRIPTIONS[(basis || 'none') as keyof typeof DESCRIPTIONS] ?? DESCRIPTIONS.none;
}
