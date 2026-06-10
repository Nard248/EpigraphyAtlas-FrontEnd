import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { LineNumberedText } from './LineNumberedText';
import './InscriptionTextTabs.css';

type TabId = 'interpretive' | 'diplomatic' | 'translation';

interface InscriptionTextTabsProps {
  editionDiplomatic?: string;
  editionInterpretive?: string;
  translationEn?: string;
  translationHy?: string;
}

export function InscriptionTextTabs({
  editionDiplomatic,
  editionInterpretive,
  translationEn,
  translationHy,
}: InscriptionTextTabsProps) {
  const { language } = useLanguage();

  // Determine available tabs
  const tabs: { id: TabId; label: string }[] = [];
  if (editionInterpretive) tabs.push({ id: 'interpretive', label: 'Interpretive' });
  if (editionDiplomatic) tabs.push({ id: 'diplomatic', label: 'Diplomatic' });
  if (translationEn || translationHy) tabs.push({ id: 'translation', label: 'Translation' });

  const [activeTab, setActiveTab] = useState<TabId>(tabs[0]?.id ?? 'interpretive');

  if (tabs.length === 0) return null;

  return (
    <div className="text-tabs">
      <div className="text-tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`text-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="text-tabs-content">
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
