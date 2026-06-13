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
import '../components/Layout/AppLayout.css';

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
    <div className="map-page-layout" style={{
      display: 'flex',
      height: 'calc(100vh - var(--navbar-height))',
      overflow: 'hidden',
    }}>
      {/* Sidebar */}
      <aside className="map-sidebar" style={{
        width: '320px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-bg-card)',
        borderRight: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}>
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
      </aside>

      {/* Main map area */}
      <main className="map-main" style={{
        flex: 1,
        position: 'relative',
        minWidth: 0,
      }}>
        <MapView
          points={points}
          selectedId={selectedInscriptionId}
          onSelect={handleSelect}
          loading={inscriptionsLoading}
          error={inscriptionsError?.message ?? null}
        />
        {hiddenCount > 0 && (
          <div style={{
            position: 'absolute',
            bottom: '0.75rem',
            left: '0.75rem',
            zIndex: 500,
            background: 'rgba(255,255,255,0.92)',
            color: 'var(--color-text-muted)',
            fontSize: '0.75rem',
            padding: '0.35rem 0.6rem',
            borderRadius: '6px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          }}>
            {hiddenCount} inscription{hiddenCount !== 1 ? 's' : ''} without coordinates not shown on the map
          </div>
        )}
      </main>

      {/* Detail panel — the selected inscription (always matches the map highlight) */}
      {selectedInscriptionId !== null && (
        <aside className="map-detail-panel" style={{
          width: '400px',
          flexShrink: 0,
          backgroundColor: 'var(--color-bg-card)',
          borderLeft: '1px solid var(--color-border)',
          overflow: 'auto',
        }}>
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
