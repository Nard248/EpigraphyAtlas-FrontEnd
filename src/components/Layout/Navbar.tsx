import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLocalizedText } from '../../context/LanguageContext';
import '../../styles/components/navbar.css';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const getText = useLocalizedText();
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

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
            to="/search"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {getText({ en: 'Search', hy: 'Որոնում' })}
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

          {/* The indices of the corpus: places, types, chronology, names */}
          <NavLink
            to="/indices"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {getText({ en: 'Indices', hy: 'Ցանկեր' })}
          </NavLink>

          {/* What the corpus holds, how it was made, its gaps and its data model — the page a
              reviewer looks for first, so it sits in the main navigation */}
          <NavLink
            to="/about/data"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {getText({ en: 'Data', hy: 'Տվյալներ' })}
          </NavLink>

          {/* About goes straight to the page (dropdown removed for now) */}
          <NavLink
            to="/about"
            end
            className={({ isActive }) => `nav-link ${isActive || location.pathname === '/about/team' ? 'active' : ''}`}
          >
            {getText({ en: 'About', hy: 'About' })}
          </NavLink>

          {/* Language switcher hidden for now (site is English-only in this phase) */}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
