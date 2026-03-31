import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Language } from '../types';
import enTranslations from '../i18n/en.json';
import hyTranslations from '../i18n/hy.json';

type TranslationKey = string;
type Translations = typeof enTranslations;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  translations: Translations;
}

const translations: Record<Language, Translations> = {
  en: enTranslations,
  hy: hyTranslations as Translations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
  defaultLanguage?: Language;
}

export function LanguageProvider({ children, defaultLanguage = 'en' }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);

  // Get nested translation by dot-notation key (e.g., "filters.title")
  const t = useCallback((key: TranslationKey): string => {
    const keys = key.split('.');
    let result: unknown = translations[language];

    for (const k of keys) {
      if (result && typeof result === 'object' && k in result) {
        result = (result as Record<string, unknown>)[k];
      } else {
        // Return key if translation not found
        return key;
      }
    }

    return typeof result === 'string' ? result : key;
  }, [language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    translations: translations[language],
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Helper hook to get text in current language from BilingualText
export function useLocalizedText() {
  const { language } = useLanguage();

  return useCallback(<T extends { en: string; hy: string }>(text: T | undefined): string => {
    if (!text) return '';
    return text[language] || text.en || '';
  }, [language]);
}
