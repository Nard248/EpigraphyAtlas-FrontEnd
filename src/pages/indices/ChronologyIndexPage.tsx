import { Link, useSearchParams } from 'react-router-dom';
import { Container, PageHeader } from '../../components/Layout';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useCorpusFacets, useSearchQuery } from '../../hooks/queries';
import { centurySeries, ordinal } from '../../utils/indices';
import { hitPath } from '../../utils/search';
import { CenturyChart } from './CenturyChart';
import './Indices.css';

const PER_PAGE = 50;

/** The dated inscriptions by century; a century's inscriptions in date order. */
export function ChronologyIndexPage() {
  useDocumentHead({
    title: 'Chronology',
    description: 'The dated inscriptions of Artsakh by century, from the earliest to the latest, each century with its inscriptions in date order.',
    canonicalPath: '/indices/dates',
  });
  const [params, setParams] = useSearchParams();
  const selected = Number(params.get('century')) || null;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const facets = useCorpusFacets();
  const bars = centurySeries(facets.data?.facets?.century);
  const dated = useSearchQuery(new URLSearchParams({ kind: 'inscription', year_from: '-5000', page_size: '1' }));
  const list = useSearchQuery(new URLSearchParams({
    kind: 'inscription', century: String(selected ?? ''), sort: 'date', page_size: String(PER_PAGE), page: String(page),
  }), selected != null);
  const selectedBar = bars.find((b) => b.century === selected);

  const choose = (century: number | null) => {
    setParams(century ? { century: String(century) } : {}, { replace: false });
  };
  const goTo = (p: number) => {
    const next = new URLSearchParams(params);
    if (p > 1) next.set('page', String(p)); else next.delete('page');
    setParams(next);
  };

  return (
    <div className="indices">
      <PageHeader
        title="Chronology"
        subtitle="The dated inscriptions by century. Choose a century to list its inscriptions in date order."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Indices', to: '/indices' }, { label: 'Chronology' }]}
      />
      <Container>
        {facets.error && <p className="indices__error">The index could not be loaded: {facets.error.message}</p>}
        {facets.isLoading && <p className="indices__status">Loading the index…</p>}
        {bars.length > 0 && (
          <>
            <h2 className="indices__chart-title">Inscriptions per century</h2>
            {dated.data && facets.data && (
              <p className="indices__lede">
                {dated.data.count.toLocaleString()} of {facets.data.count.toLocaleString()} inscriptions are dated. One
                dated to a span is counted in each century it covers (at most five).
              </p>
            )}
            <CenturyChart bars={bars} selected={selected} onSelect={choose} />
          </>
        )}

        {selected && (
          <section className="indices__section" aria-live="polite">
            <h2>
              {selectedBar ? `${selectedBar.label}, ${selectedBar.span}` : `${ordinal(selected)} century`}
              {list.data && <span className="indices__count">{list.data.count.toLocaleString()} inscriptions</span>}
            </h2>
            {list.isLoading && <p className="indices__status">Loading…</p>}
            {list.data && (
              <>
                <ol className="dates-index">
                  {list.data.results.map((hit) => (
                    <li key={hit.id}>
                      <span className="dates-index__date">
                        {hit.date?.not_before != null
                          ? (hit.date.not_before === hit.date.not_after ? hit.date.not_before : `${hit.date.not_before}–${hit.date.not_after}`)
                          : ''}
                      </span>
                      <span>
                        <Link to={hitPath(hit)}>{hit.title}</Link>
                        {hit.subtitle && <span className="dates-index__where"> — {hit.subtitle}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                {list.data.pages > 1 && (
                  <nav className="indices__pager" aria-label="Pages">
                    <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>← Earlier</button>
                    <span>Page {page} of {list.data.pages}</span>
                    <button type="button" disabled={page >= list.data.pages} onClick={() => goTo(page + 1)}>Later →</button>
                  </nav>
                )}
                <p className="indices__note">
                  <Link to={`/search?kind=inscription&century=${selected}&sort=date`}>Search within this century</Link>
                </p>
              </>
            )}
          </section>
        )}
      </Container>
    </div>
  );
}

export default ChronologyIndexPage;
