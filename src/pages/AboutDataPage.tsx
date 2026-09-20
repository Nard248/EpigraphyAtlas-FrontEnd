import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useStatsQuery } from '../hooks/queries';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { api } from '../api';
import { longDate } from '../utils/citation';
import './AboutDataPage.css';

function Rows({ rows }: { rows: [string, string | number | null | undefined][] }) {
  return (
    <dl className="data-rows">
      {rows.filter(([, value]) => value !== null && value !== undefined && value !== '').map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * What the corpus holds, how it was made, and what it does not yet contain. The counts are
 * read from the API, so the page cannot drift from the data; the gaps are stated plainly
 * because a reader deserves to know the shape of the evidence before using it.
 */
export function AboutDataPage() {
  const getText = useLocalizedText();
  useDocumentHead({
    title: 'About the data',
    description: 'What the Artsakh Epigraphy Atlas contains, how its records were made and checked, and which gaps remain.',
    canonicalPath: '/about/data',
  });
  const { data: stats, isLoading } = useStatsQuery();

  const coverage = stats?.coverage;
  const total = stats?.total_inscriptions ?? 0;
  const bySource = Object.entries(stats?.by_source ?? {});
  const byBasis = stats?.by_edition_basis ?? {};
  const pct = (n: number | undefined) => (n && total ? ` (${Math.round((n / total) * 100)}%)` : '');

  return (
    <div>
      <PageHeader
        title={getText({ en: 'About the data', hy: 'Տվյալների մասին' })}
        subtitle={getText({
          en: 'What the corpus holds, how it was made, and what is still missing',
          hy: 'Ինչ է պարունակում շտեմարանը, ինչպես է կազմվել և ինչ է պակասում',
        })}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Գլխավոր' }), to: '/' },
          { label: getText({ en: 'About', hy: 'Նախագծի մասին' }), to: '/about' },
          { label: getText({ en: 'About the data', hy: 'Տվյալների մասին' }) },
        ]}
      />

      <Container>
        <div className="about-data">
          <section>
            <h2>{getText({ en: 'What this is', hy: 'Ինչ է սա' })}</h2>
            <p>
              A corpus of the Armenian inscriptions of Artsakh (Nagorno-Karabakh): the texts carved on
              its monasteries, churches, khachkars and tombstones, with the monument each belongs to, its
              place, its date, photographs or drawings where they exist, and the publications that carry it.
              {stats?.last_revised && ` The corpus was last revised on ${longDate(stats.last_revised)}.`}
            </p>
          </section>

          <section>
            <h2>{getText({ en: 'Where the records come from', hy: 'Աղբյուրները' })}</h2>
            <p>
              Records come from two bodies of work, and each record says which one it belongs to and what
              its reading rests on.
            </p>
            <ul>
              <li>
                <strong>ArmEpiDoc</strong> — records prepared by the project from the printed editions
                (chiefly the <em>Divan hay vimagrutyan</em> volumes) and from contributors' own documentation
                of the monuments. In September 2026 every one of these records was read against its source
                page by page: one reader reported each difference, a second reader tried to refute it, and
                only what the second reader confirmed was changed.
              </li>
              <li>
                <strong>Community</strong> — records transcribed from <em>Divan hay vimagrutyan</em> vol. 5
                by volunteers. They carry the metadata, the drawing and a scan of the printed page, but their
                texts have not yet been entered or checked against the page scans.
              </li>
            </ul>
            <Rows rows={bySource.map(([name, n]) => [name, `${n} records${pct(n)}`])} />
          </section>

          <section>
            <h2>{getText({ en: 'What each reading rests on', hy: 'Ընթերցման հիմքը' })}</h2>
            <p>
              A text taken from a publication is not the same evidence as a text read from the stone, so
              every record says which it is.
            </p>
            <Rows
              rows={[
                ['Follows a printed edition', byBasis.print],
                ["Follows a contributor's record", byBasis.document],
                ['Checked against an image published here', byBasis.image ?? 0],
                ['No reading yet', byBasis.none],
              ]}
            />
          </section>

          <section>
            <h2>{getText({ en: 'Coverage', hy: 'Ընդգրկում' })}</h2>
            {isLoading && <p className="data-muted">Loading the current numbers…</p>}
            {coverage && (
              <Rows
                rows={[
                  ['Inscriptions', total],
                  ['Monuments', stats?.total_monuments],
                  ['Places', stats?.total_places],
                  ['With a transcription', `${coverage.with_edition}${pct(coverage.with_edition)}`],
                  ['With an English translation', `${coverage.with_translation_en}${pct(coverage.with_translation_en)}`],
                  ['With an Armenian translation', `${coverage.with_translation_hy}${pct(coverage.with_translation_hy)}`],
                  ['With a photograph of the stone', `${coverage.with_photograph}${pct(coverage.with_photograph)}`],
                  ['With a drawing', `${coverage.with_drawing}${pct(coverage.with_drawing)}`],
                  ['With a scan of the printed page', `${coverage.with_page_scan}${pct(coverage.with_page_scan)}`],
                  ['With a bibliography', `${coverage.with_bibliography}${pct(coverage.with_bibliography)}`],
                  ['Placed on the map', `${coverage.with_coordinates}${pct(coverage.with_coordinates)}`],
                  ['Dated to an exact year', `${stats?.dated_records}${pct(stats?.dated_records)}`],
                  [
                    'Date range',
                    stats?.earliest_year && stats?.latest_year ? `${stats.earliest_year}–${stats.latest_year} CE` : null,
                  ],
                ]}
              />
            )}
          </section>

          <section>
            <h2>{getText({ en: 'Known gaps', hy: 'Բացեր' })}</h2>
            <ul>
              <li>
                <strong>Most records have no transcription.</strong> The {coverage?.without_edition ?? '—'} community
                records carry metadata, a drawing and the page scan, but not the text itself.
              </li>
              <li>
                <strong>No reading has been checked against a photograph.</strong> Readings follow the printed
                editions and the contributors' records; checking them against the images published here is work
                still to be done, and each record will say so when it is.
              </li>
              <li>
                <strong>Not every record is encoded in TEI.</strong> Some transcriptions exist as plain text
                from a contributor's document and have not been marked up line by line.
              </li>
              <li>
                <strong>Coordinates are inherited.</strong> Positions come from the monument or the settlement,
                not from a survey of each stone, and were not re-checked against the sources.
              </li>
              <li>
                <strong>Photographs were not verified against their records.</strong> The files and credits are
                as supplied; nobody has confirmed that every photograph shows the stone its record describes.
              </li>
              <li>
                <strong>Open scholarly questions.</strong> 49 confirmed problems await an editor's decision and
                54 more could not be decided by a second reader; they are recorded for the scientific team.
              </li>
            </ul>
          </section>

          <section>
            <h2>{getText({ en: 'Using the data', hy: 'Տվյալների օգտագործումը' })}</h2>
            <ul>
              <li>
                Every record has a permanent identifier and address,{' '}
                <code>armenianepigraphy.com/inscriptions/&lt;identifier&gt;</code>, and a suggested citation.
                Identifiers are never renumbered or reused.
              </li>
              <li>
                Each record publishes its TEI/EpiDoc file at <code>/inscriptions/&lt;identifier&gt;.xml</code>;{' '}
                <a href={api.getTeiCorpusUrl()}>the whole corpus</a> is one zip with a manifest and licence.
              </li>
              <li>
                Texts and data are licensed <a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.
                Images are not covered by that licence: rights remain with the photographers and publications
                credited on each record.
              </li>
              <li>
                <Link to="/about">About the project</Link> · <Link to="/inscriptions">Browse the inscriptions</Link> ·{' '}
                <Link to="/map">Map</Link>
              </li>
            </ul>
          </section>
        </div>
      </Container>
    </div>
  );
}

export default AboutDataPage;
