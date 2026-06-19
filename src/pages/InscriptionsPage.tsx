import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useInscriptionsQuery, useAuthorityDataQuery } from '../hooks/queries';
import type { ApiInscriptionFilters } from '../api';
import './InscriptionsPage.css';

type ViewMode = 'cards' | 'table';

export function InscriptionsPage() {
  const getText = useLocalizedText();
  const isSmallPhone = useMediaQuery('(max-width: 480px)');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<ApiInscriptionFilters>({});
  const [currentPage, setPage] = useState(1);

  // Force cards view on small phones (table is unwieldy even when swipeable)
  const effectiveViewMode: ViewMode = isSmallPhone ? 'cards' : viewMode;

  const {
    data: inscriptionsData,
    isLoading: loading,
    error: queryError,
  } = useInscriptionsQuery({ ...filters, page: currentPage });

  const inscriptions = inscriptionsData?.results ?? [];
  const totalCount = inscriptionsData?.count ?? 0;
  const totalPages = Math.ceil(totalCount / 50);
  const error = queryError?.message ?? null;

  const { data: authorityData, loading: authorityLoading } = useAuthorityDataQuery();

  const handleFilterChange = (key: keyof ApiInscriptionFilters, value: string | number | undefined) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      if (value === '' || value === undefined) {
        delete newFilters[key];
      } else {
        (newFilters as Record<string, unknown>)[key] = value;
      }
      return newFilters;
    });
  };

  const resetFilters = () => {
    setFilters({});
  };

  return (
    <div className="inscriptions-page">
      <PageHeader
        title={getText({ en: 'Inscriptions', hy: 'Inscriptions' })}
        subtitle={getText({
          en: `Browse ${totalCount} inscriptions from Artsakh`,
          hy: `Browse ${totalCount} inscriptions from Artsakh`,
        })}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Home' }), to: '/' },
          { label: getText({ en: 'Inscriptions', hy: 'Inscriptions' }) },
        ]}
        actions={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button
              className="inscriptions-view-toggle"
              onClick={() => setViewMode('cards')}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                backgroundColor: effectiveViewMode === 'cards' ? 'var(--color-primary)' : 'var(--color-bg-card)',
                color: effectiveViewMode === 'cards' ? 'var(--color-text-inverse)' : 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
              }}
              title="Card view"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
              </svg>
            </button>
            <button
              className="inscriptions-view-toggle"
              onClick={() => setViewMode('table')}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                backgroundColor: effectiveViewMode === 'table' ? 'var(--color-primary)' : 'var(--color-bg-card)',
                color: effectiveViewMode === 'table' ? 'var(--color-text-inverse)' : 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
              }}
              title="Table view"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>
          </div>
        }
      />

      <Container>
        <div className="inscriptions-layout">
          {/* Filters Sidebar */}
          <aside className="inscriptions-filters">
            {/* Mobile-only toggle */}
            <button
              type="button"
              className="inscriptions-filters-toggle"
              onClick={() => setFiltersOpen(open => !open)}
              aria-expanded={filtersOpen}
            >
              <span>{getText({ en: 'Filters', hy: 'Filters' })}</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ transform: filtersOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--transition-fast)' }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <div className={`inscriptions-filter-body${filtersOpen ? ' is-open' : ''}`}>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--font-semibold)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text)',
            }}>
              {getText({ en: 'Filters', hy: 'Filters' })}
            </h3>

            {/* Search */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Search', hy: 'Search' })}
              </label>
              <input
                type="search"
                placeholder={getText({ en: 'Search inscriptions...', hy: 'Search inscriptions...' })}
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value || undefined)}
                style={{ width: '100%' }}
              />
            </div>

            {/* Object Type */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Object Type', hy: 'Object Type' })}
              </label>
              <select
                value={filters.object_type__xml_id || ''}
                onChange={(e) => handleFilterChange('object_type__xml_id', e.target.value || undefined)}
                disabled={authorityLoading}
                style={{ width: '100%' }}
              >
                <option value="">{getText({ en: 'All Types', hy: 'All Types' })}</option>
                {authorityData.objectTypes.map((type) => (
                  <option key={type.xml_id} value={type.xml_id}>
                    {type.name_en || type.name_hy}
                  </option>
                ))}
              </select>
            </div>

            {/* Inscription Type */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Inscription Type', hy: 'Inscription Type' })}
              </label>
              <select
                value={filters.inscription_type__xml_id || ''}
                onChange={(e) => handleFilterChange('inscription_type__xml_id', e.target.value || undefined)}
                disabled={authorityLoading}
                style={{ width: '100%' }}
              >
                <option value="">{getText({ en: 'All Types', hy: 'All Types' })}</option>
                {authorityData.inscriptionTypes.map((type) => (
                  <option key={type.xml_id} value={type.xml_id}>
                    {type.name_en || type.name_hy}
                  </option>
                ))}
              </select>
            </div>

            {/* Place/Site */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Site', hy: 'Site' })}
              </label>
              <select
                value={filters.monument__xml_id || ''}
                onChange={(e) => handleFilterChange('monument__xml_id', e.target.value || undefined)}
                disabled={authorityLoading}
                style={{ width: '100%' }}
              >
                <option value="">{getText({ en: 'All Sites', hy: 'All Sites' })}</option>
                {authorityData.places.map((place) => (
                  <option key={place.xml_id} value={place.xml_id}>
                    {place.name_en || place.name_hy}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range (Gregorian CE) */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Date Range (CE)', hy: 'Date Range (CE)' })}
              </label>
              <p style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-muted)',
                margin: '0 0 var(--space-2)',
              }}>
                {getText({
                  en: 'Gregorian year — from the earliest up to the latest',
                  hy: 'Gregorian year — from the earliest up to the latest',
                })}
              </p>
              <div className="inscriptions-date-row">
                <input
                  type="number"
                  className="inscriptions-date-input"
                  placeholder={getText({ en: 'From year', hy: 'From year' })}
                  aria-label={getText({ en: 'From year (CE)', hy: 'From year (CE)' })}
                  value={filters.date_gregorian_int__gte || ''}
                  onChange={(e) => handleFilterChange('date_gregorian_int__gte', e.target.value ? parseInt(e.target.value) : undefined)}
                />
                <span style={{ color: 'var(--color-text-muted)' }}>–</span>
                <input
                  type="number"
                  className="inscriptions-date-input"
                  placeholder={getText({ en: 'Up to year', hy: 'Up to year' })}
                  aria-label={getText({ en: 'Up to year (CE)', hy: 'Up to year (CE)' })}
                  value={filters.date_gregorian_int__lte || ''}
                  onChange={(e) => handleFilterChange('date_gregorian_int__lte', e.target.value ? parseInt(e.target.value) : undefined)}
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={resetFilters}
              style={{
                width: '100%',
                padding: 'var(--space-2) var(--space-4)',
                backgroundColor: 'transparent',
                color: 'var(--color-text-muted)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontSize: 'var(--text-sm)',
              }}
            >
              {getText({ en: 'Reset Filters', hy: 'Reset Filters' })}
            </button>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            {/* Loading State */}
            {loading && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-12)',
              }}>
                <div className="animate-spin" style={{
                  width: '32px',
                  height: '32px',
                  border: '3px solid var(--color-border)',
                  borderTopColor: 'var(--color-primary)',
                  borderRadius: '50%',
                }} />
              </div>
            )}

            {/* Error State */}
            {error && (
              <div style={{
                padding: 'var(--space-6)',
                backgroundColor: 'var(--color-error-light)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--color-error)',
                textAlign: 'center',
              }}>
                {error}
              </div>
            )}

            {/* Card View */}
            {!loading && !error && effectiveViewMode === 'cards' && (
              <div className="inscriptions-cards">
                {inscriptions.map((inscription) => (
                  <Link
                    key={inscription.id}
                    to={`/inscriptions/${inscription.id}`}
                    style={{
                      display: 'block',
                      backgroundColor: 'var(--color-bg-card)',
                      borderRadius: 'var(--radius-lg)',
                      overflow: 'hidden',
                      textDecoration: 'none',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                    }}
                  >
                    <div style={{
                      aspectRatio: '16/10',
                      backgroundColor: 'var(--color-bg-alt)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {inscription.thumbnail ? (
                        <img
                          src={inscription.thumbnail}
                          alt={inscription.xml_id}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-border-dark)" strokeWidth="1">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <path d="M3 9h18M9 21V9" />
                        </svg>
                      )}
                    </div>
                    <div style={{ padding: 'var(--space-4)' }}>
                      <h3 style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'var(--text-base)',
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
                      }} className="line-clamp-2">
                        {inscription.title_en || inscription.title_hy || 'Untitled'}
                      </p>
                      <div style={{
                        display: 'flex',
                        gap: 'var(--space-2)',
                        flexWrap: 'wrap',
                      }}>
                        {inscription.display_date && (
                          <span style={{
                            fontSize: 'var(--text-xs)',
                            padding: 'var(--space-1) var(--space-2)',
                            backgroundColor: 'var(--color-bg-alt)',
                            borderRadius: 'var(--radius-default)',
                            color: 'var(--color-text-muted)',
                          }}>
                            {inscription.display_date}
                          </span>
                        )}
                        {inscription.object_type_name && (
                          <span style={{
                            fontSize: 'var(--text-xs)',
                            padding: 'var(--space-1) var(--space-2)',
                            backgroundColor: 'var(--color-primary-50)',
                            borderRadius: 'var(--radius-default)',
                            color: 'var(--color-primary)',
                          }}>
                            {inscription.object_type_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Table View */}
            {!loading && !error && effectiveViewMode === 'table' && (
              <div className="inscriptions-table-wrap">
                <table style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>{getText({ en: 'ID', hy: 'ID' })}</th>
                      <th>{getText({ en: 'Title', hy: 'Title' })}</th>
                      <th>{getText({ en: 'Date', hy: 'Date' })}</th>
                      <th>{getText({ en: 'Place', hy: 'Place' })}</th>
                      <th>{getText({ en: 'Type', hy: 'Type' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inscriptions.map((inscription) => (
                      <tr key={inscription.id}>
                        <td>
                          <Link
                            to={`/inscriptions/${inscription.id}`}
                            style={{
                              color: 'var(--color-primary)',
                              fontWeight: 'var(--font-medium)',
                            }}
                          >
                            {inscription.xml_id}
                          </Link>
                        </td>
                        <td className="truncate" style={{ maxWidth: '300px' }}>
                          {inscription.title_en || inscription.title_hy || '—'}
                        </td>
                        <td>{inscription.display_date || '—'}</td>
                        <td>{inscription.place_name || '—'}</td>
                        <td>{inscription.object_type_name || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-6)',
              }}>
                <button
                  className="inscriptions-page-btn"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    backgroundColor: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    opacity: currentPage === 1 ? 0.5 : 1,
                  }}
                >
                  {getText({ en: 'Previous', hy: 'Previous' })}
                </button>
                <span style={{
                  padding: 'var(--space-2) var(--space-3)',
                  color: 'var(--color-text-muted)',
                }}>
                  {currentPage} / {totalPages}
                </span>
                <button
                  className="inscriptions-page-btn"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    backgroundColor: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    opacity: currentPage === totalPages ? 0.5 : 1,
                  }}
                >
                  {getText({ en: 'Next', hy: 'Next' })}
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && inscriptions.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: 'var(--space-12)',
                color: 'var(--color-text-muted)',
              }}>
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  style={{ margin: '0 auto var(--space-4)' }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <p>{getText({ en: 'No inscriptions found', hy: 'No inscriptions found' })}</p>
              </div>
            )}
          </main>
        </div>
      </Container>
    </div>
  );
}

export default InscriptionsPage;
