import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import '../../styles/components/navbar.css';

interface NavDropdownItem {
  label: string;
  to: string;
}

interface NavDropdownProps {
  label: string;
  items: NavDropdownItem[];
}

function NavDropdown({ label, items }: NavDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const isActive = items.some(item => location.pathname.startsWith(item.to));

  return (
    <div className={`nav-dropdown ${isOpen ? 'open' : ''}`} ref={dropdownRef}>
      <button
        className={`nav-dropdown-toggle ${isActive ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {label}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div className="nav-dropdown-menu" role="menu">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`nav-dropdown-item ${location.pathname === item.to ? 'active' : ''}`}
            role="menuitem"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const getText = useLocalizedText();
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const indicesItems = [
    { label: getText({ en: 'Places', hy: 'Places' }), to: '/indices/places' },
    { label: getText({ en: 'Object Types', hy: 'Object Types' }), to: '/indices/types' },
    { label: getText({ en: 'Chronology', hy: 'Chronology' }), to: '/indices/dates' },
  ];

  const aboutItems = [
    { label: getText({ en: 'About the Project', hy: 'About the Project' }), to: '/about' },
    { label: getText({ en: 'Team', hy: 'Team' }), to: '/about/team' },
    { label: getText({ en: 'Methodology', hy: 'Methodology' }), to: '/about/methodology' },
  ];

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="navbar-logo">AE</div>
          <span className="navbar-title">
            {getText({ en: 'Artsakh Epigraphy Atlas', hy: 'Artsakh Epigraphy Atlas' })}
          </span>
          <span className="navbar-title-short">AE Atlas</span>
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

        <div className={`navbar-nav ${mobileMenuOpen ? 'open' : ''}`}>
          <NavLink
            to="/"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            end
          >
            {getText({ en: 'Home', hy: 'Home' })}
          </NavLink>

          <NavLink
            to="/inscriptions"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {getText({ en: 'Inscriptions', hy: 'Inscriptions' })}
          </NavLink>

          <NavLink
            to="/map"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {getText({ en: 'Map', hy: 'Map' })}
          </NavLink>

          <NavDropdown
            label={getText({ en: 'Indices', hy: 'Indices' })}
            items={indicesItems}
          />

          <NavDropdown
            label={getText({ en: 'About', hy: 'About' })}
            items={aboutItems}
          />

          <div className="language-switcher">
            <button
              className={`lang-btn ${language === 'en' ? 'active' : ''}`}
              onClick={() => setLanguage('en')}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              className={`lang-btn ${language === 'hy' ? 'active' : ''}`}
              onClick={() => setLanguage('hy')}
              aria-label="Switch to Armenian"
            >
              HY
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
