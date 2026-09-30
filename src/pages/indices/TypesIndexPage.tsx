import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../../components/Layout';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useAllRecords, useCorpusFacets } from '../../hooks/queries';
import { countsOf, VOCABULARIES } from '../../utils/indices';
import { hitPath } from '../../utils/search';
import './Indices.css';

/** The controlled vocabularies, each term with how many inscriptions it describes. */
export function TypesIndexPage() {
  useDocumentHead({
    title: 'Index of types',
    description: 'Object types, inscription types, scripts, materials, techniques and conditions of the inscriptions of Artsakh, with their Armenian names and how often each occurs.',
    canonicalPath: '/indices/types',
  });
  const terms = useAllRecords('term');
  const facets = useCorpusFacets();
  const loading = terms.isLoading || facets.isLoading;
  const error = terms.error || facets.error;

  return (
    <div className="indices">
      <PageHeader
        title="Types"
        subtitle="The controlled vocabularies the inscriptions are described with, and how often each term occurs."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Indices', to: '/indices' }, { label: 'Types' }]}
      />
      <Container>
        {loading && <p className="indices__status">Loading the index…</p>}
        {error && <p className="indices__error">The index could not be loaded: {error.message}</p>}
        {terms.data && facets.data && (
          <>
            <nav className="indices__jump" aria-label="Vocabularies">
              {VOCABULARIES.map((v) => <a key={v.key} href={`#${v.key}`}>{v.label}</a>)}
            </nav>
            {VOCABULARIES.map((vocabulary) => {
              const counts = countsOf(facets.data.facets?.[vocabulary.key]);
              const rows = terms.data
                .filter((t) => t.meta.vocabulary === vocabulary.key)
                .map((term) => ({ term, count: counts[term.id] ?? 0 }))
                .sort((a, b) => b.count - a.count || a.term.title.localeCompare(b.term.title));
              if (!rows.length) return null;
              return (
                <section key={vocabulary.key} id={vocabulary.key} className="indices__section">
                  <h2>{vocabulary.label}</h2>
                  <p className="indices__lede">{vocabulary.note}</p>
                  <table className="types-index">
                    <thead>
                      <tr><th scope="col">Term</th><th scope="col">Armenian</th><th scope="col">Description</th><th scope="col" className="num">Inscriptions</th></tr>
                    </thead>
                    <tbody>
                      {rows.map(({ term, count }) => (
                        <tr key={term.id} className={count ? undefined : 'is-unused'}>
                          <td>{count ? <Link to={hitPath(term)}>{term.title}</Link> : term.title}</td>
                          <td lang="hy">{term.title_hy !== term.title ? term.title_hy : ''}</td>
                          <td className="types-index__description">{String(term.meta.description ?? '')}</td>
                          <td className="num">{count || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              );
            })}
          </>
        )}
      </Container>
    </div>
  );
}

export default TypesIndexPage;
