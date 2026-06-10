import { useState } from 'react';
import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import type { InscriptionImage } from '../../types';
import './ImageGallery.css';

interface ImageGalleryProps {
  images: InscriptionImage[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
  const { t } = useLanguage();
  const getText = useLocalizedText();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageError, setImageError] = useState<Set<number>>(new Set());

  if (images.length === 0) {
    return (
      <div className="image-gallery-empty">
        <div className="empty-placeholder">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="4" y="8" width="40" height="32" rx="4" stroke="currentColor" strokeWidth="2" />
            <circle cx="16" cy="20" r="4" stroke="currentColor" strokeWidth="2" />
            <path d="M4 32L16 24L24 32L36 20L44 28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p>{t('panel.noImages')}</p>
        </div>
      </div>
    );
  }

  const currentImage = images[selectedIndex];
  const hasError = imageError.has(selectedIndex);

  const handleImageError = () => {
    setImageError((prev) => new Set(prev).add(selectedIndex));
  };

  return (
    <div className="image-gallery">
      <div className="gallery-main">
        {hasError ? (
          <div className="image-placeholder">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="4" y="8" width="40" height="32" rx="4" stroke="currentColor" strokeWidth="2" />
              <circle cx="16" cy="20" r="4" stroke="currentColor" strokeWidth="2" />
              <path d="M4 32L16 24L24 32L36 20L44 28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p>Image not available</p>
          </div>
        ) : (
          <img
            src={currentImage.mediumUrl || currentImage.url}
            srcSet={
              currentImage.thumbnailUrl && currentImage.mediumUrl
                ? `${currentImage.thumbnailUrl} 256w, ${currentImage.mediumUrl} 1024w, ${currentImage.url} 4096w`
                : undefined
            }
            sizes="(max-width: 600px) 256px, (max-width: 1200px) 1024px, 100vw"
            loading="lazy"
            alt={getText(currentImage.caption)}
            onError={handleImageError}
          />
        )}
      </div>

      {currentImage.caption && (
        <p className="gallery-caption">{getText(currentImage.caption)}</p>
      )}

      {images.length > 1 && (
        <div className="gallery-thumbnails">
          {images.map((image, index) => (
            <button
              key={index}
              className={`thumbnail ${index === selectedIndex ? 'active' : ''}`}
              onClick={() => setSelectedIndex(index)}
            >
              <img
                src={image.thumbnailUrl || image.url}
                loading="lazy"
                alt={`Thumbnail ${index + 1}`}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
