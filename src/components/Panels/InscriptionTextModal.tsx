import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './InscriptionTextModal.css';

interface InscriptionTextModalProps<T extends string> {
  tabs: { id: T; label: string }[];
  activeTab: T;
  onSelectTab: (id: T) => void;
  onClose: () => void;
  /** The active tab's content, rendered by the owner so panel and modal stay in sync. */
  children: ReactNode;
}

/**
 * Full-text popup for the inscription text tabs. Centered dialog on a dimmed
 * backdrop with the tab switcher in its header, so users can flip between
 * Interpretive / Diplomatic / Translation while enlarged.
 *
 * Accessibility mirrors the ImageGallery lightbox: role="dialog" + aria-modal,
 * Escape closes, Tab is trapped within the dialog, focus moves to the close
 * button on open and returns to the trigger on close, and page scroll is
 * locked while open. Rendered via a portal to document.body so it escapes the
 * map side panel's overflow/stacking context.
 */
export function InscriptionTextModal<T extends string>({
  tabs,
  activeTab,
  onSelectTab,
  onClose,
  children,
}: InscriptionTextModalProps<T>) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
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
        } else if (!e.shiftKey && (active === last || !backdropRef.current?.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Lock page scroll and manage focus while the modal is open: move focus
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

  return createPortal(
    <div
      ref={backdropRef}
      className="text-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Full inscription text"
      onClick={onClose}
    >
      <div className="text-modal" onClick={(e) => e.stopPropagation()}>
        <div className="text-modal-header">
          <div className="text-tabs-header text-modal-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`text-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => onSelectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="text-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="text-modal-body">{children}</div>
      </div>
    </div>,
    document.body
  );
}
