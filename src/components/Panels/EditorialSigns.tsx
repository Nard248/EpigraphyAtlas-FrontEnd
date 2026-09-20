import './EditorialSigns.css';

/**
 * The key to the signs an edition is read by. It lists exactly what the TEI renderer produces,
 * so a reader never has to guess what a bracket means — and it is open markup, not an image,
 * so it is searchable and survives copying.
 */
const SIGNS: { sign: React.ReactNode; meaning: string }[] = [
  { sign: <span className="sign-mark">⸢ ⸣</span>, meaning: 'Letters supplied by the editor: lost or damaged on the stone.' },
  { sign: <span className="sign-mark">⸤ ⸥</span>, meaning: 'An abbreviation written out by the editor.' },
  { sign: <span className="sign-mark epidoc-unclear">ԱԲԳ</span>, meaning: 'Letters read with doubt (dotted beneath).' },
  { sign: <span className="sign-mark">[---]</span>, meaning: 'A gap: text lost, with its extent where it is known.' },
  { sign: <span className="sign-mark">{'{ }'}</span>, meaning: 'Letters the carver wrote in error.' },
  { sign: <span className="sign-mark">⟦ ⟧</span>, meaning: 'Text erased on the stone.' },
  { sign: <span className="sign-mark sign-number">1</span>, meaning: 'Line of the inscription, numbered as it is carved.' },
  { sign: <span className="sign-mark">||</span>, meaning: 'A new column.' },
  { sign: <span className="sign-mark sign-vacat" />, meaning: 'Uncut space left on the stone (vacat).' },
];

export function EditorialSigns() {
  return (
    <details className="editorial-signs">
      <summary>Editorial signs</summary>
      <dl className="editorial-signs-list">
        {SIGNS.map(({ sign, meaning }, i) => (
          <div className="editorial-sign" key={i}>
            <dt>{sign}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="editorial-signs-note">
        Conventions of the Divan hay vimagrutyan volumes, encoded in TEI/EpiDoc. The XML behind
        every reading can be downloaded from the record.
      </p>
    </details>
  );
}

export default EditorialSigns;
