import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../../components/Layout';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useCorpusFacets } from '../../hooks/queries';
import { centurySeries, ordinal } from '../../utils/indices';
import './Indices.css';

/** The indices of the corpus, as a printed corpus of inscriptions has them. */
export function IndicesPage() {
  useDocumentHead({
    title: 'Indices',
    description: 'Indices of the Artsakh Epigraphy Atlas: settlements and monuments, object and inscription types, chronology by century, and the persons and places named in the inscriptions.',
    canonicalPath: '/indices',
  });
  const { data } = useCorpusFacets();
  const f = data?.facets;
  const n = (name: string) => f?.[name]?.length ?? null;
  const bars = centurySeries(f?.century);
  const range = bars.length ? `${ordinal(bars[0].century)} to ${ordinal(bars[bars.length - 1].century)} century` : null;

  const cards = [
    {
      to: '/indices/places', title: 'Places',
      text: 'Settlements by region, with their monuments and the inscriptions at each.',
      stat: n('place') != null ? `${n('place')} settlements · ${n('monument')} monuments` : null,
    },
    {
      to: '/indices/types', title: 'Types',
      text: 'Object types, inscription types, scripts, materials and techniques, with how often each occurs.',
      stat: n('object_type') != null ? `${n('object_type')} object types · ${n('inscription_type')} inscription types` : null,
    },
    {
      to: '/indices/dates', title: 'Chronology',
      text: 'Inscriptions by century, from the earliest dated to the latest.',
      stat: range,
    },
    {
      to: '/indices/names', title: 'Names',
      text: 'The persons and places named in the edited texts, in their dictionary form.',
      stat: n('person') != null ? `${n('person')} persons · ${n('place_named')} places` : null,
    },
  ];

  return (
    <div className="indices">
      <PageHeader
        title="Indices"
        subtitle={data ? `Ways into the ${data.count.toLocaleString()} inscriptions of the atlas.` : 'Ways into the inscriptions of the atlas.'}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Indices' }]}
      />
      <Container>
        <ul className="indices__cards">
          {cards.map((card) => (
            <li key={card.to}>
              <Link to={card.to} className="indices__card">
                <h2>{card.title}</h2>
                <p>{card.text}</p>
                {card.stat && <p className="indices__stat">{card.stat}</p>}
              </Link>
            </li>
          ))}
        </ul>
        <p className="indices__note">
          Every count leads to the inscriptions it counts. The same data is open to scripts at <code>/api/search/</code>.
        </p>
      </Container>
    </div>
  );
}

export default IndicesPage;
