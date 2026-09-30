import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { SearchBox } from '../components/Search';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { useSearchQuery } from '../hooks/queries';
import { api } from '../api';
import type { ApiSearchFacetValue, ApiSearchHit, ApiSearchResponse } from '../api';
import {
  SEARCH_FACETS, SEARCH_KINDS, SEARCH_SCOPES,
  apiParamsFromUrl, hitMapPath, hitPath, kindLabel, selectedValues, snippetParts, toggleFacet, withParam,
} from '../utils/search';
import './SearchPage.css';

const EXAMPLES: { q: string; note: string }[] = [
  { q: 'Gandzasar', note: 'a monastery, its parts and the inscriptions that name it' },
  { q: 'Awetis', note: 'Աւետիս — any spelling of a name finds it' },
  { q: '"յիշեցէք ի Քրիստոս"', note: 'a formula, word for word' },
  { q: 'Chanakhchi', note: 'a settlement by its former name' },
  { q: 'khachkar -Gandzasar', note: 'leave out what you do not want' },
];

/**
 * One search over the whole atlas — inscriptions, monuments, settlements, bibliography and the
 * vocabularies — answered by /api/search/ (see the backend's Docs/08-search.md). Everything the
 * page shows lives in its address, so a search can be linked and cited.
 */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const apiParams = apiParamsFromUrl(params);
  const { data, isLoading, isFetching, error } = useSearchQuery(apiParams);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useDocumentHead({
    title: q ? `Search: ${q}` : 'Search',
    description: 'Search every inscription, monument, settlement, publication and term of the Artsakh Epigraphy Atlas, in Armenian or in any romanisation.',
    canonicalPath: '/search',
    noindex: !!q,
  });

  const update = (next: URLSearchParams) => setParams(next);
  const hasFilters = [...params.keys()].some((k) => k !== 'q' && k !== 'page' && k !== 'sort');
  const browsing = !q && !hasFilters;

  return (
    <div className="search-page">
      <PageHeader
        title="Search the atlas"
        subtitle="Inscriptions, monuments, settlements, publications and terms — in Armenian, in transliteration or in English."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Search' }]}
      />
      <Container>
        <div className="search-page__bar">
          <SearchBox
            initialValue={q}
            autoFocus={!q}
            onSubmit={(value) => update(withParam(params, 'q', value || null))}
          />
          <div className="search-page__scopes" role="radiogroup" aria-label="Search in">
            {SEARCH_SCOPES.map((scope) => {
              const selected = (params.get('in') || '') === scope.value;
              return (
                <button
                  key={scope.value || 'all'}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  title={scope.hint}
                  className={`chip ${selected ? 'is-selected' : ''}`}
                  onClick={() => update(withParam(params, 'in', scope.value || null))}
                >
                  {scope.label}
                </button>
              );
            })}
          </div>
        </div>

        {data?.facets?.kind && (
          <KindTabs
            counts={data.facets.kind}
            selected={params.get('kind') || ''}
            onSelect={(kind) => update(withParam(params, 'kind', kind || null))}
          />
        )}

        <div className="search-page__layout">
          <aside className={`search-page__facets ${filtersOpen ? 'is-open' : ''}`} aria-label="Filters">
            <button type="button" className="search-page__facets-toggle" onClick={() => setFiltersOpen(!filtersOpen)}
              aria-expanded={filtersOpen}>
              {filtersOpen ? 'Hide filters' : 'Filters'}
            </button>
            <div className="search-page__facets-body">
              <YearRange params={params} onChange={update} />
              {data?.facets && SEARCH_FACETS.map(({ name, label }) => {
                const values = data.facets?.[name];
                if (!values?.length) return null;
                return (
                  <FacetGroup
                    key={name}
                    label={label}
                    values={values}
                    selected={selectedValues(params, name)}
                    onToggle={(value) => update(toggleFacet(params, name, value))}
                  />
                );
              })}
            </div>
          </aside>

          <section className="search-page__results" aria-live="polite" aria-busy={isFetching}>
            <ActiveFilters params={params} data={data} onChange={update} />
            {error && <p className="search-page__error">The search could not be run: {error.message}</p>}
            {isLoading && !data && <p className="search-page__status">Searching…</p>}
            {data && (
              <>
                <ResultsHeader data={data} params={params} apiParams={apiParams} browsing={browsing} onChange={update} />
                {data.results.length === 0 ? (
                  <NoResults data={data} params={params} onChange={update} />
                ) : (
                  <ol className="search-results">
                    {data.results.map((hit) => <SearchResult key={`${hit.kind}:${hit.id}`} hit={hit} />)}
                  </ol>
                )}
                <Pager data={data} params={params} onChange={update} />
              </>
            )}
            {browsing && <SearchHelp onPick={(value) => update(withParam(params, 'q', value))} />}
          </section>
        </div>
      </Container>
    </div>
  );
}

function KindTabs({ counts, selected, onSelect }: {
  counts: ApiSearchFacetValue[]; selected: string; onSelect: (kind: string) => void;
}) {
  const byKind = Object.fromEntries(counts.map((c) => [c.value, c.count]));
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  return (
    <nav className="search-page__kinds" aria-label="Kind of record">
      <button type="button" className={`tab ${!selected ? 'is-selected' : ''}`} onClick={() => onSelect('')}>
        All <span className="count">{selected ? '' : total}</span>
      </button>
      {SEARCH_KINDS.filter((k) => byKind[k.value] || selected === k.value).map((k) => (
        <button key={k.value} type="button" className={`tab ${selected === k.value ? 'is-selected' : ''}`}
          onClick={() => onSelect(selected === k.value ? '' : k.value)}>
          {k.plural} <span className="count">{byKind[k.value] ?? ''}</span>
        </button>
      ))}
    </nav>
  );
}

function FacetGroup({ label, values, selected, onToggle }: {
  label: string; values: ApiSearchFacetValue[]; selected: string[]; onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  // centuries read in time order, everything else by how often it occurs
  const ordered = label === 'Century' ? [...values].sort((a, b) => Number(a.value) - Number(b.value)) : values;
  const shown = expanded ? ordered : ordered.slice(0, 6);
  // keep a selected value visible even when it is not among the first few
  const extra = selected.filter((s) => !shown.some((v) => v.value === s))
    .map((s) => values.find((v) => v.value === s)).filter(Boolean) as ApiSearchFacetValue[];
  return (
    <fieldset className="facet">
      <legend>{label}</legend>
      <ul>
        {[...shown, ...extra].map((v) => (
          <li key={v.value}>
            <label>
              <input type="checkbox" checked={selected.includes(v.value)} onChange={() => onToggle(v.value)} />
              <span className="facet__label">{v.label}</span>
              <span className="facet__count">{v.count}</span>
            </label>
          </li>
        ))}
      </ul>
      {values.length > 6 && (
        <button type="button" className="link-button" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Fewer' : `All ${values.length}`}
        </button>
      )}
    </fieldset>
  );
}

function YearRange({ params, onChange }: { params: URLSearchParams; onChange: (p: URLSearchParams) => void }) {
  const [from, setFrom] = useState(params.get('from') || '');
  const [to, setTo] = useState(params.get('to') || '');
  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    onChange(withParam(withParam(params, 'from', from.trim() || null), 'to', to.trim() || null));
  };
  return (
    <form className="facet facet--years" onSubmit={apply}>
      <fieldset>
        <legend>Date (CE)</legend>
        <div className="facet__years">
          <input inputMode="numeric" pattern="-?[0-9]*" placeholder="from" aria-label="From year"
            value={from} onChange={(e) => setFrom(e.target.value)} />
          <span aria-hidden="true">–</span>
          <input inputMode="numeric" pattern="-?[0-9]*" placeholder="to" aria-label="To year"
            value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="submit" className="chip">Apply</button>
        </div>
        <p className="facet__note">Keeps records dated within the range, or to a span that overlaps it.</p>
      </fieldset>
    </form>
  );
}

function ActiveFilters({ params, data, onChange }: {
  params: URLSearchParams; data?: ApiSearchResponse; onChange: (p: URLSearchParams) => void;
}) {
  const chips: { key: string; value: string; label: string }[] = [];
  for (const { name, label } of SEARCH_FACETS) {
    for (const value of selectedValues(params, name)) {
      const known = data?.facets?.[name]?.find((v) => v.value === value);
      chips.push({ key: name, value, label: `${label}: ${known?.label ?? value}` });
    }
  }
  if (params.get('from') || params.get('to')) {
    chips.push({ key: 'years', value: '', label: `Date: ${params.get('from') || '…'}–${params.get('to') || '…'}` });
  }
  if (!chips.length) return null;
  const remove = (c: { key: string; value: string }) =>
    c.key === 'years' ? onChange(withParam(withParam(params, 'from', null), 'to', null)) : onChange(toggleFacet(params, c.key, c.value));
  const clearAll = () => {
    const next = new URLSearchParams();
    for (const k of ['q', 'in', 'kind', 'sort']) if (params.get(k)) next.set(k, params.get(k)!);
    onChange(next);
  };
  return (
    <div className="search-page__active">
      {chips.map((c) => (
        <button key={`${c.key}:${c.value}`} type="button" className="chip is-selected" onClick={() => remove(c)}
          aria-label={`Remove ${c.label}`}>
          {c.label} <span aria-hidden="true">×</span>
        </button>
      ))}
      <button type="button" className="link-button" onClick={clearAll}>Clear filters</button>
    </div>
  );
}

function ResultsHeader({ data, params, apiParams, browsing, onChange }: {
  data: ApiSearchResponse; params: URLSearchParams; apiParams: URLSearchParams; browsing: boolean;
  onChange: (p: URLSearchParams) => void;
}) {
  const { query } = data;
  const sortOptions = [
    ...(query.q ? [{ value: 'relevance', label: 'Relevance' }] : []),
    { value: 'date', label: 'Date, earliest first' },
    { value: '-date', label: 'Date, latest first' },
    { value: 'id', label: 'Identifier' },
    { value: 'title', label: 'Title' },
  ];
  return (
    <div className="search-page__summary">
      <p>
        {browsing
          ? <>The atlas holds <strong>{data.count.toLocaleString()}</strong> searchable records.</>
          : <><strong>{data.count.toLocaleString()}</strong> {data.count === 1 ? 'result' : 'results'}</>}
        {query.mode === 'fuzzy' && (
          <span className="search-page__fuzzy"> — nothing matched exactly; these contain similar words.</span>
        )}
        {data.did_you_mean && (
          <> Did you mean{' '}
            <button type="button" className="link-button" onClick={() => onChange(withParam(params, 'q', data.did_you_mean!))}>
              {data.did_you_mean}
            </button>?
          </>
        )}
      </p>
      <div className="search-page__tools">
        {!browsing && (
          <label>
            Sort{' '}
            <select value={query.sort} onChange={(e) => onChange(withParam(params, 'sort', e.target.value))}>
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        )}
        <a href={api.searchUrl(apiParams)} target="_blank" rel="noopener" className="link-button"
          title="The same search from the API, as JSON — for scripts and reuse">
          As data (JSON)
        </a>
      </div>
      {query.terms.length > 0 && <QueryReading data={data} />}
    </div>
  );
}

/** How the words were read: a reader can see why a record was found. */
function QueryReading({ data }: { data: ApiSearchResponse }) {
  return (
    <details className="search-page__reading">
      <summary>How your search was read</summary>
      <ul>
        {data.query.terms.map((t) => (
          <li key={`t:${t.text}`}>
            {t.phrase ? 'the phrase' : 'the word'} <q>{t.text}</q>
            {t.key ? <> — or any spelling of <code>{t.key}</code></> : <> — as written, at the start of a word</>}
          </li>
        ))}
        {data.query.excluded.map((t) => (
          <li key={`x:${t.text}`}>leaving out <q>{t.text}</q></li>
        ))}
      </ul>
      <p>
        Editorial brackets, ligatures, accents, punctuation and case are ignored. A spelling key lets Gandzasar,
        Ganjasar and Գանձասար, or Awetis, Avetis, Աւետիս and Ավետիս find each other; such matches rank below matches as written.
      </p>
    </details>
  );
}

const MATCH_NOTES: Record<string, string> = {
  spelling: 'found through another spelling',
  fuzzy: 'similar word',
};

function SearchResult({ hit }: { hit: ApiSearchHit }) {
  const mapLink = hitMapPath(hit);
  const date = hit.date?.text
    || (hit.date?.not_before != null
      ? (hit.date.not_before === hit.date.not_after ? `${hit.date.not_before}` : `${hit.date.not_before}–${hit.date.not_after}`)
      : null);
  return (
    <li className={`search-result search-result--${hit.kind}`}>
      {hit.thumbnail && (
        <Link to={hitPath(hit)} className="search-result__thumb" tabIndex={-1} aria-hidden="true">
          <img src={hit.thumbnail} alt="" loading="lazy"
            onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} />
        </Link>
      )}
      <div className="search-result__body">
        <div className="search-result__meta">
          <span className="search-result__kind">{kindLabel(hit.kind)}</span>
          <span className="search-result__id">{hit.id}</span>
          {hit.meta.source && (
            <span className="search-result__source">
              <span className="dot" style={{ background: String(hit.meta.source_color || 'var(--color-text-muted)') }} />
              {String(hit.meta.source)}
            </span>
          )}
          {hit.match && MATCH_NOTES[hit.match] && <span className="search-result__match">{MATCH_NOTES[hit.match]}</span>}
        </div>
        <h3 className="search-result__title"><Link to={hitPath(hit)}>{hit.title}</Link></h3>
        {(hit.subtitle || date) && (
          <p className="search-result__subtitle">
            {[hit.subtitle, date].filter(Boolean).join(' · ')}
            {hit.distance_km != null && ` · ${hit.distance_km} km`}
          </p>
        )}
        {hit.snippets.map((s) => (
          <p key={s.field} className="search-result__snippet">
            <span className="search-result__field">{s.label}</span>{' '}
            <span>
              {snippetParts(s.html).map((part, i) => (part.marked ? <mark key={i}>{part.text}</mark> : part.text))}
            </span>
          </p>
        ))}
        {mapLink && <Link to={mapLink} className="search-result__map">On the map</Link>}
      </div>
    </li>
  );
}

function NoResults({ data, params, onChange }: {
  data: ApiSearchResponse; params: URLSearchParams; onChange: (p: URLSearchParams) => void;
}) {
  const narrowed = [...params.keys()].some((k) => !['q', 'page', 'sort'].includes(k));
  return (
    <div className="search-page__empty">
      <p>Nothing in the atlas matches {data.query.q ? <q>{data.query.q}</q> : 'these filters'}.</p>
      <ul>
        {narrowed && (
          <li>
            <button type="button" className="link-button"
              onClick={() => onChange(withParam(new URLSearchParams(), 'q', data.query.q || null))}>
              Search everything again, without the filters
            </button>
          </li>
        )}
        <li>Try fewer words, a stem or a surviving fragment of the word (Վարդ finds Վարդան, Վարդանայ).</li>
        <li>Most records of Divan V have no transcription yet: search them by place, monument, type or date.</li>
      </ul>
    </div>
  );
}

function Pager({ data, params, onChange }: {
  data: ApiSearchResponse; params: URLSearchParams; onChange: (p: URLSearchParams) => void;
}) {
  if (data.pages <= 1) return null;
  const go = (page: number) => {
    onChange(withParam(params, 'page', page > 1 ? String(page) : null));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <nav className="search-page__pager" aria-label="Pages">
      <button type="button" className="chip" disabled={data.page <= 1} onClick={() => go(data.page - 1)}>← Previous</button>
      <span>Page {data.page} of {data.pages}</span>
      <button type="button" className="chip" disabled={data.page >= data.pages} onClick={() => go(data.page + 1)}>Next →</button>
    </nav>
  );
}

function SearchHelp({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="search-help">
      <h2>Try</h2>
      <ul className="search-help__examples">
        {EXAMPLES.map((e) => (
          <li key={e.q}>
            <button type="button" className="link-button" onClick={() => onPick(e.q)}>{e.q}</button>
            <span> — {e.note}</span>
          </li>
        ))}
      </ul>
      <h2>How a search is read</h2>
      <dl className="search-help__syntax">
        <dt><code>Վարդան Գանձասար</code></dt><dd>Every word must occur, in any field.</dd>
        <dt><code>"յիշեցէք ի Քրիստոս"</code></dt><dd>A phrase: these words in this order («…» works too).</dd>
        <dt><code>khachkar -Gandzasar</code></dt><dd>Leave out records with a word.</dd>
        <dt><code>Վարդ</code></dt><dd>Part of a word finds the whole word: a stem, or what survives of a damaged word.</dd>
        <dt><code>Ganjasar</code>, <code>Awetis</code></dt>
        <dd>Any spelling of a name: Armenian in classical or reformed orthography, English-language romanisation, or Hübschmann-Meillet transliteration.</dd>
      </dl>
      <p className="search-help__note">
        Editorial brackets, ligatures, accents and punctuation never need to be typed: <code>Վարդան</code> finds <code>⸢Վար⸣դան</code>.
        The same search is available to scripts and other sites at <code>/api/search/</code>.
      </p>
    </div>
  );
}

export default SearchPage;
