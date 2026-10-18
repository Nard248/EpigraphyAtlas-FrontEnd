import { Container, PageHeader } from '../components/Layout';
import { api } from '../api';
import { useLocalizedText } from '../context/LanguageContext';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { PartnerLogos } from '../components/Partners/PartnerLogos';
import { Contributors } from '../components/Partners/Contributors';
import '../styles/components/about.css';

export function AboutPage() {
  const getText = useLocalizedText();
  // /about/team and /about/methodology show this same page, so they share its address
  useDocumentHead({
    title: 'About the project',
    description: 'About the Artsakh Epigraphy Atlas: the project, its method, partners and licence.',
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
            <p style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
              marginBottom: 'var(--space-4)',
            }}>
              {getText({
                en: `The Artsakh Epigraphy Atlas is a comprehensive digital resource dedicated to documenting,
                preserving, and making accessible the rich epigraphic heritage of Artsakh (Nagorno-Karabakh).
                This region, home to numerous medieval Armenian monasteries, churches, and monuments, contains
                thousands of inscriptions that bear witness to centuries of Armenian cultural and religious life.`,
                hy: `The Artsakh Epigraphy Atlas is a comprehensive digital resource dedicated to documenting,
                preserving, and making accessible the rich epigraphic heritage of Artsakh (Nagorno-Karabakh).
                This region, home to numerous medieval Armenian monasteries, churches, and monuments, contains
                thousands of inscriptions that bear witness to centuries of Armenian cultural and religious life.`,
              })}
            </p>
            <p style={{
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-relaxed)',
              color: 'var(--color-text-light)',
            }}>
              {getText({
                en: `Our project combines traditional epigraphic scholarship with modern digital humanities
                methodologies, creating an interactive platform where researchers, students, and the public
                can explore these invaluable historical documents.`,
                hy: `Our project combines traditional epigraphic scholarship with modern digital humanities
                methodologies, creating an interactive platform where researchers, students, and the public
                can explore these invaluable historical documents.`,
              })}
            </p>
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
            <div className="about-card" style={{
              backgroundColor: 'var(--color-bg-alt)',
              borderRadius: 'var(--radius-xl)',
              marginBottom: 'var(--space-4)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--font-semibold)',
                marginBottom: 'var(--space-3)',
                color: 'var(--color-text)',
              }}>
                TEI/EpiDoc Encoding
              </h3>
              <p style={{
                color: 'var(--color-text-light)',
                lineHeight: 'var(--leading-relaxed)',
              }}>
                {getText({
                  en: `All inscriptions are encoded using the TEI/EpiDoc standard, an XML-based schema
                  specifically designed for epigraphic texts. This approach ensures interoperability with
                  other digital epigraphy projects and provides a rigorous framework for capturing the
                  complexities of historical inscriptions.`,
                  hy: `All inscriptions are encoded using the TEI/EpiDoc standard, an XML-based schema
                  specifically designed for epigraphic texts. This approach ensures interoperability with
                  other digital epigraphy projects and provides a rigorous framework for capturing the
                  complexities of historical inscriptions.`,
                })}
              </p>
            </div>
            <div className="about-card" style={{
              backgroundColor: 'var(--color-bg-alt)',
              borderRadius: 'var(--radius-xl)',
              marginBottom: 'var(--space-4)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--font-semibold)',
                marginBottom: 'var(--space-3)',
                color: 'var(--color-text)',
              }}>
                Documentation Standards
              </h3>
              <p style={{
                color: 'var(--color-text-light)',
                lineHeight: 'var(--leading-relaxed)',
              }}>
                {getText({
                  en: `Each inscription record includes comprehensive metadata: original text, translations
                  into modern Armenian and English, dating information (both Armenian and Gregorian calendars),
                  object classification, material and technique descriptions, condition assessments, and
                  geographic coordinates.`,
                  hy: `Each inscription record includes comprehensive metadata: original text, translations
                  into modern Armenian and English, dating information (both Armenian and Gregorian calendars),
                  object classification, material and technique descriptions, condition assessments, and
                  geographic coordinates.`,
                })}
              </p>
            </div>
            <div className="about-card" style={{
              backgroundColor: 'var(--color-bg-alt)',
              borderRadius: 'var(--radius-xl)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--font-semibold)',
                marginBottom: 'var(--space-3)',
                color: 'var(--color-text)',
              }}>
                Authority Files
              </h3>
              <p style={{
                color: 'var(--color-text-light)',
                lineHeight: 'var(--leading-relaxed)',
              }}>
                {getText({
                  en: `We maintain controlled vocabularies for places, object types, inscription types,
                  materials, scripts, and chronological periods. These authority files ensure consistency
                  across the database and facilitate advanced searching and filtering.`,
                  hy: `We maintain controlled vocabularies for places, object types, inscription types,
                  materials, scripts, and chronological periods. These authority files ensure consistency
                  across the database and facilitate advanced searching and filtering.`,
                })}
              </p>
            </div>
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
