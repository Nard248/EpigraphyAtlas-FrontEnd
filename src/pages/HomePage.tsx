import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocalizedText } from '../context/LanguageContext';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { Container } from '../components/Layout';
import { useInscriptionsQuery, useAuthorityDataQuery } from '../hooks/queries';
import { MapView } from '../components/Map';
import { SearchBox } from '../components/Search';
import type { MapInscriptionPoint, MapLegendItem } from '../components/Map';
import { buildSourceStyles, colorOf } from '../utils/sourceColors';
import './HomePage.css';
import { inscriptionPath } from '../utils/permalink';

export function HomePage() {
  const getText = useLocalizedText();
  useDocumentHead({
    description: 'A digital corpus of the Armenian inscriptions of Artsakh: editions, translations, photographs and a map, with a permanent address for every record.',
    canonicalPath: '/',
  });
  const navigate = useNavigate();
  const { data: inscriptionsData } = useInscriptionsQuery({ page_size: 4 });
  const inscriptions = inscriptionsData?.results ?? [];

  // All inscriptions (with coordinates) for the map preview — the same request and the same
  // source colours as the full map, so the preview looks exactly like what "Explore the Map" opens.
  const { data: mapData, isLoading: mapLoading, error: mapError } = useInscriptionsQuery({ page_size: 1000 });
  const { data: authorityData } = useAuthorityDataQuery();
  const sourceStyles = useMemo(() => buildSourceStyles(authorityData.sources), [authorityData.sources]);
  const mapPoints = useMemo<MapInscriptionPoint[]>(() => {
    const out: MapInscriptionPoint[] = [];
    for (const ins of mapData?.results ?? []) {
      if (ins.latitude == null || ins.longitude == null) continue;
      out.push({
        id: ins.id,
        xmlId: ins.xml_id,
        lat: ins.latitude,
        lng: ins.longitude,
        title: getText({ en: ins.title_en, hy: ins.title_hy }) || ins.xml_id,
        color: colorOf(sourceStyles, ins.source_xml_id, ins.source_color),
      });
    }
    return out;
  }, [mapData, getText, sourceStyles]);
  const mapLegend = useMemo<MapLegendItem[]>(() => {
    const counts = new Map<string, number>();
    for (const ins of mapData?.results ?? []) {
      if (ins.source_xml_id) counts.set(ins.source_xml_id, (counts.get(ins.source_xml_id) ?? 0) + 1);
    }
    return sourceStyles.map((s) => ({ id: s.xmlId, name: s.name, color: s.color, count: counts.get(s.xmlId) ?? 0 }));
  }, [mapData, sourceStyles]);

  return (
    <div className="home-page">
      {/* Hero Section — darkened inscription (ART0002) background with warm earth overlay */}
      <section className="hero" style={{
        backgroundImage:
          'linear-gradient(rgba(46, 30, 17, 0.62), rgba(46, 30, 17, 0.78)), url(/images/hero-inscription.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        color: 'var(--color-text-inverse)',
        textAlign: 'center',
      }}>
        <Container>
          <h1 className="hero__title" style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 'var(--font-bold)',
            lineHeight: 'var(--leading-tight)',
            color: '#ffffff',
            textShadow: '0 2px 12px rgba(0,0,0,0.45)',
          }}>
            {getText({
              en: 'Artsakh Epigraphy Atlas',
              hy: 'Artsakh Epigraphy Atlas',
            })}
          </h1>
          <p className="hero__subtitle" style={{
            maxWidth: '700px',
            margin: '0 auto var(--space-8)',
            opacity: 0.97,
            lineHeight: 'var(--leading-relaxed)',
            color: '#ffffff',
            textShadow: '0 1px 8px rgba(0,0,0,0.5)',
          }}>
            {getText({
              en: 'Preserving the inscriptions of Armenian cultural heritage in Artsakh through digital documentation and scholarly research.',
              hy: 'Preserving the inscriptions of Armenian cultural heritage in Artsakh through digital documentation and scholarly research.',
            })}
          </p>
          {/* one search over the whole atlas; the results page is /search */}
          <div className="hero__search" style={{ maxWidth: '640px', margin: '0 auto var(--space-6)' }}>
            <SearchBox
              variant="hero"
              placeholder={getText({
                en: 'Search: Gandzasar, Վարդան, khachkar, ART0042…',
                hy: 'Որոնում՝ Գանձասար, Վարդան, խաչքար…',
              })}
              onSubmit={(q) => navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')}
            />
          </div>
          <div className="hero__actions" style={{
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
                backgroundColor: 'var(--color-sand)',
                color: 'var(--color-earth-dark)',
                fontWeight: 'var(--font-semibold)',
                fontSize: 'var(--text-lg)',
                borderRadius: 'var(--radius-lg)',
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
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
                backgroundColor: 'rgba(236, 225, 207, 0.12)',
                color: 'var(--color-text-inverse)',
                fontWeight: 'var(--font-semibold)',
                fontSize: 'var(--text-lg)',
                borderRadius: 'var(--radius-lg)',
                border: '2px solid rgba(236, 225, 207, 0.6)',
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

      {/* Interactive Map Section */}
      <section className="home-section" style={{
        backgroundColor: 'var(--color-bg-alt)',
      }}>
        <Container>
          <div style={{
            textAlign: 'center',
            marginBottom: 'var(--space-8)',
          }}>
            <h2 className="home-section-title" style={{
              fontFamily: 'var(--font-heading)',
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
                en: 'Click on circles to learn more',
                hy: 'Click on circles to learn more',
              })}
            </p>
          </div>

          <div className="home-map-preview" style={{
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--color-border)',
          }}>
            <MapView
              points={mapPoints}
              onSelect={() => navigate('/map')}
              legend={mapLegend}
              onToggleSource={(id) => navigate(id ? `/map?source=${encodeURIComponent(id)}` : '/map')}
              loading={mapLoading}
              error={mapError?.message ?? null}
              zoom={8}
              scrollWheelZoom={false}
              interactive={false}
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
      <section className="home-section">
        <Container>
          <div style={{
            textAlign: 'center',
            marginBottom: 'var(--space-10)',
          }}>
            <h2 className="home-section-title" style={{
              fontFamily: 'var(--font-heading)',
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
                en: 'Explore remarkable inscriptions from Artsakh monasteries & churches',
                hy: 'Explore remarkable inscriptions from Artsakh monasteries & churches',
              })}
            </p>
          </div>

          <div className="home-featured-grid">
            {inscriptions.slice(0, 4).map((inscription, index) => (
              <Link
                key={inscription.id}
                to={inscriptionPath(inscription.xml_id)}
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
                        // Show the whole inscription, letterboxed — never crop.
                        objectFit: 'contain',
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
      <section className="home-section" style={{
        backgroundColor: 'var(--color-bg-alt)',
      }}>
        <Container>
          <div className="home-about-grid">
            <div>
              <h2 className="home-section-title" style={{
                fontFamily: 'var(--font-heading)',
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
            <div className="home-highlights-card" style={{
              backgroundColor: 'var(--color-bg-card)',
              borderRadius: 'var(--radius-xl)',
              boxShadow: 'var(--shadow-md)',
            }}>
              <h3 className="card-title" style={{
                fontFamily: 'var(--font-heading)',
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
