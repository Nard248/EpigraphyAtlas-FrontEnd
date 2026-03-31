import { useParams, Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useInscriptionQuery } from '../hooks/queries';
import { ImageGallery, InscriptionTextTabs } from '../components/Panels';
import { mapApiDetailToInscription } from '../utils/mappers';

export function InscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const getText = useLocalizedText();

  const { data: apiInscription, isLoading: loading, error: queryError } = useInscriptionQuery(id || null);
  const error = queryError?.message ?? null;

  // Map API data to our internal type
  const inscription = apiInscription ? mapApiDetailToInscription(apiInscription) : null;

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
      }}>
        <div className="animate-spin" style={{
          width: '48px',
          height: '48px',
          border: '4px solid var(--color-border)',
          borderTopColor: 'var(--color-primary)',
          borderRadius: '50%',
        }} />
      </div>
    );
  }

  if (error || !inscription) {
    return (
      <div>
        <PageHeader
          title={getText({ en: 'Inscription Not Found', hy: 'Inscription Not Found' })}
          breadcrumbs={[
            { label: getText({ en: 'Home', hy: 'Home' }), to: '/' },
            { label: getText({ en: 'Inscriptions', hy: 'Inscriptions' }), to: '/inscriptions' },
            { label: id || 'Unknown' },
          ]}
        />
        <Container>
          <div style={{
            textAlign: 'center',
            padding: 'var(--space-12)',
            color: 'var(--color-text-muted)',
          }}>
            <p>{error || getText({ en: 'The requested inscription could not be found.', hy: 'The requested inscription could not be found.' })}</p>
            <Link
              to="/inscriptions"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-4)',
                color: 'var(--color-primary)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {getText({ en: 'Back to Inscriptions', hy: 'Back to Inscriptions' })}
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  const title = getText(inscription.title) || inscription.xmlId;

  return (
    <div className="inscription-detail-page">
      <PageHeader
        title={inscription.xmlId}
        subtitle={title}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Home' }), to: '/' },
          { label: getText({ en: 'Inscriptions', hy: 'Inscriptions' }), to: '/inscriptions' },
          { label: inscription.xmlId },
        ]}
        actions={
          <Link
            to="/inscriptions"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: 'var(--space-2) var(--space-4)',
              backgroundColor: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              textDecoration: 'none',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            {getText({ en: 'Back', hy: 'Back' })}
          </Link>
        }
      />

      <Container>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: 'var(--space-8)',
          padding: 'var(--space-8) 0',
        }}>
          {/* Left Column: Images + Text */}
          <div>
            {inscription.images.length > 0 ? (
              <div style={{
                backgroundColor: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-md)',
              }}>
                <ImageGallery images={inscription.images} />
              </div>
            ) : (
              <div style={{
                aspectRatio: '4/3',
                backgroundColor: 'var(--color-bg-alt)',
                borderRadius: 'var(--radius-xl)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <svg width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="var(--color-border-dark)" strokeWidth="1">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              </div>
            )}

            {/* Text Editions & Translations */}
            {(inscription.editionInterpretive || inscription.editionDiplomatic ||
              inscription.translations.en || inscription.translations.hy) && (
              <div style={{
                marginTop: 'var(--space-6)',
                backgroundColor: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <h3 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--font-semibold)',
                  marginBottom: 'var(--space-2)',
                  color: 'var(--color-text)',
                }}>
                  {getText({ en: 'Inscription Text', hy: 'Inscription Text' })}
                </h3>
                <InscriptionTextTabs
                  editionDiplomatic={inscription.editionDiplomatic}
                  editionInterpretive={inscription.editionInterpretive}
                  translationEn={inscription.translations.en}
                  translationHy={inscription.translations.hy}
                />
              </div>
            )}
          </div>

          {/* Right Column: Details */}
          <div>
            {/* Location Context */}
            {inscription.location.locationDisplay && (
              <div style={{
                backgroundColor: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-4) var(--space-6)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: 'var(--space-6)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" style={{ flexShrink: 0 }}>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <div>
                  <div style={{ fontWeight: 'var(--font-medium)', color: 'var(--color-text)' }}>
                    {inscription.location.locationDisplay}
                  </div>
                  {inscription.monument && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 2 }}>
                      {getText(inscription.monument.monumentType)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Metadata Card */}
            <div style={{
              backgroundColor: 'var(--color-bg-card)',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-6)',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--font-semibold)',
                marginBottom: 'var(--space-4)',
                paddingBottom: 'var(--space-3)',
                borderBottom: '1px solid var(--color-border)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Details', hy: 'Details' })}
              </h3>

              <dl style={{
                display: 'grid',
                gridTemplateColumns: '140px 1fr',
                gap: 'var(--space-3) var(--space-4)',
              }}>
                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Date', hy: 'Date' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.date.displayText || inscription.date.gregorian || '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Object Type', hy: 'Object Type' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.objectType ? getText(inscription.objectType.label) : '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Inscription Type', hy: 'Inscription Type' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.inscriptionTypes.map(it => getText(it.label)).join(', ') || '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Material', hy: 'Material' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.material ? getText(inscription.material.label) : '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Script', hy: 'Script' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.scripts.map(s => getText(s.label)).join(', ') || '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Technique', hy: 'Technique' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.technique ? getText(inscription.technique.label) : '—'}
                </dd>

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Condition', hy: 'Condition' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.condition ? getText(inscription.condition.label) : '—'}
                </dd>

                {inscription.dimensions && (
                  <>
                    <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                      {getText({ en: 'Dimensions', hy: 'Dimensions' })}
                    </dt>
                    <dd style={{ color: 'var(--color-text)', fontFamily: 'var(--font-mono, monospace)', fontSize: 'var(--text-sm)' }}>
                      {[
                        inscription.dimensions.height && `H: ${inscription.dimensions.height}`,
                        inscription.dimensions.width && `W: ${inscription.dimensions.width}`,
                        inscription.dimensions.depth && `D: ${inscription.dimensions.depth}`,
                      ].filter(Boolean).join(' / ')}
                      {inscription.dimensions.lineCount && ` (${inscription.dimensions.lineCount} lines)`}
                    </dd>
                  </>
                )}
              </dl>

              {/* Coordinates with Map Link */}
              {inscription.coordinates && (
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <Link
                    to={`/map?lat=${inscription.coordinates.lat}&lng=${inscription.coordinates.lng}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      padding: 'var(--space-2) var(--space-4)',
                      backgroundColor: 'var(--color-primary-50)',
                      color: 'var(--color-primary)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--font-medium)',
                      textDecoration: 'none',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {getText({ en: 'View on Map', hy: 'View on Map' })}
                  </Link>
                </div>
              )}
            </div>

            {/* Commentary */}
            {inscription.commentary && (
              <div style={{
                marginTop: 'var(--space-6)',
                backgroundColor: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <h3 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--font-semibold)',
                  marginBottom: 'var(--space-4)',
                  color: 'var(--color-text)',
                }}>
                  {getText({ en: 'Commentary', hy: 'Commentary' })}
                </h3>
                <p style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-relaxed)',
                  color: 'var(--color-text-light)',
                }}>
                  {getText(inscription.commentary)}
                </p>
              </div>
            )}

            {/* Bibliography */}
            {inscription.bibliography.length > 0 && (
              <div style={{
                marginTop: 'var(--space-6)',
                backgroundColor: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <h3 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--font-semibold)',
                  marginBottom: 'var(--space-4)',
                  color: 'var(--color-text)',
                }}>
                  {getText({ en: 'Bibliography', hy: 'Bibliography' })}
                </h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                  {inscription.bibliography.map((bib) => (
                    <li key={bib.id} style={{
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text)',
                      padding: 'var(--space-2) 0',
                      borderBottom: '1px solid var(--color-border)',
                      lineHeight: 'var(--leading-relaxed)',
                    }}>
                      {bib.author && <span>{bib.author}. </span>}
                      {bib.title && <em>{bib.title}</em>}
                      {bib.datePublished && <span> ({bib.datePublished})</span>}
                      {bib.citedPage && <span>, {bib.citedPage}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

export default InscriptionDetailPage;
