import { Link, useNavigate } from 'react-router-dom';
import { useLocalizedText } from '../context/LanguageContext';
import { Container } from '../components/Layout';
import { useStatsQuery, useMapDataQuery, useInscriptionsQuery } from '../hooks/queries';
import { MapView } from '../components/Map';

export function HomePage() {
  const getText = useLocalizedText();
  const navigate = useNavigate();
  const { data: stats } = useStatsQuery();
  const { data: inscriptionsData } = useInscriptionsQuery({ page_size: 4 });
  const inscriptions = inscriptionsData?.results ?? [];
  const { data: mapData, isLoading: mapLoading, error: mapError } = useMapDataQuery();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" style={{
        background: 'linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)',
        color: 'var(--color-text-inverse)',
        padding: 'var(--space-20) 0',
        textAlign: 'center',
      }}>
        <Container>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--text-5xl)',
            fontWeight: 'var(--font-bold)',
            marginBottom: 'var(--space-4)',
            lineHeight: 'var(--leading-tight)',
            color: '#ffffff',
          }}>
            {getText({
              en: 'Artsakh Epigraphy Atlas',
              hy: 'Artsakh Epigraphy Atlas',
            })}
          </h1>
          <p style={{
            fontSize: 'var(--text-xl)',
            maxWidth: '700px',
            margin: '0 auto var(--space-8)',
            opacity: 0.95,
            lineHeight: 'var(--leading-relaxed)',
            color: '#ffffff',
          }}>
            {getText({
              en: 'Preserving the inscriptions of Armenian cultural heritage in Artsakh through digital documentation and scholarly research.',
              hy: 'Preserving the inscriptions of Armenian cultural heritage in Artsakh through digital documentation and scholarly research.',
            })}
          </p>
          <div style={{
            display: 'flex',
            gap: 'var(--space-4)',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <Link
              to="/inscriptions"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-6)',
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-primary-dark)',
                fontWeight: 'var(--font-semibold)',
                fontSize: 'var(--text-lg)',
                borderRadius: 'var(--radius-lg)',
                textDecoration: 'none',
                transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
              }}
            >
              {getText({ en: 'Browse Inscriptions', hy: 'Browse Inscriptions' })}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              to="/map"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-6)',
                backgroundColor: 'transparent',
                color: 'var(--color-text-inverse)',
                fontWeight: 'var(--font-semibold)',
                fontSize: 'var(--text-lg)',
                borderRadius: 'var(--radius-lg)',
                border: '2px solid rgba(255,255,255,0.3)',
                textDecoration: 'none',
                transition: 'background-color var(--transition-fast), border-color var(--transition-fast)',
              }}
            >
              {getText({ en: 'Explore Map', hy: 'Explore Map' })}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </Link>
          </div>
        </Container>
      </section>

      {/* Stats Section */}
      <section style={{
        backgroundColor: 'var(--color-bg-card)',
        padding: 'var(--space-12) 0',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <Container>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--space-8)',
            textAlign: 'center',
          }}>
            <div className="stat-item fade-in-up">
              <div style={{
                fontSize: 'var(--text-4xl)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 'var(--font-bold)',
                color: 'var(--color-primary)',
                marginBottom: 'var(--space-2)',
              }}>
                {stats?.total_inscriptions || '—'}
              </div>
              <div style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wider)',
              }}>
                {getText({ en: 'Inscriptions', hy: 'Inscriptions' })}
              </div>
            </div>

            <div className="stat-item fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div style={{
                fontSize: 'var(--text-4xl)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 'var(--font-bold)',
                color: 'var(--color-primary)',
                marginBottom: 'var(--space-2)',
              }}>
                {stats?.total_places || '—'}
              </div>
              <div style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wider)',
              }}>
                {getText({ en: 'Historic Sites', hy: 'Historic Sites' })}
              </div>
            </div>

            <div className="stat-item fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div style={{
                fontSize: 'var(--text-4xl)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 'var(--font-bold)',
                color: 'var(--color-primary)',
                marginBottom: 'var(--space-2)',
              }}>
                {stats?.by_century ? Object.keys(stats.by_century).join(', ') : '—'}
              </div>
              <div style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wider)',
              }}>
                {getText({ en: 'Year Range', hy: 'Year Range' })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Map Section */}
      <section style={{
        padding: 'var(--space-16) 0',
        backgroundColor: 'var(--color-bg-alt)',
      }}>
        <Container>
          <div style={{
            textAlign: 'center',
            marginBottom: 'var(--space-8)',
          }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-3xl)',
              fontWeight: 'var(--font-bold)',
              color: 'var(--color-text)',
              marginBottom: 'var(--space-3)',
            }}>
              {getText({ en: 'Explore the Map', hy: 'Explore the Map' })}
            </h2>
            <p style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--color-text-muted)',
              maxWidth: '600px',
              margin: '0 auto',
            }}>
              {getText({
                en: 'Discover inscriptions across historic sites in Artsakh. Click on any marker to learn more.',
                hy: 'Discover inscriptions across historic sites in Artsakh. Click on any marker to learn more.',
              })}
            </p>
          </div>

          <div style={{
            height: '500px',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--color-border)',
          }}>
            <MapView
              mapData={mapData ?? null}
              selectedId={null}
              onFeatureClick={(id) => navigate(`/inscriptions/${id}`)}
              loading={mapLoading}
              error={mapError?.message ?? null}
              zoom={8}
            />
          </div>

          <div style={{
            textAlign: 'center',
            marginTop: 'var(--space-6)',
          }}>
            <Link
              to="/map"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-6)',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                fontWeight: 'var(--font-medium)',
                borderRadius: 'var(--radius-lg)',
                textDecoration: 'none',
                transition: 'background-color var(--transition-fast)',
              }}
            >
              {getText({ en: 'Open Full Map View', hy: 'Open Full Map View' })}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
              </svg>
            </Link>
          </div>
        </Container>
      </section>

      {/* Featured Inscriptions */}
      <section style={{
        padding: 'var(--space-16) 0',
      }}>
        <Container>
          <div style={{
            textAlign: 'center',
            marginBottom: 'var(--space-10)',
          }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-3xl)',
              fontWeight: 'var(--font-bold)',
              color: 'var(--color-text)',
              marginBottom: 'var(--space-3)',
            }}>
              {getText({ en: 'Featured Inscriptions', hy: 'Featured Inscriptions' })}
            </h2>
            <p style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--color-text-muted)',
              maxWidth: '600px',
              margin: '0 auto',
            }}>
              {getText({
                en: 'Explore some of the remarkable inscriptions from monasteries and churches across Artsakh.',
                hy: 'Explore some of the remarkable inscriptions from monasteries and churches across Artsakh.',
              })}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-6)',
          }}>
            {inscriptions.slice(0, 4).map((inscription, index) => (
              <Link
                key={inscription.id}
                to={`/inscriptions/${inscription.id}`}
                style={{
                  display: 'block',
                  backgroundColor: 'var(--color-bg-card)',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm)',
                  textDecoration: 'none',
                  transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                  animation: 'fadeInUp var(--transition-slow)',
                  animationDelay: `${index * 0.1}s`,
                  animationFillMode: 'both',
                }}
                className="inscription-card-link"
              >
                <div style={{
                  aspectRatio: '4/3',
                  backgroundColor: 'var(--color-bg-alt)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {inscription.thumbnail ? (
                    <img
                      src={inscription.thumbnail}
                      alt={inscription.title_en || inscription.xml_id}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <svg
                      width="64"
                      height="64"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--color-border-dark)"
                      strokeWidth="1"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <path d="M3 9h18M9 21V9" />
                    </svg>
                  )}
                </div>
                <div style={{ padding: 'var(--space-4)' }}>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 'var(--font-semibold)',
                    color: 'var(--color-text)',
                    marginBottom: 'var(--space-1)',
                  }}>
                    {inscription.xml_id}
                  </h3>
                  <p style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                    marginBottom: 'var(--space-2)',
                  }}>
                    {inscription.title_en || inscription.title_hy || 'Untitled'}
                  </p>
                  <div style={{
                    display: 'flex',
                    gap: 'var(--space-3)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                  }}>
                    {inscription.display_date && (
                      <span>{inscription.display_date}</span>
                    )}
                    {inscription.place_name && (
                      <span>{inscription.place_name}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div style={{
            textAlign: 'center',
            marginTop: 'var(--space-10)',
          }}>
            <Link
              to="/inscriptions"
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
                transition: 'background-color var(--transition-fast)',
              }}
            >
              {getText({ en: 'View All Inscriptions', hy: 'View All Inscriptions' })}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </Container>
      </section>

      {/* About Section Preview */}
      <section style={{
        backgroundColor: 'var(--color-bg-alt)',
        padding: 'var(--space-16) 0',
      }}>
        <Container>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-10)',
            alignItems: 'center',
          }}>
            <div>
              <h2 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-3xl)',
                fontWeight: 'var(--font-bold)',
                color: 'var(--color-text)',
                marginBottom: 'var(--space-4)',
              }}>
                {getText({ en: 'About This Project', hy: 'About This Project' })}
              </h2>
              <p style={{
                fontSize: 'var(--text-lg)',
                color: 'var(--color-text-light)',
                lineHeight: 'var(--leading-relaxed)',
                marginBottom: 'var(--space-6)',
              }}>
                {getText({
                  en: 'The Artsakh Epigraphy Atlas is a comprehensive digital resource documenting Armenian inscriptions from the historic region of Artsakh. Our project combines traditional epigraphic scholarship with modern digital humanities methods to preserve and share this invaluable cultural heritage.',
                  hy: 'The Artsakh Epigraphy Atlas is a comprehensive digital resource documenting Armenian inscriptions from the historic region of Artsakh. Our project combines traditional epigraphic scholarship with modern digital humanities methods to preserve and share this invaluable cultural heritage.',
                })}
              </p>
              <Link
                to="/about"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  color: 'var(--color-primary)',
                  fontWeight: 'var(--font-medium)',
                  textDecoration: 'none',
                }}
              >
                {getText({ en: 'Learn More', hy: 'Learn More' })}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div style={{
              backgroundColor: 'var(--color-bg-card)',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-8)',
              boxShadow: 'var(--shadow-md)',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--text-xl)',
                fontWeight: 'var(--font-semibold)',
                color: 'var(--color-text)',
                marginBottom: 'var(--space-4)',
              }}>
                {getText({ en: 'Project Highlights', hy: 'Project Highlights' })}
              </h3>
              <ul style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
              }}>
                {[
                  'TEI/EpiDoc encoded inscriptions',
                  'High-resolution imagery',
                  'Bilingual translations',
                  'Geospatial mapping',
                  'Open access data',
                ].map((item, index) => (
                  <li
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-3)',
                      color: 'var(--color-text-light)',
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="var(--color-accent)"
                      stroke="none"
                    >
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

export default HomePage;
