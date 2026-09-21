import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';

// Fix for default marker icons in Leaflet with bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { donutArcs, NEUTRAL_MARKER } from '../../utils/sourceColors';
import './MapLegend.css';

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// ─── Public point type ─────────────────────────────
// A single mappable inscription. Position is the inscription's own coordinate
// (already monument-fallback on the backend); points without coordinates are
// filtered out before they reach the map.

export interface MapInscriptionPoint {
  id: number;
  xmlId: string;
  lat: number;
  lng: number;
  title: string;       // already localized
  subtitle?: string;   // monument / place / date, already localized
  color?: string;      // the inscription's source colour (identity — never changes with selection)
}

/** One row of the map legend: a data source, its colour, and how many points it has right now. */
export interface MapLegendItem {
  id: string;
  name: string;
  color: string;
  count: number;
}

// ─── Icons ─────────────────────────────────────────

const INK = '#1e293b';   // selection halo + cluster numerals: text ink, never a series colour

/**
 * A single inscription dot, filled with its SOURCE colour.
 * Selection is a state, not an identity, so it never repaints the dot: the
 * selected marker grows and gains an ink halo, and keeps its source colour.
 */
function markerDivIcon(selected: boolean, color: string = NEUTRAL_MARKER): L.DivIcon {
  const size = selected ? 24 : 14;
  const ring = selected ? 3 : 2;
  const shadow = selected
    ? `0 0 0 3px ${INK}, 0 0 0 7px rgba(30,41,59,0.22), 0 3px 8px rgba(0,0,0,0.45)`
    : '0 1px 3px rgba(0,0,0,0.5)';
  return L.divIcon({
    className: 'ins-marker-icon',
    html: `<div style="width:${size}px;height:${size}px;background:${color};border:${ring}px solid #fff;border-radius:50%;box-shadow:${shadow};"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

/**
 * A cluster drawn as a donut: the ring shows the mix of sources inside it (one
 * arc per source, always in legend order), the centre shows the count. A
 * single-source cluster is simply a ring of that source's colour.
 */
function clusterDivIcon(counts: Map<string, number>, order: string[], hasSelected: boolean): L.DivIcon {
  let total = 0;
  counts.forEach((n) => { total += n; });
  const size = Math.round(34 + Math.min(26, Math.sqrt(total) * 2.4));
  const stroke = 7;
  const r = (size - stroke) / 2 - 1;                 // 1px inside the white rim
  const c = 2 * Math.PI * r;
  const mid = size / 2;
  const arcs = donutArcs(counts, order, c)
    .map((a) => `<circle cx="${mid}" cy="${mid}" r="${r}" fill="none" stroke="${a.color}" stroke-width="${stroke}" stroke-dasharray="${a.dash} ${c - a.dash}" stroke-dashoffset="${-a.offset}"/>`)
    .join('');
  const halo = hasSelected ? `<circle cx="${mid}" cy="${mid}" r="${mid - 1}" fill="none" stroke="${INK}" stroke-width="2"/>` : '';
  const font = total > 999 ? 10 : total > 99 ? 11.5 : 13;
  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));overflow:visible">`
    + `<circle cx="${mid}" cy="${mid}" r="${mid - 0.5}" fill="#fff"/>`
    + `<g transform="rotate(-90 ${mid} ${mid})">${arcs}</g>`
    + halo
    + `<text x="${mid}" y="${mid}" text-anchor="middle" dominant-baseline="central" font-size="${font}" font-weight="700" fill="${INK}" font-family="system-ui,sans-serif">${total}</text>`
    + '</svg>';
  return L.divIcon({
    className: 'ins-cluster-icon',
    html: svg,
    iconSize: [size, size],
    iconAnchor: [mid, mid],
  });
}

type SourceMarker = L.Marker & { _insId?: number; _color?: string };

// ─── Legend ────────────────────────────────────────
// Identity is never colour-alone: the legend names every source, shows how many
// points it has in the current result, and doubles as a one-click source filter
// (it drives the same filter as the "Source" dropdown in the sidebar).

function MapLegend({
  items,
  activeId,
  onToggle,
}: {
  items: MapLegendItem[];
  activeId: string | null;
  onToggle?: (id: string | null) => void;
}) {
  if (items.length < 2) return null;
  return (
    <div className="map-legend" role="group" aria-label="Inscription sources">
      <div className="map-legend-title">Sources</div>
      {items.map((item) => {
        const dimmed = activeId != null && activeId !== item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`map-legend-row${activeId === item.id ? ' is-active' : ''}${dimmed ? ' is-dimmed' : ''}`}
            aria-pressed={activeId === item.id}
            title={activeId === item.id ? 'Show all sources' : `Show only ${item.name}`}
            onClick={() => onToggle?.(activeId === item.id ? null : item.id)}
          >
            <span className="map-legend-dot" style={{ background: item.color }} aria-hidden="true" />
            <span className="map-legend-name">{item.name}</span>
            <span className="map-legend-count">{item.count}</span>
          </button>
        );
      })}
      {activeId != null && (
        <button type="button" className="map-legend-reset" onClick={() => onToggle?.(null)}>
          Show all sources
        </button>
      )}
    </div>
  );
}

// ─── Cluster layer (imperative leaflet.markercluster) ──────────────
// react-leaflet has no first-class markercluster binding for v5, so we drive
// the plugin directly against the Leaflet map instance. The cluster group is
// created once; markers are rebuilt only when `points` change; selection only
// updates icons / reveals the marker — it never rebuilds the layer.

function InscriptionClusterLayer({
  points,
  selectedId,
  onSelect,
  colorOrder,
}: {
  points: MapInscriptionPoint[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  /** Source colours in legend order — fixes where each colour sits around a donut. */
  colorOrder: string[];
}) {
  const map = useMap();
  const groupRef = useRef<L.MarkerClusterGroup | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());
  // Keep the latest selection/callback without rebuilding markers.
  const selectedIdRef = useRef<number | null>(selectedId);
  const onSelectRef = useRef(onSelect);
  const colorOrderRef = useRef(colorOrder);
  selectedIdRef.current = selectedId;
  onSelectRef.current = onSelect;

  // Source colours usually arrive after the first markers: keep the donut order
  // current and redraw the clusters when it changes.
  useEffect(() => {
    colorOrderRef.current = colorOrder;
    groupRef.current?.refreshClusters();
  }, [colorOrder]);

  // Create the cluster group once.
  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 60,            // the default clustering threshold (px)
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,         // fan out co-located inscriptions
      zoomToBoundsOnClick: true,       // cluster click → zoom to its bounds
      iconCreateFunction: (cluster) => {
        const sel = selectedIdRef.current;
        const counts = new Map<string, number>();
        let hasSelected = false;
        for (const child of cluster.getAllChildMarkers() as SourceMarker[]) {
          const col = child._color ?? NEUTRAL_MARKER;
          counts.set(col, (counts.get(col) ?? 0) + 1);
          if (sel != null && child._insId === sel) hasSelected = true;
        }
        return clusterDivIcon(counts, colorOrderRef.current, hasSelected);
      },
    });
    map.addLayer(group);
    groupRef.current = group;
    return () => {
      map.removeLayer(group);
      groupRef.current = null;
    };
  }, [map]);

  // Rebuild markers whenever the point set changes (e.g. filters).
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    markersRef.current.clear();

    for (const p of points) {
      const selected = p.id === selectedIdRef.current;
      const marker = L.marker([p.lat, p.lng], {
        icon: markerDivIcon(selected, p.color),
      }) as SourceMarker;
      marker._insId = p.id;
      marker._color = p.color;
      marker.bindTooltip(p.subtitle ? `${p.title}` : p.title, {
        direction: 'top',
        offset: [0, -8],
        opacity: 0.95,
      });
      marker.on('click', () => onSelectRef.current(p.id));
      markersRef.current.set(p.id, marker);
      group.addLayer(marker);
    }
  }, [points]);

  // Selection: highlight the selected marker, reveal it if hidden in a cluster.
  // Re-runs when `points` change too, so a selection made before the data
  // loaded (e.g. a /map?inscription=<id> deep link) is revealed once the
  // markers exist. `revealedForRef` makes the reveal fire once per selection,
  // so later point rebuilds (filter changes) don't re-pan the map.
  const revealedForRef = useRef<number | null>(null);
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    // Reset every icon, then mark the selected one (each keeps its source colour).
    markersRef.current.forEach((m, id) => m.setIcon(markerDivIcon(id === selectedId, (m as SourceMarker)._color)));
    group.refreshClusters();

    if (selectedId == null) {
      revealedForRef.current = null;
      return;
    }
    const marker = markersRef.current.get(selectedId);
    if (!marker || revealedForRef.current === selectedId) return;
    revealedForRef.current = selectedId;

    // zoomToShowLayer reveals the marker (declustering / spiderfying only as
    // much as needed) and is a no-op zoom when it is already visible.
    group.zoomToShowLayer(marker, () => {
      marker.setIcon(markerDivIcon(true, (marker as SourceMarker)._color));
      map.panTo(marker.getLatLng(), { animate: true });
      // Co-located inscriptions (e.g. all of Gandzasar) never decluster by
      // zoom alone — fan the cluster out so the highlighted dot is visible.
      const parent = group.getVisibleParent(marker);
      if (parent && parent !== marker && 'spiderfy' in parent) {
        (parent as L.MarkerCluster).spiderfy();
      }
    });
  }, [selectedId, points, map]);

  return null;
}

// ─── Props ─────────────────────────────────────────

interface MapViewProps {
  points: MapInscriptionPoint[];
  selectedId?: number | null;
  onSelect?: (id: number) => void;
  loading?: boolean;
  error?: string | null;
  center?: [number, number];
  zoom?: number;
  scrollWheelZoom?: boolean;
  interactive?: boolean;
  /** Data sources for the legend + donut order. Fewer than two → no legend. */
  legend?: MapLegendItem[];
  activeSourceId?: string | null;
  onToggleSource?: (id: string | null) => void;
}

// ─── Main MapView ──────────────────────────────────

export function MapView({
  points,
  selectedId = null,
  onSelect,
  loading = false,
  error = null,
  center = [40.0, 46.7],
  zoom = 9,
  scrollWheelZoom = true,
  interactive = true,
  legend = [],
  activeSourceId = null,
  onToggleSource,
}: MapViewProps) {
  const handleSelect = onSelect ?? (() => {});
  // Stable identity: only a real change of colours re-runs the cluster redraw.
  const colorOrderKey = legend.map((l) => l.color).join(',');
  const colorOrder = useMemo(() => (colorOrderKey ? colorOrderKey.split(',') : []), [colorOrderKey]);

  if (error) {
    return (
      <div
        className="map-error"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '1rem',
          color: '#dc2626',
          background: '#fef2f2',
        }}
      >
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <p>Failed to load map data</p>
        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            fontSize: '0.875rem',
            color: '#6b7280',
          }}
        >
          Loading map data...
        </div>
      )}

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={scrollWheelZoom}
        dragging={interactive}
        touchZoom={interactive}
        doubleClickZoom={interactive}
        keyboard={interactive}
      >
        <TileLayer
          // the atlas's own licence stands beside the basemap's, as on every other page
          attribution={'Data <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>'
            + ' · images © credited owners · <a href="/about/data">About the data</a>'
            + ' · &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <InscriptionClusterLayer
          points={points}
          selectedId={selectedId}
          onSelect={handleSelect}
          colorOrder={colorOrder}
        />
      </MapContainer>

      <MapLegend items={legend} activeId={activeSourceId} onToggle={onToggleSource} />
    </div>
  );
}
