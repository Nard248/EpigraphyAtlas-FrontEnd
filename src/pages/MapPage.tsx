import { useState, useCallback, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapView } from '../components/Map';
import type { MapInscriptionPoint, MapLegendItem } from '../components/Map';
import { FilterPanel, InscriptionList, InscriptionPanel } from '../components/Panels';
import {
  useInscriptionsQuery,
  useInscriptionQuery,
  useAuthorityDataQuery,
  usePlaceHierarchyQuery,
} from '../hooks/queries';
import { useUrlFilters } from '../hooks/useUrlFilters';
import { buildMonumentOptions } from '../utils/monumentOptions';
import { buildSourceStyles, colorOf } from '../utils/sourceColors';
import { useLocalizedText } from '../context/LanguageContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useDocumentHead } from '../hooks/useDocumentHead';
import { isLegacyNumericId } from '../utils/permalink';
import '../components/Layout/AppLayout.css';
import './MapPage.css';

/**
 * MapPage — interactive map.
 *
 * One consistent model:
 * - The map plots one clustered marker per inscription, positioned at the
 *   inscription's coordinate (monument fallback is already applied server-side).
 * - The marker set mirrors the filtered inscription list, so map and list agree.
 * - The address is the single source of selection truth: `?inscription=ART0042`.
 *   The highlighted marker and the right-hand detail panel are always that
 *   inscription, whether it was chosen on the map or in the list, and the
 *   address can be copied, bookmarked or cited. Selecting replaces the history
 *   entry, so Back leaves the map instead of stepping through every click.
 */
export function MapPage() {
  const getText = useLocalizedText();

  useDocumentHead({
    title: 'Map',
    description: 'Map of the inscriptions of Artsakh: every record placed at its monument or settlement, coloured by source.',
    canonicalPath: '/map',
  });

  // Deep link: /map?inscription=ART0042[&lat=..&lng=..] selects the inscription
  // (highlight ring + panel); lat/lng, when given, also center the map.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedParam = searchParams.get('inscription') || null;
  const [initialFocus] = useState(() => {
    // Both params must be present and non-empty: Number('') and Number(null)
    // are 0 (finite), so a missing lng would otherwise center the map at
    // longitude 0. Validate against the Caucasus bounding box too.
    const latRaw = searchParams.get('lat');
    const lngRaw = searchParams.get('lng');
    const lat = Number(latRaw);
    const lng = Number(lngRaw);
    const hasValidCenter =
      latRaw != null && latRaw !== '' &&
      lngRaw != null && lngRaw !== '' &&
      Number.isFinite(lat) && Number.isFinite(lng) &&
      lat >= 38 && lat <= 42 && lng >= 43 && lng <= 48;
    return {
      center: hasValidCenter ? ([lat, lng] as [number, number]) : null,
    };
  });
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters live in the address too, so the map and the list are one view seen two ways.
  const filterState = useUrlFilters();

  // Filtered inscriptions drive BOTH the list and the map markers.
  const {
    data: inscriptionsData,
    isLoading: inscriptionsLoading,
    error: inscriptionsError,
  // One request for the whole filtered corpus (the API caps page_size at 1000).
  } = useInscriptionsQuery({ ...filterState.filters, page_size: 1000 });

  const inscriptions = useMemo(() => inscriptionsData?.results ?? [], [inscriptionsData]);

  // The selected row in the loaded result: by identifier, or by a pre-identifier numeric id.
  const selectedRow = useMemo(() => {
    if (!selectedParam) return null;
    if (isLegacyNumericId(selectedParam)) return inscriptions.find((i) => i.id === Number(selectedParam)) ?? null;
    const wanted = selectedParam.toLowerCase();
    return inscriptions.find((i) => i.xml_id.toLowerCase() === wanted) ?? null;
  }, [selectedParam, inscriptions]);
  const selectedInscriptionId = selectedRow?.id ?? null;

  const setSelection = useCallback(
    (xmlId: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (xmlId) next.set('inscription', xmlId);
          else next.delete('inscription');
          // the centre belonged to the inscription the link was made for
          next.delete('lat');
          next.delete('lng');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // The panel loads by the identifier straight from the address, before the list arrives.
  const {
    data: selectedInscription,
    isLoading: inscriptionLoading,
    error: inscriptionError,
  } = useInscriptionQuery(selectedParam);

  const { data: authorityData, loading: authorityLoading } = useAuthorityDataQuery();

  // Monuments with inscriptions, for the Location filter dropdown.
  const { data: hierarchy } = usePlaceHierarchyQuery();
  const monumentOptions = useMemo(() => buildMonumentOptions(hierarchy), [hierarchy]);

  // Every source owns one colour (assigned by the backend); markers, donut
  // clusters, the legend and the list badges all read from this one table.
  const sourceStyles = useMemo(() => buildSourceStyles(authorityData.sources), [authorityData.sources]);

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
        color: colorOf(sourceStyles, ins.source_xml_id, ins.source_color),
      });
    }
    return out;
  }, [inscriptions, getText, sourceStyles]);

  // Legend rows: how many of the CURRENT result belong to each source. With a
  // source filter on, the other sources show their overall totals (dimmed) so the
  // legend still says what a click would bring back.
  const activeSourceId = filterState.filters.source__xml_id ?? null;
  const legend = useMemo<MapLegendItem[]>(() => {
    const inResult = new Map<string, number>();
    for (const ins of inscriptions) {
      if (ins.source_xml_id) inResult.set(ins.source_xml_id, (inResult.get(ins.source_xml_id) ?? 0) + 1);
    }
    return sourceStyles.map((s) => ({
      id: s.xmlId,
      name: s.name,
      color: s.color,
      count: activeSourceId && activeSourceId !== s.xmlId ? s.total : inResult.get(s.xmlId) ?? 0,
    }));
  }, [inscriptions, sourceStyles, activeSourceId]);

  const handleToggleSource = useCallback(
    (id: string | null) => {
      filterState.setFilters({ ...filterState.filters, source__xml_id: id ?? undefined });
    },
    [filterState]
  );

  const hiddenCount = inscriptions.length - points.length;

  // Keep selection consistent with the map: if the selected inscription is
  // filtered out of the current result set, drop the selection so the panel and
  // the map highlight never point at something that isn't shown. A legacy numeric
  // id in the address is replaced by the permanent identifier.
  useEffect(() => {
    if (!selectedParam || inscriptionsLoading || !inscriptionsData) return;
    if (!selectedRow) setSelection(null);
    else if (selectedRow.xml_id !== selectedParam) setSelection(selectedRow.xml_id);
  }, [selectedParam, selectedRow, inscriptionsLoading, inscriptionsData, setSelection]);

  const handleSelect = useCallback(
    (id: number) => {
      const row = inscriptions.find((i) => i.id === id);
      if (row) setSelection(row.xml_id);
    },
    [inscriptions, setSelection]
  );

  const handleClosePanel = useCallback(() => {
    setSelection(null);
  }, [setSelection]);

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
            onFiltersChange={filterState.setFilters}
            resultCount={inscriptionsData?.count ?? inscriptions.length}
            objectTypes={authorityData.objectTypes}
            inscriptionTypes={authorityData.inscriptionTypes}
            places={authorityData.places}
            settlements={authorityData.places}
            monuments={monumentOptions}
            sources={authorityData.sources}
            conditions={authorityData.conditions}
            monumentTypes={authorityData.monumentTypes}
            loading={authorityLoading}
          />
          <Link className="map-to-list-link" to={filterState.linkWithFilters('/inscriptions')}>
            {getText({ en: 'See these records as a list', hy: 'Տեսնել ցանկով' })}
          </Link>
          <InscriptionList
            inscriptions={inscriptions}
            sourceStyles={sourceStyles}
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
          center={initialFocus.center ?? undefined}
          zoom={initialFocus.center ? 14 : undefined}
          legend={legend}
          activeSourceId={activeSourceId}
          onToggleSource={handleToggleSource}
        />
        {hiddenCount > 0 && (
          <div className="map-hidden-badge">
            {hiddenCount} inscription{hiddenCount !== 1 ? 's' : ''} without coordinates not shown on the map
          </div>
        )}
      </main>

      {/* Detail panel — the selected inscription (always matches the map highlight) */}
      {selectedParam !== null && (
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
