import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useLocalizedText } from '../context/LanguageContext';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { useUrlFilters } from '../hooks/useUrlFilters';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  useInscriptionsQuery,
  useAuthorityDataQuery,
  usePlaceHierarchyQuery,
} from '../hooks/queries';
import { buildMonumentOptions } from '../utils/monumentOptions';
import { buildSourceStyles, colorOf } from '../utils/sourceColors';
import type { ApiInscriptionFilters } from '../api';
import './InscriptionsPage.css';
import { inscriptionPath } from '../utils/permalink';

type ViewMode = 'cards' | 'table';

export function InscriptionsPage() {
  const getText = useLocalizedText();
  useDocumentHead({
    title: 'Inscriptions',
    description: 'Every inscription in the Artsakh Epigraphy Atlas, with search and filters by place, monument, type and date.',
    canonicalPath: '/inscriptions',
  });
  const isSmallPhone = useMediaQuery('(max-width: 480px)');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Staged filtering: inputs edit `draft`; only "Apply Filters" copies it into
  // `filters` (which drives the query) — see feedback item 3. Applying or
  // resetting also returns to page 1, so a narrowed result set can never be
  // asked for an out-of-range page (which the API answers with a 404).
  // The applied filters and the page live in the address: a filtered view can be linked,
  // and moving to the map keeps it (see useUrlFilters).
  const { filters, page: currentPage, setFilters, setPage, clear, linkWithFilters } = useUrlFilters();
  const [draft, setDraft] = useState<ApiInscriptionFilters>(filters);
  const appliedKey = JSON.stringify(filters);
  const [lastApplied, setLastApplied] = useState(appliedKey);
  if (appliedKey !== lastApplied) {          // the address changed (Back, or a link): resync
    setLastApplied(appliedKey);
    setDraft(filters);
  }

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

  // Monuments with inscriptions, for the Location dropdown. The filter param
  // is monument__xml_id, so options must be monuments (Gandzasar, Dadivank...),
  // not places — see feedback item 4.
  const { data: hierarchy } = usePlaceHierarchyQuery();
  const monumentOptions = useMemo(() => buildMonumentOptions(hierarchy), [hierarchy]);
  const sourceStyles = useMemo(() => buildSourceStyles(authorityData.sources), [authorityData.sources]);

  const handleDraftChange = (key: keyof ApiInscriptionFilters, value: string | number | boolean | undefined) => {
    setDraft(prev => {
      const newFilters = { ...prev };
      if (value === '' || value === undefined) {
        delete newFilters[key];
      } else {
        (newFilters as Record<string, unknown>)[key] = value;
      }
      return newFilters;
    });
  };

  const applyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    setFilters(draft);                        // writing the address also returns to page 1
  };

  const resetFilters = () => {
    setDraft({});
    clear();
    setFilters({});
    setPage(1);
  };

  const isDirty = JSON.stringify(draft) !== JSON.stringify(filters);

  // The page buttons sit under the list. Changing page swaps the list for a short loading
  // state, so without this the browser stays at the bottom of the new page.
  const goToPage = (page: number) => {
    setPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
              disabled={isSmallPhone}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                backgroundColor: effectiveViewMode === 'table' ? 'var(--color-primary)' : 'var(--color-bg-card)',
                color: effectiveViewMode === 'table' ? 'var(--color-text-inverse)' : 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: isSmallPhone ? 'not-allowed' : 'pointer',
                opacity: isSmallPhone ? 0.4 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
              }}
              // Below 480px this button used to look clickable but silently do nothing —
              // `effectiveViewMode` always forces 'cards' there (table is unwieldy that
              // narrow), so the button never picked up the active highlight either. Now it
              // honestly shows as unavailable instead of looking broken.
              title={isSmallPhone ? 'Table view is unavailable on narrow screens' : 'Table view'}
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

            <form
              className={`inscriptions-filter-body${filtersOpen ? ' is-open' : ''}`}
              onSubmit={applyFilters}
              noValidate
            >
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
                value={draft.search || ''}
                onChange={(e) => handleDraftChange('search', e.target.value || undefined)}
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
                value={draft.object_type__xml_id || ''}
                onChange={(e) => handleDraftChange('object_type__xml_id', e.target.value || undefined)}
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
                value={draft.inscription_type__xml_id || ''}
                onChange={(e) => handleDraftChange('inscription_type__xml_id', e.target.value || undefined)}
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

            {/* Location (monuments — the API filter is monument__xml_id) */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{
                display: 'block',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-medium)',
                marginBottom: 'var(--space-1)',
                color: 'var(--color-text)',
              }}>
                {getText({ en: 'Location', hy: 'Location' })}
              </label>
              <select
                value={draft.monument__xml_id || ''}
                onChange={(e) => handleDraftChange('monument__xml_id', e.target.value || undefined)}
                disabled={authorityLoading}
                style={{ width: '100%' }}
              >
                <option value="">{getText({ en: 'All Locations', hy: 'All Locations' })}</option>
                {monumentOptions.map((monument) => (
                  <option key={monument.xmlId} value={monument.xmlId}>
                    {monument.placeName && monument.placeName !== monument.name
                      ? `${monument.name} (${monument.placeName})`
                      : monument.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Source (provenance) */}
            {authorityData.sources.length > 1 && (
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <label style={{
                  display: 'block',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--font-medium)',
                  marginBottom: 'var(--space-1)',
                  color: 'var(--color-text)',
                }}>
                  {getText({ en: 'Source', hy: 'Աղբյուր' })}
                </label>
                <select
                  value={draft.source__xml_id || ''}
                  onChange={(e) => handleDraftChange('source__xml_id', e.target.value || undefined)}
                  disabled={authorityLoading}
                  style={{ width: '100%' }}
                >
                  <option value="">{getText({ en: 'All Sources', hy: 'Բոլոր աղբյուրները' })}</option>
                  {authorityData.sources.map((source) => (
                    <option key={source.xml_id} value={source.xml_id}>
                      {source.name} ({source.inscription_count})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Settlement — covers records on a monument and records recorded at settlement level */}
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-medium)', marginBottom: 'var(--space-1)', color: 'var(--color-text)' }}>{getText({ en: 'Settlement', hy: 'Բնակավայր' })}</label>
              <select
                value={draft.settlement || ''}
                onChange={(e) => handleDraftChange('settlement', e.target.value || undefined)}
                disabled={authorityLoading}
                style={{ width: '100%' }}
              >
                <option value="">{getText({ en: 'All settlements', hy: 'Բոլոր բնակավայրերը' })}</option>
                {authorityData.places.map((place) => (
                  <option key={place.xml_id} value={place.xml_id}>
                    {getText({ en: place.name_en, hy: place.name_hy })}
                  </option>
                ))}
              </select>
            </div>

            {/* Kind of monument */}
            {authorityData.monumentTypes.length > 0 && (
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-medium)', marginBottom: 'var(--space-1)', color: 'var(--color-text)' }}>{getText({ en: 'Kind of monument', hy: 'Հուշարձանի տեսակ' })}</label>
                <select
                  value={draft.monument_type || ''}
                  onChange={(e) => handleDraftChange('monument_type', e.target.value || undefined)}
                  disabled={authorityLoading}
                  style={{ width: '100%' }}
                >
                  <option value="">{getText({ en: 'All monuments', hy: 'Բոլորը' })}</option>
                  {authorityData.monumentTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            {/* State of preservation */}
            {authorityData.conditions.length > 0 && (
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-medium)', marginBottom: 'var(--space-1)', color: 'var(--color-text)' }}>{getText({ en: 'State of preservation', hy: 'Պահպանվածություն' })}</label>
                <select
                  value={draft.condition__xml_id || ''}
                  onChange={(e) => handleDraftChange('condition__xml_id', e.target.value || undefined)}
                  disabled={authorityLoading}
                  style={{ width: '100%' }}
                >
                  <option value="">{getText({ en: 'Any state', hy: 'Բոլորը' })}</option>
                  {authorityData.conditions.map((condition) => (
                    <option key={condition.xml_id} value={condition.xml_id}>
                      {getText({ en: condition.name_en, hy: condition.name_hy })}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                  value={draft.year_from || ''}
                  onChange={(e) => handleDraftChange('year_from', e.target.value ? parseInt(e.target.value) : undefined)}
                />
                <input
                  type="number"
                  className="inscriptions-date-input"
                  placeholder={getText({ en: 'Up to year', hy: 'Up to year' })}
                  aria-label={getText({ en: 'Up to year (CE)', hy: 'Up to year (CE)' })}
                  value={draft.year_to || ''}
                  onChange={(e) => handleDraftChange('year_to', e.target.value ? parseInt(e.target.value) : undefined)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 'var(--space-4)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.has_edition === true}
                  onChange={(e) => handleDraftChange('has_edition', e.target.checked ? true : undefined)}
                />
                {getText({ en: 'Only with a transcription', hy: 'Միայն վերծանվածները' })}
              </label>
            </div>

            <Link
              to={linkWithFilters('/map')}
              style={{ display: 'block', marginBottom: 'var(--space-3)', fontSize: 'var(--text-sm)', color: 'var(--color-primary)' }}
            >
              {getText({ en: 'See these records on the map', hy: 'Տեսնել քարտեզի վրա' })}
            </Link>

            {/* Apply + Reset */}
            <button
              type="submit"
              style={{
                width: '100%',
                minHeight: '44px',
                padding: 'var(--space-2) var(--space-4)',
                marginBottom: 'var(--space-2)',
                backgroundColor: isDirty ? 'var(--color-accent)' : 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-semibold)',
                boxShadow: isDirty ? '0 0 0 3px rgba(201, 162, 39, 0.25)' : 'none',
                transition: 'background-color var(--transition-fast), box-shadow var(--transition-fast)',
              }}
            >
              {getText({ en: 'Apply Filters', hy: 'Apply Filters' })}
            </button>
            <button
              type="button"
              onClick={resetFilters}
              style={{
                width: '100%',
                minHeight: '44px',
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
            </form>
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
                    to={inscriptionPath(inscription.xml_id)}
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
                            // Show the whole inscription, letterboxed on the
                            // card's gray background — never crop it.
                            objectFit: 'contain',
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
                        {inscription.source_name && (
                          <span
                            title={getText({ en: 'Source', hy: 'Աղբյուր' })}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: 'var(--text-xs)',
                              padding: 'var(--space-1) var(--space-2)',
                              backgroundColor: 'var(--color-bg-alt)',
                              border: '1px solid var(--color-border)',
                              borderRadius: 'var(--radius-default)',
                              color: 'var(--color-text-muted)',
                            }}
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                background: colorOf(sourceStyles, inscription.source_xml_id, inscription.source_color),
                              }}
                            />
                            {inscription.source_name}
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
                      <th>{getText({ en: 'Source', hy: 'Աղբյուր' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inscriptions.map((inscription) => (
                      <tr key={inscription.id}>
                        <td>
                          <Link
                            to={inscriptionPath(inscription.xml_id)}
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
                        <td>
                          {inscription.source_name ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                              <span
                                aria-hidden="true"
                                style={{
                                  width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
                                  background: colorOf(sourceStyles, inscription.source_xml_id, inscription.source_color),
                                }}
                              />
                              {inscription.source_name}
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {!loading && !error && totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-6)',
              }}>
                <button
                  className="inscriptions-page-btn"
                  onClick={() => goToPage(currentPage - 1)}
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
                  onClick={() => goToPage(currentPage + 1)}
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
