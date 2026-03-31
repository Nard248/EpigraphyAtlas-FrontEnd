import { Link } from 'react-router-dom';
import { useLocalizedText } from '../../context/LanguageContext';
import '../../styles/components/footer.css';

export function Footer() {
  const getText = useLocalizedText();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-main">
        {/* Brand Section */}
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="footer-logo-icon">AE</div>
            <span className="footer-logo-text">
              {getText({ en: 'Artsakh Epigraphy Atlas', hy: 'Artsakh Epigraphy Atlas' })}
            </span>
          </div>
          <p className="footer-description">
            {getText({
              en: 'A digital collection preserving and documenting Armenian inscriptions from the historic region of Artsakh. This project aims to make epigraphic heritage accessible to researchers and the public.',
              hy: 'A digital collection preserving and documenting Armenian inscriptions from the historic region of Artsakh. This project aims to make epigraphic heritage accessible to researchers and the public.',
            })}
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-nav">
          <h4>{getText({ en: 'Quick Links', hy: 'Quick Links' })}</h4>
          <ul>
            <li>
              <Link to="/inscriptions">
                {getText({ en: 'Inscriptions', hy: 'Inscriptions' })}
              </Link>
            </li>
            <li>
              <Link to="/map">
                {getText({ en: 'Interactive Map', hy: 'Interactive Map' })}
              </Link>
            </li>
            <li>
              <Link to="/indices/places">
                {getText({ en: 'Places Index', hy: 'Places Index' })}
              </Link>
            </li>
            <li>
              <Link to="/about">
                {getText({ en: 'About Project', hy: 'About Project' })}
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources */}
        <div className="footer-nav">
          <h4>{getText({ en: 'Resources', hy: 'Resources' })}</h4>
          <ul>
            <li>
              <a href="#documentation">
                {getText({ en: 'Documentation', hy: 'Documentation' })}
              </a>
            </li>
            <li>
              <a href="#api">
                {getText({ en: 'API Access', hy: 'API Access' })}
              </a>
            </li>
            <li>
              <a href="https://epidoc.stoa.org/" target="_blank" rel="noopener noreferrer">
                {getText({ en: 'TEI/EpiDoc', hy: 'TEI/EpiDoc' })}
              </a>
            </li>
            <li>
              <a href="#download">
                {getText({ en: 'Download Data', hy: 'Download Data' })}
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-nav">
          <h4>{getText({ en: 'Contact', hy: 'Contact' })}</h4>
          <ul>
            <li>
              <a href="mailto:contact@example.edu">contact@example.edu</a>
            </li>
            <li>
              <Link to="/about/team">
                {getText({ en: 'Research Team', hy: 'Research Team' })}
              </Link>
            </li>
            <li>
              <a href="#feedback">
                {getText({ en: 'Feedback', hy: 'Feedback' })}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Partners/Logos Section */}
      <div className="footer-partners">
        <div className="footer-partners-inner">
          <div className="partner-logo-placeholder">
            University Logo 1
          </div>
          <div className="partner-logo-placeholder">
            University Logo 2
          </div>
          <div className="partner-logo-placeholder">
            Project Logo
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-copyright">
            © {currentYear} Artsakh Epigraphy Atlas. Licensed under{' '}
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY-NC-SA 4.0
            </a>
          </p>
          <div className="footer-legal">
            <a href="#privacy">
              {getText({ en: 'Privacy Policy', hy: 'Privacy Policy' })}
            </a>
            <a href="#terms">
              {getText({ en: 'Terms of Use', hy: 'Terms of Use' })}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
