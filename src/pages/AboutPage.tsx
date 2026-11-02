import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { api } from '../api';
import { useLocalizedText } from '../context/LanguageContext';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { PartnerLogos } from '../components/Partners/PartnerLogos';
import { Contributors } from '../components/Partners/Contributors';
import teamData from '../content/team.json';
import '../styles/components/about.css';
import './TeamPage.css';

// Project overview and methodology, as written by the project's scholars (October 2026)
const OVERVIEW = [
  `The Artsakh Epigraphy Atlas brings together scholarly research and community documentation to preserve
  and share the Armenian epigraphic heritage of Artsakh (Nagorno-Karabakh). Inscriptions on monasteries,
  churches, khachkars and other monuments offer valuable evidence of the region’s history, language, and
  cultural and religious life.`,
  `The Atlas builds on ArtsakhEpiC, the regional corpus within ArmEpiC — the Armenian Epigraphic Corpus,
  initiated at EPFL’s Digital Humanities Laboratory. The methodology, corpus structure, documentation
  templates, controlled vocabularies and TEI/EpiDoc encoding framework developed within ArmEpiC provide the
  scholarly foundation for the collection, including community contributions.`,
  `Combining traditional epigraphic scholarship with digital humanities methods, the Atlas enables
  researchers, students and the public to explore inscriptions alongside their historical, material and
  geographical contexts.`,
];

const METHODOLOGY = [
  {
    title: 'TEI/EpiDoc Encoding',
    paragraphs: [
      `Inscriptions are progressively encoded following the international TEI/EpiDoc guidelines, adapted to
      the specific features of Armenian epigraphy. The encoding captures both the text and its editorial
      interpretation, including abbreviation expansions, restorations, uncertain readings and lost passages.`,
      `This approach supports structured publication, scholarly reuse and interoperability with other
      digital epigraphic resources.`,
    ],
  },
  {
    title: 'Documentation Standards',
    paragraphs: [
      `Shared documentation templates organise information about inscriptions, their physical supports and
      their historical contexts, providing a consistent structure for scholarly records and community
      contributions.`,
      `Depending on the available evidence, records include transcriptions, translations into modern
      Armenian and English, dates expressed in the Armenian and Gregorian calendars, object classifications,
      materials, techniques, scripts, condition assessments, locations and bibliographic references.
      Photographs, drawings and published sources support the documentation where available. Records are
      progressively supplemented and reviewed.`,
    ],
  },
  {
    title: 'Authority Files',
    paragraphs: [
      `Shared authority files and controlled vocabularies organise places, monuments, object types,
      inscription types, materials, techniques, scripts, chronological periods and bibliographic sources.`,
      `These resources support consistent terminology and identification across the collection, help
      integrate contributions from different sources, and enable searching, filtering and connections
      between related records.`,
    ],
  },
];

export function AboutPage() {
  const getText = useLocalizedText();
  // /about/methodology shows this same page, so they share its address
  useDocumentHead({
    title: 'About the project',
    description: 'About the Artsakh Epigraphy Atlas: the project, its method, team, partners and licence.',
    canonicalPath: '/about',
  });

  return (
    <div className="about-page">
      <PageHeader
        title={getText({ en: 'About the Project', hy: 'About the Project' })}
        subtitle={getText({
          en: 'Preserving Armenian epigraphic heritage through digital scholarship',
          hy: 'Preserving Armenian epigraphic heritage through digital scholarship',
        })}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Home' }), to: '/' },
          { label: getText({ en: 'About', hy: 'About' }) },
        ]}
      />

      <Container>
        <div className="about-content">
          {/* Introduction */}
          <section className="about-section">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Project Overview', hy: 'Project Overview' })}
            </h2>
            {OVERVIEW.map((text) => (
              <p key={text.slice(0, 40)} style={{
                fontSize: 'var(--text-lg)',
                lineHeight: 'var(--leading-relaxed)',
                color: 'var(--color-text-light)',
                marginBottom: 'var(--space-4)',
              }}>
                {getText({ en: text, hy: text })}
              </p>
            ))}
          </section>

          {/* Methodology */}
          <section className="about-section">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Methodology', hy: 'Methodology' })}
            </h2>
            {METHODOLOGY.map((card, index) => (
              <div key={card.title} className="about-card" style={{
                backgroundColor: 'var(--color-bg-alt)',
                borderRadius: 'var(--radius-xl)',
                marginBottom: index < METHODOLOGY.length - 1 ? 'var(--space-4)' : undefined,
              }}>
                <h3 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--font-semibold)',
                  marginBottom: 'var(--space-3)',
                  color: 'var(--color-text)',
                }}>
                  {card.title}
                </h3>
                {card.paragraphs.map((text, i) => (
                  <p key={i} style={{
                    color: 'var(--color-text-light)',
                    lineHeight: 'var(--leading-relaxed)',
                    marginTop: i > 0 ? 'var(--space-3)' : undefined,
                  }}>
                    {getText({ en: text, hy: text })}
                  </p>
                ))}
              </div>
            ))}
          </section>

          {/* Team: who is behind the project; the biographies have their own page */}
          <section className="about-section" id="team">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              Research Team
            </h2>
            <ul className="team-roster">
              {teamData.members.map((m) => (
                <li key={m.id}>
                  <Link to={`/about/team#${m.id}`}>
                    <img src={m.photo} alt="" width={56} height={56} loading="lazy" />
                    <span>{m.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/about/team" className="team-roster-more">Read the team's biographies</Link>
          </section>

          {/* Partners */}
          <section className="about-section">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Project Partners', hy: 'Project Partners' })}
            </h2>
            <p style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
              marginBottom: 'var(--space-6)',
            }}>
              {getText({
                en: `This project is a collaborative effort between several academic institutions
                and research organizations dedicated to the study and preservation of Armenian cultural heritage.`,
                hy: `This project is a collaborative effort between several academic institutions
                and research organizations dedicated to the study and preservation of Armenian cultural heritage.`,
              })}
            </p>
            <PartnerLogos />
            <Contributors />
          </section>

          {/* Contact */}
          <section className="about-section">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Contact Us', hy: 'Contact Us' })}
            </h2>
            <p style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
              marginBottom: 'var(--space-4)',
            }}>
              {getText({
                en: `We welcome inquiries, feedback, and collaboration proposals. Please reach out at phynas@gmail.com.`,
                hy: `We welcome inquiries, feedback, and collaboration proposals. Please reach out at phynas@gmail.com.`,
              })}
            </p>
            <div className="about-contact-card" style={{
              backgroundColor: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-xl)',
            }}>
              <div className="about-contact-row">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" style={{ flexShrink: 0 }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <a href="mailto:phynas@gmail.com" style={{ color: 'var(--color-primary)' }}>
                  phynas@gmail.com
                </a>
              </div>
            </div>
          </section>

          {/* Data, identifiers and citation */}
          <section className="about-section" id="data">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Data, identifiers and citation', hy: 'Տվյալներ, նույնացուցիչներ և հղում' })}
            </h2>
            <ul style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
              paddingLeft: '1.2em',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              overflowWrap: 'anywhere',   // a long address wraps instead of widening the page on a phone
              gap: 'var(--space-2)',
            }}>
              <li>
                Every record has a permanent identifier (e.g. <code>ART0042</code>, <code>DHV5_0042</code>) and a
                permanent address, <code>armenianepigraphy.com/inscriptions/&lt;identifier&gt;</code>. Identifiers are
                never renumbered or reused: a renamed record keeps answering at its old identifier, and a withdrawn one
                keeps its identifier reserved.
              </li>
              <li>
                Each record page gives a suggested citation, the date the record was last revised, and its
                TEI/EpiDoc file (<code>/inscriptions/&lt;identifier&gt;.xml</code>).
              </li>
              <li>
                <a href={api.getTeiCorpusUrl()} style={{ color: 'var(--color-primary)' }}>Download the whole corpus</a>{' '}
                as TEI/EpiDoc (a zip with one file per record, a manifest, the licence and a citation file).
              </li>
            </ul>
          </section>

          {/* Licensing */}
          <section>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 'var(--font-bold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Licensing', hy: 'Licensing' })}
            </h2>
            <p style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
            }}>
              {getText({
                en: `The content of this database is made available under the Creative Commons
                Attribution-NonCommercial-ShareAlike 4.0 International License (CC BY-NC-SA 4.0).
                This means you are free to share and adapt the material for non-commercial purposes,
                as long as you give appropriate credit and distribute any derivative works under the same license.`,
                hy: `The content of this database is made available under the Creative Commons
                Attribution-NonCommercial-ShareAlike 4.0 International License (CC BY-NC-SA 4.0).
                This means you are free to share and adapt the material for non-commercial purposes,
                as long as you give appropriate credit and distribute any derivative works under the same license.`,
              })}
            </p>
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-4)',
                color: 'var(--color-primary)',
              }}
            >
              {getText({ en: 'View License Details', hy: 'View License Details' })}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
              </svg>
            </a>
          </section>
        </div>
      </Container>
    </div>
  );
}

export default AboutPage;
