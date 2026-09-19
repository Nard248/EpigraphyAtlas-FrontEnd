import { Link } from 'react-router-dom';
import { Container } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useDocumentHead } from '../hooks/useDocumentHead';

export function NotFoundPage() {
  const getText = useLocalizedText();
  useDocumentHead({ title: 'Page not found', noindex: true });

  return (
    <div style={{
      minHeight: 'calc(100vh - var(--navbar-height) - 200px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Container>
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-12)',
        }}>
          <div style={{
            fontSize: '8rem',
            fontFamily: 'var(--font-heading)',
            fontWeight: 'var(--font-bold)',
            color: 'var(--color-primary-100)',
            lineHeight: 1,
            marginBottom: 'var(--space-4)',
          }}>
            404
          </div>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--font-bold)',
            color: 'var(--color-text)',
            marginBottom: 'var(--space-3)',
          }}>
            {getText({ en: 'Page Not Found', hy: 'Page Not Found' })}
          </h1>
          <p style={{
            fontSize: 'var(--text-lg)',
            color: 'var(--color-text-muted)',
            maxWidth: '500px',
            margin: '0 auto var(--space-8)',
          }}>
            {getText({
              en: "The page you're looking for doesn't exist or has been moved. Please check the URL or navigate back to the homepage.",
              hy: "The page you're looking for doesn't exist or has been moved. Please check the URL or navigate back to the homepage.",
            })}
          </p>
          <div style={{
            display: 'flex',
            gap: 'var(--space-4)',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-6)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                fontWeight: 'var(--font-medium)',
                borderRadius: 'var(--radius-lg)',
                textDecoration: 'none',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              {getText({ en: 'Go to Homepage', hy: 'Go to Homepage' })}
            </Link>
            <Link
              to="/inscriptions"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-6)',
                backgroundColor: 'transparent',
                color: 'var(--color-primary)',
                fontWeight: 'var(--font-medium)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-primary)',
                textDecoration: 'none',
              }}
            >
              {getText({ en: 'Browse Inscriptions', hy: 'Browse Inscriptions' })}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default NotFoundPage;
