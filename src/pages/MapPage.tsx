import { useState, useCallback, useMemo, useEffect } from 'react';
import { MapView } from '../components/Map';
import type { MapInscriptionPoint } from '../components/Map';
import { FilterPanel, InscriptionList, InscriptionPanel } from '../components/Panels';
import {
  useInscriptionsQuery,
  useInscriptionQuery,
  useAuthorityDataQuery,
} from '../hooks/queries';
import { useFilterState } from '../hooks/useFilterState';
import { useLocalizedText } from '../context/LanguageContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import '../components/Layout/AppLayout.css';
import './MapPage.css';

/**
 * MapPage — interactive map.
 *
 * One consistent model:
 * - The map plots one clustered marker per inscription, positioned at the
 *   inscription's coordinate (monument fallback is already applied server-side).
 * - The marker set mirrors the filtered inscription list, so map and list agree.
 * - `selectedInscriptionId` is the single source of selection truth: the
 *   highlighted marker and the right-hand detail panel are always the same
 *   inscription, whether it was chosen on the map or in the list.
 */
export function MapPage() {
  const getText = useLocalizedText();
  const [selectedInscriptionId, setSelectedInscriptionId] = useState<number | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filterState = useFilterState();

  // Filtered inscriptions drive BOTH the list and the map markers.
  const {
    data: inscriptionsData,
    isLoading: inscriptionsLoading,
    error: inscriptionsError,
  } = useInscriptionsQuery({ ...filterState.filters, page_size: 500 });

  const inscriptions = useMemo(() => inscriptionsData?.results ?? [], [inscriptionsData]);

  const {
    data: selectedInscription,
    isLoading: inscriptionLoading,
    error: inscriptionError,
  } = useInscriptionQuery(selectedInscriptionId);

  const { data: authorityData, loading: authorityLoading } = useAuthorityDataQuery();

  // Build the map points from the filtered inscriptions (skip coordinate-less ones).
  const points = useMemo<MapInscriptionPoint[]>(() => {
    const out: MapInscriptionPoint[] = [];
    for (const ins of inscriptions) {
      if (ins.latitude == null || ins.longitude == null) continue;
      const title = getText({ en: ins.title_en, hy: ins.title_hy }) || ins.xml_id;
      const subtitle = [ins.monument_name, ins.place_name, ins.display_date]
        .filter(Boolean)
        .join(' · ');
      out.push({
        id: ins.id,
        xmlId: ins.xml_id,
        lat: ins.latitude,
        lng: ins.longitude,
        title,
        subtitle: subtitle || undefined,
      });
    }
    return out;
  }, [inscriptions, getText]);

  const hiddenCount = inscriptions.length - points.length;

  // Keep selection consistent with the map: if the selected inscription is
  // filtered out of the current result set, drop the selection so the panel and
  // the map highlight never point at something that isn't shown.
  useEffect(() => {
    if (selectedInscriptionId == null || inscriptionsLoading) return;
    if (!inscriptions.some((i) => i.id === selectedInscriptionId)) {
      setSelectedInscriptionId(null);
    }
  }, [inscriptions, inscriptionsLoading, selectedInscriptionId]);

  const handleSelect = useCallback((id: number) => {
    setSelectedInscriptionId(id);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedInscriptionId(null);
  }, []);

  return (
    <div className="map-page-layout">
      {/* Sidebar */}
      <aside className="map-sidebar">
        {isMobile && (
          <button
            type="button"
            className="map-sidebar-toggle"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            <span>Filters &amp; list</span>
            <span aria-hidden="true">{sidebarOpen ? '▲' : '▼'}</span>
          </button>
        )}
        <div className={`map-sidebar-body${!isMobile || sidebarOpen ? ' open' : ''}`}>
          <FilterPanel
            filters={filterState.filters}
            onFiltersChange={filterState.updateFilters}
            resultCount={inscriptionsData?.count ?? inscriptions.length}
            objectTypes={authorityData.objectTypes}
            inscriptionTypes={authorityData.inscriptionTypes}
            places={authorityData.places}
            loading={authorityLoading}
          />
          <InscriptionList
            inscriptions={inscriptions}
            selectedId={selectedInscriptionId}
            onSelect={handleSelect}
            loading={inscriptionsLoading}
            error={inscriptionsError?.message ?? null}
          />
        </div>
      </aside>

      {/* Main map area */}
      <main className="map-main">
        <MapView
          points={points}
          selectedId={selectedInscriptionId}
          onSelect={handleSelect}
          loading={inscriptionsLoading}
          error={inscriptionsError?.message ?? null}
        />
        {hiddenCount > 0 && (
          <div className="map-hidden-badge">
            {hiddenCount} inscription{hiddenCount !== 1 ? 's' : ''} without coordinates not shown on the map
          </div>
        )}
      </main>

      {/* Detail panel — the selected inscription (always matches the map highlight) */}
      {selectedInscriptionId !== null && (
        <aside className="map-detail-panel">
          <InscriptionPanel
            inscription={selectedInscription ?? null}
            loading={inscriptionLoading}
            error={inscriptionError?.message ?? null}
            onClose={handleClosePanel}
          />
        </aside>
      )}
    </div>
  );
}

export default MapPage;
