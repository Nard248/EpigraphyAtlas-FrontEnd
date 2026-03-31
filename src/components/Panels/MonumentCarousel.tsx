import { useState } from 'react';
import { useLocalizedText } from '../../context/LanguageContext';
import type { ApiMapMonumentProperties, ApiMapMonumentInscription } from '../../api';
import './MonumentCarousel.css';

interface MonumentCarouselProps {
  monument: ApiMapMonumentProperties;
  onSelectInscription: (id: number) => void;
  onClose: () => void;
}

export function MonumentCarousel({
  monument,
  onSelectInscription,
  onClose,
}: MonumentCarouselProps) {
  const getText = useLocalizedText();
  const [currentIndex, setCurrentIndex] = useState(0);
  const inscriptions = monument.inscriptions;
  const total = inscriptions.length;

  const current: ApiMapMonumentInscription | undefined = inscriptions[currentIndex];

  const goNext = () => setCurrentIndex((i) => (i + 1) % total);
  const goPrev = () => setCurrentIndex((i) => (i - 1 + total) % total);

  const monumentName = getText({
    en: monument.monument_name_en || '',
    hy: monument.monument_name_hy || '',
  });

  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:8000';

  const getThumbnailUrl = (thumb: string | null) => {
    if (!thumb) return null;
    return thumb.startsWith('http') ? thumb : `${baseUrl}${thumb}`;
  };

  return (
    <div className="monument-carousel">
      {/* Header */}
      <div className="carousel-header">
        <div className="carousel-header-content">
          <span className="carousel-monument-type">{monument.monument_type}</span>
          <h2 className="carousel-monument-name">{monumentName}</h2>
          <p className="carousel-location">
            {monument.place_name_en}
            {monument.region_name_en ? `, ${monument.region_name_en}` : ''}
          </p>
          <span className="carousel-count">
            {monument.inscription_count} inscription{monument.inscription_count !== 1 ? 's' : ''}
          </span>
        </div>
        <button className="close-btn" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
          </svg>
        </button>
      </div>

      {/* Navigation */}
      {total > 1 && (
        <div className="carousel-nav">
          <button className="carousel-arrow" onClick={goPrev} aria-label="Previous">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <span className="carousel-position">{currentIndex + 1} / {total}</span>
          <button className="carousel-arrow" onClick={goNext} aria-label="Next">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* Current inscription card */}
      {current && (
        <div className="carousel-card">
          {current.thumbnail && (
            <div className="carousel-thumbnail">
              <img
                src={getThumbnailUrl(current.thumbnail)!}
                alt={current.title_en}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
          )}

          <div className="carousel-card-content">
            <span className="carousel-xml-id">{current.xml_id}</span>
            <h3 className="carousel-title">
              {getText({ en: current.title_en || '', hy: current.title_hy || '' })}
            </h3>

            <div className="carousel-meta">
              {current.display_date && (
                <span className="carousel-meta-item">{current.display_date}</span>
              )}
              {current.object_type_en && (
                <span className="carousel-meta-tag">{current.object_type_en}</span>
              )}
              {current.submonument_name_en && (
                <span className="carousel-meta-item">{current.submonument_name_en}</span>
              )}
            </div>

            <button
              className="carousel-view-btn"
              onClick={() => onSelectInscription(current.id)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              View full detail
            </button>
          </div>
        </div>
      )}

      {/* All inscriptions list */}
      {total > 1 && (
        <div className="carousel-list">
          <h4 className="carousel-list-title">All inscriptions</h4>
          {inscriptions.map((ins, idx) => (
            <button
              key={ins.id}
              className={`carousel-list-item ${idx === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
            >
              <span className="carousel-list-id">{ins.xml_id}</span>
              <span className="carousel-list-date">{ins.display_date}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
