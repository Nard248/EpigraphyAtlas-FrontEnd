import { useLocalizedText } from '../../context/LanguageContext';
import type { ApiMonumentListItem, ApiSubMonumentListItem } from '../../api';
import './MonumentContext.css';

interface MonumentContextProps {
  monument: ApiMonumentListItem | null;
  submonument?: ApiSubMonumentListItem | null;
  locationDisplay: string;
}

export function MonumentContext({
  monument,
  submonument,
  locationDisplay,
}: MonumentContextProps) {
  const getText = useLocalizedText();

  if (!monument && !locationDisplay) return null;

  const monumentName = monument
    ? getText({ en: monument.name_en, hy: monument.name_hy })
    : null;
  const submonumentName = submonument
    ? getText({ en: submonument.name_en, hy: submonument.name_hy })
    : null;

  return (
    <div className="monument-context">
      {/* Location breadcrumb from backend */}
      {locationDisplay && (
        <div className="monument-context-location">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{locationDisplay}</span>
        </div>
      )}

      {/* Monument + submonument detail */}
      {monument && (
        <div className="monument-context-detail">
          {monument.monument_type_en && (
            <span className="monument-type-badge">
              {monument.monument_type_en}
            </span>
          )}
          {monumentName && (
            <span className="monument-name">{monumentName}</span>
          )}
          {submonumentName && (
            <>
              <span className="monument-separator">/</span>
              <span className="submonument-name">{submonumentName}</span>
              {submonument?.submonument_type_en && (
                <span className="submonument-type">
                  ({submonument.submonument_type_en})
                </span>
              )}
            </>
          )}
          {monument.place_name && (
            <span className="monument-place">{monument.place_name}</span>
          )}
        </div>
      )}
    </div>
  );
}
