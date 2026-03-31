import { useLanguage } from '../../context/LanguageContext';
import type { Language } from '../../types';
import './Header.css';

export function Header() {
  const { t, language, setLanguage } = useLanguage();

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="32" height="32" rx="6" fill="#2563eb" />
            <path
              d="M16 6L10 12H14V20H10L16 26L22 20H18V12H22L16 6Z"
              fill="white"
            />
          </svg>
        </div>
        <div className="header-title">
          <h1>{t('app.title')}</h1>
          <p className="subtitle">{t('app.subtitle')}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="language-switcher">
          <button
            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('en')}
          >
            EN
          </button>
          <button
            className={`lang-btn ${language === 'hy' ? 'active' : ''}`}
            onClick={() => handleLanguageChange('hy')}
          >
            HY
          </button>
        </div>
        <button className="about-btn">{t('nav.about')}</button>
      </div>
    </header>
  );
}
