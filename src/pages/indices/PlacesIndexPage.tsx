import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../../components/Layout';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useAllRecords, useCorpusFacets } from '../../hooks/queries';
import { countsOf, groupPlaces, matches } from '../../utils/indices';
import { hitMapPath, hitPath } from '../../utils/search';
import './Indices.css';

const names = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);
const plural = (n: number) => `${n.toLocaleString()} ${n === 1 ? 'inscription' : 'inscriptions'}`;
const slug = (region: string) => `region-${region.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/** Index locorum: the settlements where inscriptions are recorded, by region, with their monuments. */
export function PlacesIndexPage() {
  useDocumentHead({
    title: 'Index of places',
    description: 'The settlements and monuments of Artsakh where inscriptions are recorded, by region, with their Armenian and former names.',
    canonicalPath: '/indices/places',
  });
  const places = useAllRecords('place');
  const monuments = useAllRecords('monument');
  const facets = useCorpusFacets();
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    if (!places.data || !monuments.data || !facets.data) return [];
    return groupPlaces(places.data, monuments.data,
      countsOf(facets.data.facets?.place), countsOf(facets.data.facets?.monument));
  }, [places.data, monuments.data, facets.data]);

  const shown = groups
    .map((g) => ({
      ...g,
      places: g.places.filter((p) => matches(query, p.place.title, p.place.title_hy, names(p.place.meta.other_names),
        p.monuments.flatMap((m) => [m.monument.title, m.monument.title_hy, ...names(m.monument.meta.other_names)]))),
    }))
    .filter((g) => g.places.length);
  const loading = places.isLoading || monuments.isLoading || facets.isLoading;
  const error = places.error || monuments.error || facets.error;

  return (
    <div className="indices">
      <PageHeader
        title="Places"
        subtitle="The settlements where inscriptions are recorded, by region, with their monuments. Former names are given where known."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Indices', to: '/indices' }, { label: 'Places' }]}
      />
      <Container>
        <div className="indices__toolbar">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Narrow: a name in any script, or a former name" aria-label="Narrow the list of places" />
          {groups.length > 0 && (
            <nav className="indices__jump" aria-label="Regions">
              {groups.map((g) => <a key={g.region} href={`#${slug(g.region)}`}>{g.region}</a>)}
            </nav>
          )}
        </div>
        {loading && <p className="indices__status">Loading the index…</p>}
        {error && <p className="indices__error">The index could not be loaded: {error.message}</p>}
        {!loading && !error && shown.length === 0 && <p className="indices__status">No place matches “{query}”.</p>}
        {shown.map((group) => (
          <section key={group.region} id={slug(group.region)} className="indices__section">
            <h2>{group.region} <span className="indices__count">{plural(group.count)}</span></h2>
            <ul className="places-index">
              {group.places.map(({ place, count, monuments: mons }) => {
                const map = hitMapPath(place);
                const other = names(place.meta.other_names);
                return (
                  <li key={place.id}>
                    <div className="places-index__head">
                      <Link to={hitPath(place)} className="places-index__name">{place.title}</Link>
                      {place.title_hy && place.title_hy !== place.title && <span lang="hy" className="places-index__hy">{place.title_hy}</span>}
                      {other.length > 0 && <span className="places-index__other">also {other.join(', ')}</span>}
                      <span className="indices__count">{plural(count)}</span>
                      {map && <Link to={map} className="places-index__map">map</Link>}
                    </div>
                    {mons.length > 0 && (
                      <ul className="places-index__monuments">
                        {mons.map(({ monument, count: n }) => (
                          <li key={monument.id}>
                            <Link to={hitPath(monument)}>{monument.title}</Link>
                            {names(monument.meta.other_names).length > 0 && (
                              <span className="places-index__other"> also {names(monument.meta.other_names).join(', ')}</span>
                            )}
                            <span className="indices__count">{n}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Container>
    </div>
  );
}

export default PlacesIndexPage;
