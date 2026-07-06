import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';

// Fix for default marker icons in Leaflet with bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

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
}

// ─── Icons ─────────────────────────────────────────

/** A single inscription dot. Amber + larger when it is the active selection. */
function markerDivIcon(selected: boolean): L.DivIcon {
  const size = selected ? 24 : 15;
  const bg = selected ? '#f59e0b' : '#6b4a2b';
  const shadow = selected
    ? '0 0 0 4px rgba(245,158,11,0.35), 0 2px 6px rgba(0,0,0,0.4)'
    : '0 1px 4px rgba(0,0,0,0.45)';
  return L.divIcon({
    className: 'ins-marker-icon',
    html: `<div style="width:${size}px;height:${size}px;background:${bg};border:2px solid #fff;border-radius:50%;box-shadow:${shadow};"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

/** A cluster bubble with the count of inscriptions inside it. */
function clusterDivIcon(count: number, hasSelected: boolean): L.DivIcon {
  const size = 30 + Math.min(count * 2, 26);
  const bg = hasSelected ? '#b45309' : '#6b4a2b';
  const border = hasSelected ? '3px solid #f59e0b' : '2px solid rgba(255,255,255,0.85)';
  return L.divIcon({
    className: 'ins-cluster-icon',
    html: `<div style="width:${size}px;height:${size}px;background:${bg};border:${border};border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${count > 99 ? 12 : 14}px;box-shadow:0 2px 8px rgba(0,0,0,0.3);">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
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
}: {
  points: MapInscriptionPoint[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const map = useMap();
  const groupRef = useRef<L.MarkerClusterGroup | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());
  // Keep the latest selection/callback without rebuilding markers.
  const selectedIdRef = useRef<number | null>(selectedId);
  const onSelectRef = useRef(onSelect);
  selectedIdRef.current = selectedId;
  onSelectRef.current = onSelect;

  // Create the cluster group once.
  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 60,            // the default clustering threshold (px)
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,         // fan out co-located inscriptions
      zoomToBoundsOnClick: true,       // cluster click → zoom to its bounds
      iconCreateFunction: (cluster) => {
        const sel = selectedIdRef.current;
        const hasSelected =
          sel != null &&
          cluster.getAllChildMarkers().some((m) => (m as L.Marker & { _insId?: number })._insId === sel);
        return clusterDivIcon(cluster.getChildCount(), hasSelected);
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
        icon: markerDivIcon(selected),
      }) as L.Marker & { _insId?: number };
      marker._insId = p.id;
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

    // Reset every icon, then mark the selected one.
    markersRef.current.forEach((m, id) => m.setIcon(markerDivIcon(id === selectedId)));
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
      marker.setIcon(markerDivIcon(true));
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
}: MapViewProps) {
  const handleSelect = onSelect ?? (() => {});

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
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <InscriptionClusterLayer
          points={points}
          selectedId={selectedId}
          onSelect={handleSelect}
        />
      </MapContainer>
    </div>
  );
}
