import { Link } from 'react-router-dom';
import type { ApiInscriptionDetail } from '../../api';
import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import { ImageGallery } from './ImageGallery';
import { MonumentContext } from './MonumentContext';
import { InscriptionTextTabs } from './InscriptionTextTabs';
import { PrecisionIndicator } from '../Map/PrecisionIndicator';
import { mapApiImageToInscriptionImage } from '../../utils/mappers';
import { determineCoordinatePrecision } from '../../utils/coordinates';
import './InscriptionPanel.css';
import { inscriptionPath } from '../../utils/permalink';

interface InscriptionPanelProps {
  inscription: ApiInscriptionDetail | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
}

export function InscriptionPanel({
  inscription,
  loading = false,
  error = null,
  onClose,
}: InscriptionPanelProps) {
  const { t } = useLanguage();
  const getText = useLocalizedText();

  if (loading) {
    return (
      <div className="inscription-panel">
        <div className="panel-header">
          <div className="panel-header-content">
            <div className="loading-placeholder" style={{ width: '60px', height: '20px' }} />
            <div className="loading-placeholder" style={{ width: '200px', height: '24px', marginTop: '8px' }} />
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('panel.close')}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
            </svg>
          </button>
        </div>
        <div className="panel-content">
          <div className="panel-loading">
            <div className="loading-spinner" />
            <p>Loading inscription details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="inscription-panel">
        <div className="panel-header">
          <div className="panel-header-content">
            <span className="panel-id">Error</span>
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('panel.close')}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
            </svg>
          </button>
        </div>
        <div className="panel-content">
          <div className="panel-error">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p>Failed to load inscription details</p>
            <p className="error-detail">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!inscription) {
    return null;
  }

  const images = inscription.images.map(mapApiImageToInscriptionImage);
  const title = getText({ en: inscription.title_en, hy: inscription.title_hy });
  const commentary = getText({
    en: inscription.commentary_en,
    hy: inscription.commentary_hy,
  });

  const coordinatePrecision = determineCoordinatePrecision(inscription);
  const hasDimensions = inscription.dimensions_h || inscription.dimensions_w || inscription.dimensions_d;
  const hasText = inscription.edition_html || inscription.edition_interpretive ||
    inscription.edition_diplomatic || inscription.translation_en || inscription.translation_hy;

  return (
    <div className="inscription-panel">
      <div className="panel-header">
        <div className="panel-header-content">
          <span className="panel-id">{inscription.xml_id}</span>
          <h2>{title}</h2>
        </div>
        <button className="close-btn" onClick={onClose} aria-label={t('panel.close')}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
          </svg>
        </button>
      </div>

      <div className="panel-content">
        {/* Monument Context */}
        <MonumentContext
          monument={inscription.monument_detail}
          submonument={inscription.submonument_detail}
          locationDisplay={inscription.location_display}
        />

        {/* Image Gallery */}
        <ImageGallery images={images} />

        {/* Metadata Grid */}
        <div className="metadata-grid">
          <div className="metadata-item">
            <span className="metadata-label">{t('panel.date')}</span>
            <span className="metadata-value">
              {inscription.display_date || 'Unknown'}
              {inscription.date_armenian && (
                <span className="metadata-sub"> ({inscription.date_armenian})</span>
              )}
            </span>
          </div>

          {inscription.inscription_types_detail.length > 0 && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.type')}</span>
              <span className="metadata-value">
                {inscription.inscription_types_detail.map((it) =>
                  getText({ en: it.name_en, hy: it.name_hy })
                ).join(', ')}
              </span>
            </div>
          )}

          {inscription.object_type_detail && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.objectType')}</span>
              <span className="metadata-value">
                {getText({
                  en: inscription.object_type_detail.name_en,
                  hy: inscription.object_type_detail.name_hy,
                })}
              </span>
            </div>
          )}

          {inscription.material_detail && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.material')}</span>
              <span className="metadata-value">
                {getText({
                  en: inscription.material_detail.name_en,
                  hy: inscription.material_detail.name_hy,
                })}
              </span>
            </div>
          )}

          {inscription.technique_detail && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.technique')}</span>
              <span className="metadata-value">
                {getText({
                  en: inscription.technique_detail.name_en,
                  hy: inscription.technique_detail.name_hy,
                })}
              </span>
            </div>
          )}

          {inscription.condition_detail && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.condition')}</span>
              <span className="metadata-value">
                {getText({
                  en: inscription.condition_detail.name_en,
                  hy: inscription.condition_detail.name_hy,
                })}
              </span>
            </div>
          )}

          {inscription.scripts_detail.length > 0 && (
            <div className="metadata-item">
              <span className="metadata-label">{t('panel.script')}</span>
              <span className="metadata-value">
                {inscription.scripts_detail.map((s) =>
                  getText({ en: s.name_en, hy: s.name_hy })
                ).join(', ')}
              </span>
            </div>
          )}

          {hasDimensions && (
            <div className="metadata-item">
              <span className="metadata-label">Dimensions</span>
              <span className="metadata-value metadata-dimensions">
                {[
                  inscription.dimensions_h && `H: ${inscription.dimensions_h}`,
                  inscription.dimensions_w && `W: ${inscription.dimensions_w}`,
                  inscription.dimensions_d && `D: ${inscription.dimensions_d}`,
                ].filter(Boolean).join(' / ')}
                {inscription.line_count && ` (${inscription.line_count} lines)`}
              </span>
            </div>
          )}

          {/* Coordinate precision */}
          <div className="metadata-item">
            <span className="metadata-label">Coordinates</span>
            <span className="metadata-value">
              <PrecisionIndicator precision={coordinatePrecision} />
            </span>
          </div>
        </div>

        {/* Text editions & translations */}
        {hasText && (
          <InscriptionTextTabs
            editionHtml={inscription.edition_html}
            editionDiplomatic={inscription.edition_diplomatic}
            editionInterpretive={inscription.edition_interpretive}
            translationEn={inscription.translation_en}
            translationHy={inscription.translation_hy}
          />
        )}

        {/* Commentary */}
        {commentary && (
          <div className="section">
            <h3>{t('panel.commentary')}</h3>
            <p className="commentary-text">{commentary}</p>
          </div>
        )}

        {/* Bibliography */}
        {inscription.bibliography_citations.length > 0 && (
          <div className="section">
            <h3>{t('panel.bibliography')}</h3>
            <ul className="bibliography-list">
              {inscription.bibliography_citations.map((cit) => (
                <li key={cit.id}>
                  {cit.bibliography_detail.author && (
                    <span className="bib-author">{cit.bibliography_detail.author}. </span>
                  )}
                  {cit.bibliography_detail.title && (
                    <em className="bib-title">{cit.bibliography_detail.title}</em>
                  )}
                  {cit.bibliography_detail.date_published && (
                    <span className="bib-date"> ({cit.bibliography_detail.date_published})</span>
                  )}
                  {cit.cited_page && (
                    <span className="bib-page">, {cit.cited_page}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* View full detail link */}
        <div className="panel-footer">
          <Link
            to={inscriptionPath(inscription.xml_id)}
            className="view-full-detail-link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            View full detail page
          </Link>
        </div>
      </div>
    </div>
  );
}
