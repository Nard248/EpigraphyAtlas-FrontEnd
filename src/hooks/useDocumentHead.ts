import { useEffect } from 'react';
import { SITE_URL } from '../utils/permalink';

const SITE_NAME = 'Artsakh Epigraphy Atlas';

interface DocumentHead {
  /** Page title without the site name; omitted → the site name alone */
  title?: string;
  description?: string;
  /** Site path of the canonical address, e.g. /inscriptions/ART0042 */
  canonicalPath?: string;
  /** Pages that must stay out of search results (not-found, placeholders) */
  noindex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertCanonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href == null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * Keeps <title>, description, canonical link and robots in step with the page shown.
 * The static pages ship the same tags for crawlers; this keeps them right after in-app
 * navigation (the head of the first page loaded would otherwise stay for the whole visit).
 */
export function useDocumentHead({ title, description, canonicalPath, noindex }: DocumentHead) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    if (description) upsertMeta('name', 'description', description);
    upsertCanonical(canonicalPath ? `${SITE_URL}${canonicalPath}` : null);
    upsertMeta('name', 'robots', noindex ? 'noindex' : null);
  }, [title, description, canonicalPath, noindex]);
}
