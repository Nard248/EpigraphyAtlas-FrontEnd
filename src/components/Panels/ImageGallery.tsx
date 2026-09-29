import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Reset gallery state when a different image set arrives (e.g. the map
  // panel switching inscriptions). The prop may be a freshly-mapped array on
  // every render, so compare by content, not by reference.
  const imagesKey = images.map((img) => img.url).join('|');
  const [prevImagesKey, setPrevImagesKey] = useState(imagesKey);
  if (imagesKey !== prevImagesKey) {
    setPrevImagesKey(imagesKey);
    setSelectedIndex(0);
    setImageError(new Set());
    setLightboxOpen(false);
  }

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

  const currentImage = images[Math.min(selectedIndex, images.length - 1)];
  const hasError = imageError.has(selectedIndex);
  const captionText = getText(currentImage.caption);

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
          <>
            <img
              src={currentImage.mediumUrl || currentImage.url}
              srcSet={
                currentImage.thumbnailUrl && currentImage.mediumUrl
                  ? `${currentImage.thumbnailUrl} 256w, ${currentImage.mediumUrl} 1024w`
                  : undefined
              }
              sizes="(max-width: 600px) 256px, 1024px"
              loading="lazy"
              alt={captionText || `Inscription image ${selectedIndex + 1}`}
              onError={handleImageError}
              onClick={() => setLightboxOpen(true)}
              // thumbnailUrl/mediumUrl are already re-encoded upright and carry no EXIF; this
              // only matters on the rare fallback to the raw original (see the flag's docstring)
              style={currentImage.ignoreExifOrientation ? { imageOrientation: 'none' } : undefined}
            />
            <button
              type="button"
              className="gallery-expand-btn"
              onClick={() => setLightboxOpen(true)}
              aria-label={getText({ en: 'View full image', hy: 'View full image' })}
              title={getText({ en: 'View full image', hy: 'View full image' })}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {captionText && (
        <p className="gallery-caption">{captionText}</p>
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
                style={image.ignoreExifOrientation ? { imageOrientation: 'none' } : undefined}
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          index={Math.min(selectedIndex, images.length - 1)}
          onNavigate={setSelectedIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * Fullscreen image viewer. Shows the original-resolution image letterboxed on
 * a dark backdrop, with prev/next arrows, keyboard navigation (arrows / Esc)
 * and the caption below.
 */
function ImageLightbox({
  images,
  index,
  onNavigate,
  onClose,
}: {
  images: InscriptionImage[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}) {
  const getText = useLocalizedText();
  const count = images.length;
  const current = images[index];
  // If the original fails to load (legacy storage paths), fall back to the
  // 1024px derivative rather than showing a broken image.
  const [fallback, setFallback] = useState(false);
  useEffect(() => setFallback(false), [index]);

  const backdropRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const goPrev = useCallback(() => {
    if (count > 1) onNavigate((index - 1 + count) % count);
  }, [count, index, onNavigate]);

  const goNext = useCallback(() => {
    if (count > 1) onNavigate((index + 1) % count);
  }, [count, index, onNavigate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'Tab') {
        // Focus trap: keep Tab cycling within the dialog's controls.
        const focusable = backdropRef.current?.querySelectorAll<HTMLElement>('button');
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, goPrev, goNext]);

  // Lock page scroll and manage focus while the lightbox is open: move focus
  // into the dialog on open, restore it to the trigger on close.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  const captionText = getText(current.caption);

  return (
    <div
      ref={backdropRef}
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={captionText || getText({ en: 'Image viewer', hy: 'Image viewer' })}
      onClick={onClose}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label={getText({ en: 'Close', hy: 'Close' })}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {count > 1 && (
        <button
          type="button"
          className="lightbox-nav lightbox-prev"
          onClick={(e) => { e.stopPropagation(); goPrev(); }}
          aria-label={getText({ en: 'Previous image', hy: 'Previous image' })}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}

      <figure className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img
          src={fallback && current.mediumUrl ? current.mediumUrl : current.url}
          alt={captionText || `Inscription image ${index + 1}`}
          // CORS-enabled request: browsers ignore `image-orientation: none`
          // on opaque cross-origin images; the GCS bucket allows GET from any origin.
          crossOrigin="anonymous"
          onError={() => setFallback(true)}
          // The lightbox shows the raw original, EXIF and all. Trust the tag by default (that is
          // what makes a correctly-tagged phone photo, e.g. one held in portrait, display the
          // right way up) and only override it for the specific files whose tag is known wrong.
          style={current.ignoreExifOrientation ? { imageOrientation: 'none' } : undefined}
        />
        <figcaption>
          {captionText && <span className="lightbox-caption">{captionText}</span>}
          {count > 1 && (
            <span className="lightbox-counter">{index + 1} / {count}</span>
          )}
        </figcaption>
      </figure>

      {count > 1 && (
        <button
          type="button"
          className="lightbox-nav lightbox-next"
          onClick={(e) => { e.stopPropagation(); goNext(); }}
          aria-label={getText({ en: 'Next image', hy: 'Next image' })}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}
    </div>
  );
}
