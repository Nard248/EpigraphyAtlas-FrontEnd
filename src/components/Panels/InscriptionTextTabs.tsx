import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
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
          <div className="text-edition">
            <pre>{editionInterpretive}</pre>
          </div>
        )}

        {activeTab === 'diplomatic' && editionDiplomatic && (
          <div className="text-edition">
            <pre>{editionDiplomatic}</pre>
          </div>
        )}

        {activeTab === 'translation' && (
          <div className="text-translation">
            {language === 'hy' && translationHy ? (
              <p className="translation-armenian">{translationHy}</p>
            ) : translationEn ? (
              <p>{translationEn}</p>
            ) : (
              <p className="text-muted">Translation not available</p>
            )}
            {/* Show both if available and not in language-priority mode */}
            {language === 'en' && translationHy && translationEn && (
              <details className="translation-other">
                <summary>Armenian translation</summary>
                <p className="translation-armenian">{translationHy}</p>
              </details>
            )}
            {language === 'hy' && translationEn && translationHy && (
              <details className="translation-other">
                <summary>English translation</summary>
                <p>{translationEn}</p>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
