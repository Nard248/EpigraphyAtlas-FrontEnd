import { Link } from 'react-router-dom';
import { Container } from './Container';
import './PageHeader.css';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export function PageHeader({ title, subtitle, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <div className="page-header" style={{
      backgroundColor: 'var(--color-bg-alt)',
      borderBottom: '1px solid var(--color-border)',
      paddingTop: 'var(--space-6)',
      paddingBottom: 'var(--space-6)',
    }}>
      <Container>
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            className="breadcrumbs"
            aria-label="Breadcrumb"
            style={{
              marginBottom: 'var(--space-3)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <ol style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              rowGap: 'var(--space-1)',
              listStyle: 'none',
              padding: 0,
              margin: 0,
            }}>
              {breadcrumbs.map((item, index) => (
                <li
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                  }}
                >
                  {index > 0 && (
                    <span style={{ color: 'var(--color-text-muted)' }}>/</span>
                  )}
                  {item.to ? (
                    <Link
                      to={item.to}
                      style={{
                        color: 'var(--color-text-muted)',
                        textDecoration: 'none',
                      }}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span style={{ color: 'var(--color-text)' }}>
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Header content */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 'var(--space-4)',
        }}>
          <div>
            <h1 className="page-header__title" style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 'var(--font-bold)',
              color: 'var(--color-text)',
              marginBottom: subtitle ? 'var(--space-2)' : 0,
            }}>
              {title}
            </h1>
            {subtitle && (
              <p className="page-header__subtitle" style={{
                color: 'var(--color-text-muted)',
              }}>
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="page-header__actions" style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
            }}>
              {actions}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}

export default PageHeader;
