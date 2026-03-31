import { useState, useCallback, useMemo } from 'react';
import { MapView } from '../components/Map';
import { FilterPanel, InscriptionList, InscriptionPanel, MonumentCarousel } from '../components/Panels';
import {
  useInscriptionsQuery,
  useInscriptionQuery,
  useMapDataQuery,
  useMapMonumentsQuery,
  useAuthorityDataQuery,
  usePlaceHierarchyQuery,
} from '../hooks/queries';
import { useFilterState } from '../hooks/useFilterState';
import '../components/Layout/AppLayout.css';

/**
 * MapPage - Dedicated page for the interactive map view
 *
 * Right panel shows either:
 * - MonumentCarousel (when a monument bubble is clicked at low zoom)
 * - InscriptionPanel (when a specific inscription is selected)
 *
 * Filters are bidirectional:
 * - FilterPanel changes affect both the inscription list and map markers
 * - Selecting from the map/list affects the detail panel but NOT the filters
 * - Hierarchy tree can set geographic filters (monument/place/region)
 */
export function MapPage() {
  // Selection state — either a monument or an individual inscription
  const [selectedInscriptionId, setSelectedInscriptionId] = useState<number | null>(null);
  const [selectedMonumentId, setSelectedMonumentId] = useState<string | null>(null);

  // Centralized filter state
  const filterState = useFilterState();

  // Data queries
  const {
    data: inscriptionsData,
    isLoading: inscriptionsLoading,
    error: inscriptionsError,
  } = useInscriptionsQuery(filterState.filters);

  const {
    data: selectedInscription,
    isLoading: inscriptionLoading,
    error: inscriptionError,
  } = useInscriptionQuery(selectedInscriptionId);

  const { data: mapData, isLoading: mapLoading, error: mapError } = useMapDataQuery();
  const { data: monumentsData } = useMapMonumentsQuery();
  const { data: authorityData, loading: authorityLoading } = useAuthorityDataQuery();
  const { data: hierarchy, isLoading: hierarchyLoading } = usePlaceHierarchyQuery();

  // Derive the active monument xml_id from the selected inscription (for hierarchy highlighting)
  const activeMonumentXmlId = useMemo(() => {
    if (selectedMonumentId) return selectedMonumentId;
    if (selectedInscription) return selectedInscription.monument_xml_id || null;
    return filterState.filters.monument__xml_id || null;
  }, [selectedMonumentId, selectedInscription, filterState.filters.monument__xml_id]);

  // Find the selected monument's properties for the carousel
  const selectedMonument = useMemo(() => {
    if (!selectedMonumentId || !monumentsData) return null;
    const feature = monumentsData.features.find(
      (f) => f.properties.monument_xml_id === selectedMonumentId
    );
    return feature?.properties ?? null;
  }, [selectedMonumentId, monumentsData]);

  // Handlers — selection does NOT change filters (bidirectional principle)
  const handleSelectFromList = useCallback((id: number) => {
    setSelectedInscriptionId(id);
    setSelectedMonumentId(null);
  }, []);

  const handleSelectFromMap = useCallback((id: number) => {
    setSelectedInscriptionId(id);
    setSelectedMonumentId(null);
  }, []);

  const handleMonumentClick = useCallback((monumentXmlId: string) => {
    setSelectedMonumentId(monumentXmlId);
    setSelectedInscriptionId(null);
  }, []);

  const handleSelectFromCarousel = useCallback((inscriptionId: number) => {
    setSelectedInscriptionId(inscriptionId);
    setSelectedMonumentId(null);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedInscriptionId(null);
    setSelectedMonumentId(null);
  }, []);

  const isPanelOpen = selectedInscriptionId !== null || selectedMonumentId !== null;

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
          resultCount={inscriptionsData?.count ?? 0}
          objectTypes={authorityData.objectTypes}
          inscriptionTypes={authorityData.inscriptionTypes}
          places={authorityData.places}
          hierarchy={hierarchy ?? null}
          hierarchyLoading={hierarchyLoading}
          activeMonumentXmlId={activeMonumentXmlId}
          loading={authorityLoading}
        />
        <InscriptionList
          inscriptions={inscriptionsData?.results ?? []}
          selectedId={selectedInscriptionId}
          onSelect={handleSelectFromList}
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
          mapData={mapData ?? null}
          monumentData={monumentsData ?? null}
          selectedId={selectedInscriptionId}
          selectedMonumentId={selectedMonumentId}
          onFeatureClick={handleSelectFromMap}
          onMonumentClick={handleMonumentClick}
          loading={mapLoading}
          error={mapError?.message ?? null}
        />
      </main>

      {/* Detail panel — shows either carousel or inscription detail */}
      {isPanelOpen && (
        <aside className="map-detail-panel" style={{
          width: '400px',
          flexShrink: 0,
          backgroundColor: 'var(--color-bg-card)',
          borderLeft: '1px solid var(--color-border)',
          overflow: 'auto',
        }}>
          {selectedMonument ? (
            <MonumentCarousel
              monument={selectedMonument}
              onSelectInscription={handleSelectFromCarousel}
              onClose={handleClosePanel}
            />
          ) : (
            <InscriptionPanel
              inscription={selectedInscription ?? null}
              loading={inscriptionLoading}
              error={inscriptionError?.message ?? null}
              onClose={handleClosePanel}
            />
          )}
        </aside>
      )}
    </div>
  );
}

export default MapPage;
