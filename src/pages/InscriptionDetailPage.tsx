import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useInscriptionQuery, useInscriptionsQuery } from '../hooks/queries';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { BasisBadge, CitationPanel, EditorialSigns, ImageGallery, InscriptionTextTabs, ProvenancePanel } from '../components/Panels';
import { mapApiDetailToInscription } from '../utils/mappers';
import { inscriptionPath, mapPath } from '../utils/permalink';
import './InscriptionDetailPage.css';

/**
 * Split the stored Armenian date (e.g. "ՌՃՀԷ-1177") into its numeral letters
 * and the Armenian-calendar year, so the card can show the year on its own row.
 */
function parseArmenianDate(armenian?: string): { letters: string; year: string } | null {
  const raw = armenian?.trim();
  if (!raw) return null;
  const m = raw.match(/^(.*?)[-–—]\s*(\d+)\s*$/);
  if (m) return { letters: m[1].trim(), year: m[2] };
  if (/^\d+$/.test(raw)) return { letters: '', year: raw };
  return { letters: raw, year: '' };
}

export function InscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const getText = useLocalizedText();

  const { data: apiInscription, isLoading: loading, error: queryError } = useInscriptionQuery(id || null);
  const error = queryError?.message ?? null;

  // Map API data to our internal type
  const inscription = apiInscription ? mapApiDetailToInscription(apiInscription) : null;

  // Prev/Next navigation across the whole collection, ordered by xml_id (the API caps
  // page_size at 1000; the corpus has 657 records).
  const { data: listData } = useInscriptionsQuery({ page_size: 1000 });
  const ordered = [...(listData?.results ?? [])].sort((a, b) =>
    (a.xml_id || '').localeCompare(b.xml_id || '')
  );
  const currentIndex = apiInscription
    ? ordered.findIndex((it) => it.xml_id === apiInscription.xml_id)
    : -1;
  const prevItem = currentIndex > 0 ? ordered[currentIndex - 1] : null;
  const nextItem =
    currentIndex >= 0 && currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null;

  const location = useLocation();
  const headTitle = inscription
    ? `${inscription.xmlId}: ${getText(inscription.title).replace(/[\s.]+$/, '') || 'Inscription'}`
    : undefined;
  useDocumentHead({
    title: headTitle ?? (error ? 'Inscription not found' : undefined),
    description: inscription
      ? [getText(inscription.title), inscription.location.locationDisplay, inscription.date.displayText]
          .filter(Boolean).join(' · ')
      : undefined,
    canonicalPath: apiInscription ? inscriptionPath(apiInscription.xml_id) : undefined,
    noindex: !!error,
  });

  // One address per record: a legacy numeric id, another letter case or a former
  // identifier is replaced by the permanent one.
  if (apiInscription && id !== apiInscription.xml_id) {
    return <Navigate replace to={`${inscriptionPath(apiInscription.xml_id)}${location.search}${location.hash}`} />;
  }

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
          <div className="detail-actions">
            <PrevNextButton
              to={prevItem ? inscriptionPath(prevItem.xml_id) : null}
              label={getText({ en: 'Previous', hy: 'Previous' })}
              title={prevItem?.xml_id}
              direction="prev"
            />
            <PrevNextButton
              to={nextItem ? inscriptionPath(nextItem.xml_id) : null}
              label={getText({ en: 'Next', hy: 'Next' })}
              title={nextItem?.xml_id}
              direction="next"
            />
            <Link
              to="/inscriptions"
              className="detail-main-list-link"
              title={getText({ en: 'Back to the full list of inscriptions', hy: 'Back to the full list of inscriptions' })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-4)',
                backgroundColor: 'var(--color-primary)',
                border: '1px solid var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-text-inverse)',
                textDecoration: 'none',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              <span className="action-label">{getText({ en: 'Main List', hy: 'Main List' })}</span>
            </Link>
          </div>
        }
      />

      <Container>
        <div className="detail-grid">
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
            {(apiInscription?.edition_html || inscription.editionInterpretive || inscription.editionDiplomatic ||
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
                {apiInscription && (
                  <p style={{ marginBottom: 'var(--space-4)' }}>
                    <BasisBadge basis={apiInscription.edition_basis} />
                  </p>
                )}
                <InscriptionTextTabs
                  editionHtml={apiInscription?.edition_html}
                  editionDiplomatic={inscription.editionDiplomatic}
                  editionInterpretive={inscription.editionInterpretive}
                  translationEn={inscription.translations.en}
                  translationHy={inscription.translations.hy}
                />
                <EditorialSigns />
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

              <dl className="detail-meta">
                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Date (CE)', hy: 'Date (CE)' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.date.gregorian
                    ? `${inscription.date.gregorian} CE`
                    : inscription.date.displayText || '—'}
                </dd>

                {(() => {
                  const arm = parseArmenianDate(inscription.date.armenian);
                  if (!arm || (!arm.year && !arm.letters)) return null;
                  const armText = [arm.letters, arm.year].filter(Boolean).join(' — ');
                  return (
                    <>
                      <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                        {getText({ en: 'Armenian Year', hy: 'Armenian Year' })}
                      </dt>
                      <dd style={{ color: 'var(--color-text)' }}>
                        {armText}
                      </dd>
                    </>
                  );
                })()}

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

                <dt style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                  {getText({ en: 'Source', hy: 'Աղբյուր' })}
                </dt>
                <dd style={{ color: 'var(--color-text)' }}>
                  {inscription.source ? inscription.source.name : '—'}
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
                    to={`${mapPath(inscription.xmlId)}&lat=${inscription.coordinates.lat}&lng=${inscription.coordinates.lng}`}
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

            {apiInscription && <ProvenancePanel inscription={apiInscription} />}
            {apiInscription && <CitationPanel inscription={apiInscription} />}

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
                      overflowWrap: 'break-word',
                    }}>
                      {bib.author && <span>{bib.author}. </span>}
                      {bib.title && <em>{bib.title}</em>}
                      {bib.datePublished && <span> ({bib.datePublished})</span>}
                      {bib.citedPage && <span>, {bib.citedPage.replace(/^[\s,;]+/, '')}</span>}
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

/**
 * A Prev/Next navigation control. Renders a link when `to` is set, or a
 * disabled placeholder at the ends of the collection.
 */
function PrevNextButton({
  to,
  label,
  title,
  direction,
}: {
  to: string | null;
  label: string;
  title?: string;
  direction: 'prev' | 'next';
}) {
  const arrow =
    direction === 'prev' ? (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    ) : (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18l6-6-6-6" />
      </svg>
    );

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
    padding: 'var(--space-2) var(--space-3)',
    backgroundColor: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text)',
    textDecoration: 'none',
  } as const;

  const content = direction === 'prev' ? (
    <>{arrow}<span className="action-label">{label}</span></>
  ) : (
    <><span className="action-label">{label}</span>{arrow}</>
  );

  if (!to) {
    return (
      <span style={{ ...baseStyle, opacity: 0.4, cursor: 'not-allowed' }} aria-disabled="true">
        {content}
      </span>
    );
  }

  return (
    <Link to={to} style={baseStyle} title={title}>
      {content}
    </Link>
  );
}

export default InscriptionDetailPage;
