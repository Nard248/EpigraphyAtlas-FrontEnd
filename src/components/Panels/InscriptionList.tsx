import { useEffect, useRef } from 'react';
import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import type { ApiInscriptionListItem } from '../../api';
import { colorOf, type SourceStyle } from '../../utils/sourceColors';
import './InscriptionList.css';

interface InscriptionListProps {
  inscriptions: ApiInscriptionListItem[];
  /** Source → colour table, so a list badge matches its marker on the map. */
  sourceStyles?: SourceStyle[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  loading?: boolean;
  error?: string | null;
}

export function InscriptionList({
  inscriptions,
  sourceStyles = [],
  selectedId,
  onSelect,
  loading = false,
  error = null,
}: InscriptionListProps) {
  const { t } = useLanguage();
  const getText = useLocalizedText();
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected inscription when selected from the map
  useEffect(() => {
    if (selectedId && listRef.current) {
      const selectedEl = listRef.current.querySelector(`[data-id="${selectedId}"]`);
      if (selectedEl) {
        selectedEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedId]);

  if (error) {
    return (
      <div className="inscription-list">
        <div className="list-error">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p>Failed to load inscriptions</p>
          <p className="error-detail">{error}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="inscription-list">
        <div className="list-loading">
          <div className="loading-spinner" />
          <p>Loading inscriptions...</p>
        </div>
      </div>
    );
  }

  if (inscriptions.length === 0) {
    return (
      <div className="inscription-list">
        <div className="no-results">
          <p>{t('list.noResults') || 'No inscriptions found matching your filters.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inscription-list" ref={listRef}>
      {inscriptions.map((inscription) => {
        const title = getText({
          en: inscription.title_en,
          hy: inscription.title_hy,
        });
        const hasCoords = inscription.latitude !== null;

        return (
          <button
            key={inscription.id}
            data-id={inscription.id}
            className={`inscription-item ${selectedId === inscription.id ? 'selected' : ''}`}
            onClick={() => onSelect(inscription.id)}
          >
            <div className="inscription-item-header">
              <span className="inscription-id">{inscription.xml_id}</span>
              <span className="inscription-date">{inscription.display_date || ''}</span>
            </div>
            <div className="inscription-title">{title}</div>
            <div className="inscription-meta">
              {inscription.object_type_name && (
                <span className="inscription-type">{inscription.object_type_name}</span>
              )}
              {inscription.monument_name && (
                <span className="inscription-monument">{inscription.monument_name}</span>
              )}
              {!inscription.monument_name && inscription.place_name && (
                <span className="inscription-location">{inscription.place_name}</span>
              )}
              {inscription.source_name && (
                <span className="inscription-source" title="Source">
                  <span
                    className="inscription-source-dot"
                    style={{ background: colorOf(sourceStyles, inscription.source_xml_id, inscription.source_color) }}
                    aria-hidden="true"
                  />
                  {inscription.source_name}
                </span>
              )}
              {!hasCoords && (
                <span className="inscription-no-location" title="No geographic coordinates">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <line x1="2" y1="2" x2="22" y2="22" />
                  </svg>
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
