import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../../components/Layout';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useCorpusFacets } from '../../hooks/queries';
import type { ApiSearchFacetValue } from '../../api';
import { matches } from '../../utils/indices';
import { transliterate, TRANSLITERATION_SYSTEM } from '../../utils/transliterate';
import './Indices.css';

function NameList({ values, facet, query }: { values: ApiSearchFacetValue[]; facet: string; query: string }) {
  const rows = values
    .filter((v) => matches(query, v.label, transliterate(v.label)))
    .sort((a, b) => a.label.localeCompare(b.label, 'hy'));
  if (!rows.length) return <p className="indices__status">No name matches.</p>;
  return (
    <ul className="names-index">
      {rows.map((v) => (
        <li key={v.value}>
          <Link to={`/search?kind=inscription&${facet}=${encodeURIComponent(v.value)}`} lang="hy">{v.label}</Link>
          <span className="names-index__latin">{transliterate(v.label)}</span>
          <span className="indices__count">{v.count}</span>
        </li>
      ))}
    </ul>
  );
}

/** Index nominum: the persons and places the editors tagged in the texts. */
export function NamesIndexPage() {
  useDocumentHead({
    title: 'Index of names',
    description: 'The persons and places named in the edited Armenian inscriptions of Artsakh, in their dictionary form with transliteration.',
    canonicalPath: '/indices/names',
  });
  const { data, isLoading, error } = useCorpusFacets();
  const [query, setQuery] = useState('');
  const f = data?.facets;
  const edited = f?.has_edition?.find((v) => v.value === 'yes')?.count;

  return (
    <div className="indices">
      <PageHeader
        title="Names"
        subtitle="The persons and places named in the inscriptions, in their dictionary form, with each inscription that names them."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Indices', to: '/indices' }, { label: 'Names' }]}
      />
      <Container>
        {data && (
          <p className="indices__lede">
            Names are indexed as the editors tag them in the TEI editions (<code>&lt;persName&gt;</code>,{' '}
            <code>&lt;placeName&gt;</code>), under the lemma they give, so an inflected form on the stone (Իւանէի) is found
            under its nominative (Իւանէ). {edited != null && <>Of the {data.count.toLocaleString()} inscriptions, {edited} have
            an edited text; the index grows as more are encoded.</>} Transliteration: {TRANSLITERATION_SYSTEM}.
          </p>
        )}
        {isLoading && <p className="indices__status">Loading the index…</p>}
        {error && <p className="indices__error">The index could not be loaded: {error.message}</p>}
        {f && (
          <>
            <div className="indices__toolbar">
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Narrow: Armenian or transliteration" aria-label="Narrow the list of names" />
            </div>
            <div className="names-index__columns">
              <section className="indices__section">
                <h2>Persons <span className="indices__count">{f.person?.length ?? 0}</span></h2>
                <NameList values={f.person ?? []} facet="person" query={query} />
              </section>
              <section className="indices__section">
                <h2>Places named in the texts <span className="indices__count">{f.place_named?.length ?? 0}</span></h2>
                <NameList values={f.place_named ?? []} facet="place_named" query={query} />
              </section>
            </div>
          </>
        )}
      </Container>
    </div>
  );
}

export default NamesIndexPage;
