import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useVocabulariesQuery } from '../hooks/queries';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { api } from '../api';
import type { ApiVocabularyTerm } from '../api';
import { SITE_URL } from '../utils/permalink';
import model from '../content/dataModel.json';
import './AboutDataPage.css';

/** {site} and {api} in the shared content stand for the addresses this build talks to. */
function fill(text: string, api: string): string {
  return text.split('{site}').join(SITE_URL).split('{api}').join(api);
}

function VocabularyTable({ terms }: { terms: ApiVocabularyTerm[] }) {
  const undefinedCount = terms.filter((t) => !t.description_en && !t.description_hy).length;
  return (
    <>
      <table className="data-table">
        <thead>
          <tr><th>Term</th><th>Identifier</th><th>Meaning</th><th className="num">Records</th></tr>
        </thead>
        <tbody>
          {terms.map((t) => (
            <tr key={t.xml_id}>
              <td>
                {t.name_en || t.name_hy}
                {t.name_en && t.name_hy && <span className="data-muted" lang="hy"> · {t.name_hy}</span>}
              </td>
              <td><code>{t.xml_id}</code></td>
              <td>{t.description_en || <span className="data-muted">Not yet defined</span>}</td>
              <td className="num">{t.records}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {undefinedCount > 0 && (
        <p className="data-muted">
          {undefinedCount} of {terms.length} terms have no definition yet. A term with no records belongs to the
          authority file, but no record uses it.
        </p>
      )}
    </>
  );
}

/**
 * The data model, documented: what identifiers mean, what each field of a record holds, what
 * each controlled term stands for, how the text is encoded, and how to get the data. The
 * vocabularies are read from the API, so they cannot drift from the data; the conventions come
 * from src/content/dataModel.json, which the static pages are built from too.
 */
export function AboutDataModelPage() {
  const getText = useLocalizedText();
  useDocumentHead({
    title: 'Data model',
    description: 'How the Artsakh Epigraphy Atlas is structured: identifiers, the fields of a record, the controlled vocabularies, the editorial signs and how to get the data.',
    canonicalPath: '/about/data-model',
  });
  const { data: vocab, isLoading } = useVocabulariesQuery();
  const apiBase = api.getBaseUrl();

  return (
    <div>
      <PageHeader
        title={getText({ en: 'Data model', hy: 'Տվյալների մոդել' })}
        subtitle={getText({ en: 'What the fields, identifiers and terms of the corpus mean', hy: 'Ինչ են նշանակում շտեմարանի դաշտերը, նույնացուցիչները և եզրույթները' })}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Գլխավոր' }), to: '/' },
          { label: getText({ en: 'About the data', hy: 'Տվյալների մասին' }), to: '/about/data' },
          { label: getText({ en: 'Data model', hy: 'Տվյալների մոդել' }) },
        ]}
      />

      <Container>
        <div className="about-data">
          <section><p>{model.intro}</p></section>

          <section>
            <h2>Identifiers</h2>
            <p>
              An identifier says what kind of thing it names. A record's identifier is also its address,
              <code> {SITE_URL}/inscriptions/&lt;identifier&gt;</code>, and appears in the TEI as an ArmEpiC URN.
              Identifiers are never renumbered or reused.
            </p>
            {isLoading && <p className="data-muted">Loading…</p>}
            {vocab && (
              <table className="data-table">
                <thead><tr><th>Prefix</th><th>Names</th><th>URN in the TEI</th></tr></thead>
                <tbody>
                  {vocab.identifiers.map((i) => (
                    <tr key={i.prefix}>
                      <td><code>{i.prefix}</code></td>
                      <td>{i.meaning}</td>
                      <td>{i.urn ? <code>{i.urn}&lt;id&gt;</code> : <span className="data-muted">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section>
            <h2>A record, field by field</h2>
            {model.fieldGroups.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <table className="data-table">
                  <tbody>
                    {group.fields.map(([field, label, meaning]) => (
                      <tr key={field}>
                        <td><strong>{label}</strong><br /><code>{field}</code></td>
                        <td>{fill(meaning, apiBase)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </section>

          <section>
            <h2>Controlled vocabularies</h2>
            <p>
              Every value of these fields comes from an authority file. The definitions are the project's; where
              a term has none yet, that is stated rather than filled in.
            </p>
            {isLoading && <p className="data-muted">Loading the vocabularies…</p>}
            {vocab && model.vocabularies.map(([key, title, prefix]) => (
              <details key={key} className="vocabulary">
                <summary>
                  {title} <span className="data-muted">({prefix}…, {vocab.vocabularies[key as keyof typeof vocab.vocabularies].length})</span>
                </summary>
                <VocabularyTable terms={vocab.vocabularies[key as 'object_types'] as ApiVocabularyTerm[]} />
              </details>
            ))}
            {vocab && (
              <details className="vocabulary">
                <summary>Sources <span className="data-muted">(SRC_…, {vocab.vocabularies.sources.length})</span></summary>
                <table className="data-table">
                  <thead><tr><th>Source</th><th>Identifier</th><th>What it is</th><th className="num">Records</th></tr></thead>
                  <tbody>
                    {vocab.vocabularies.sources.map((s) => (
                      <tr key={s.xml_id}>
                        <td>{s.url ? <a href={s.url}>{s.name}</a> : s.name}</td>
                        <td><code>{s.xml_id}</code></td>
                        <td>{s.description || <span className="data-muted">Not yet described</span>}</td>
                        <td className="num">{s.records}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )}
          </section>

          <section>
            <h2>Reading the text: the editorial signs</h2>
            <p>
              The interpretive edition is encoded in TEI/EpiDoc and shown with the signs below. The key is also
              under the text on every record page.
            </p>
            <table className="data-table">
              <tbody>
                {model.signs.map(([sign, meaning]) => (
                  <tr key={sign}><td className="sign">{sign}</td><td>{meaning}</td></tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2>Getting the data</h2>
            <table className="data-table">
              <tbody>
                {model.access.map(([what, where, note]) => (
                  <tr key={what}>
                    <td><strong>{what}</strong></td>
                    <td><code>{fill(where, apiBase)}</code></td>
                    <td>{fill(note, apiBase)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Texts and data are licensed{' '}
              <a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Images are
              not covered by that licence: rights remain with the photographers and publications credited on each record.
            </p>
            <p><Link to="/about/data">About the data</Link> · <Link to="/about">About the project</Link></p>
          </section>
        </div>
      </Container>
    </div>
  );
}

export default AboutDataModelPage;
