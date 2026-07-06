import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { LineNumberedText } from './LineNumberedText';
import './InscriptionTextTabs.css';

type TabId = 'edition' | 'interpretive' | 'diplomatic' | 'translation';

interface InscriptionTextTabsProps {
  /** Server-rendered EpiDoc HTML (the preferred, fully-marked-up edition view). */
  editionHtml?: string;
  editionDiplomatic?: string;
  editionInterpretive?: string;
  translationEn?: string;
  translationHy?: string;
}

export function InscriptionTextTabs({
  editionHtml,
  editionDiplomatic,
  editionInterpretive,
  translationEn,
  translationHy,
}: InscriptionTextTabsProps) {
  const { language } = useLanguage();

  // Determine available tabs. The server-rendered EpiDoc edition leads when present.
  const tabs: { id: TabId; label: string }[] = [];
  if (editionHtml) tabs.push({ id: 'edition', label: 'Edition' });
  if (editionInterpretive) tabs.push({ id: 'interpretive', label: 'Interpretive' });
  if (editionDiplomatic) tabs.push({ id: 'diplomatic', label: 'Diplomatic' });
  if (translationEn || translationHy) tabs.push({ id: 'translation', label: 'Translation' });

  // Derive the active tab during render so it stays valid when the available
  // set changes (Prev/Next navigation or switching the selected inscription) —
  // no effect, no stale/blank tab body.
  const [selectedTab, setSelectedTab] = useState<TabId | null>(null);
  const activeTab: TabId =
    selectedTab && tabs.some((t) => t.id === selectedTab)
      ? selectedTab
      : tabs[0]?.id ?? 'edition';

  if (tabs.length === 0) return null;

  return (
    <div className="text-tabs">
      <div className="text-tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`text-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setSelectedTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="text-tabs-content">
        {activeTab === 'edition' && editionHtml && (
          // edition_html is produced server-side by the TEI renderer, which
          // HTML-escapes every text node and emits only epidoc-* spans — it is
          // not user-authored HTML.
          <div
            className="epidoc-edition-host armenian-text"
            dangerouslySetInnerHTML={{ __html: editionHtml }}
          />
        )}

        {activeTab === 'interpretive' && editionInterpretive && (
          // Interpretive editions are normalized continuous text, not a
          // line-by-line transcription — render as flowing prose (the
          // diplomatic tab keeps per-line numbering).
          <p className="text-interpretive armenian-text">
            {editionInterpretive.replace(/\s+/g, ' ').trim()}
          </p>
        )}

        {activeTab === 'diplomatic' && editionDiplomatic && (
          <LineNumberedText text={editionDiplomatic} armenian />
        )}

        {activeTab === 'translation' && (
          <div className="text-translation">
            {language === 'hy' && translationHy ? (
              <LineNumberedText text={translationHy} armenian />
            ) : translationEn ? (
              <LineNumberedText text={translationEn} />
            ) : (
              <p className="text-muted">Translation not available</p>
            )}
            {language === 'en' && translationHy && translationEn && (
              <details className="translation-other">
                <summary>Armenian translation</summary>
                <LineNumberedText text={translationHy} armenian />
              </details>
            )}
            {language === 'hy' && translationEn && translationHy && (
              <details className="translation-other">
                <summary>English translation</summary>
                <LineNumberedText text={translationEn} />
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
