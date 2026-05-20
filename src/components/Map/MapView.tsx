import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, useMap, Marker, CircleMarker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import type {
  ApiMapMonumentFeatureCollection,
  ApiMapMonumentFeature,
  ApiInscriptionDetail,
} from '../../api';
import { useLocalizedText } from '../../context/LanguageContext';
import 'leaflet/dist/leaflet.css';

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

// ─── Icon factory ──────────────────────────────────

/** Monument bubble with visible count number */
const createMonumentBubbleIcon = (count: number, selected = false) => {
  const size = 28 + Math.min(count * 3, 20);
  const bg = selected ? '#f59e0b' : '#b45309';
  const border = selected ? '3px solid #fff' : '2px solid rgba(255,255,255,0.8)';
  const shadow = selected
    ? '0 0 0 4px rgba(245,158,11,0.3), 0 2px 8px rgba(0,0,0,0.3)'
    : '0 2px 8px rgba(0,0,0,0.3)';
  return L.divIcon({
    className: 'monument-bubble-icon',
    html: `<div style="
      width: ${size}px; height: ${size}px;
      background: ${bg};
      border: ${border};
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 700; font-size: ${count > 9 ? 12 : 14}px;
      box-shadow: ${shadow};
      cursor: pointer;
    ">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

// ─── Props ─────────────────────────────────────────

interface MapViewProps {
  monumentData: ApiMapMonumentFeatureCollection | null;
  selectedInscription?: ApiInscriptionDetail | null;
  selectedMonumentId?: string | null;
  onMonumentClick?: (monumentXmlId: string) => void;
  loading?: boolean;
  error?: string | null;
  center?: [number, number];
  zoom?: number;
}

// ─── MapController ─────────────────────────────────

function MapController({
  selectedInscriptionLat,
  selectedInscriptionLng,
  selectedMonumentId,
  monumentData,
}: {
  selectedInscriptionLat: number | null;
  selectedInscriptionLng: number | null;
  selectedMonumentId?: string | null;
  monumentData?: ApiMapMonumentFeatureCollection | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedInscriptionLat != null && selectedInscriptionLng != null) {
      map.setView(
        [selectedInscriptionLat, selectedInscriptionLng],
        Math.max(map.getZoom(), 12),
        { animate: true }
      );
    }
  }, [selectedInscriptionLat, selectedInscriptionLng, map]);

  useEffect(() => {
    if (selectedMonumentId && monumentData) {
      const feature = monumentData.features.find(
        (f) => f.properties.monument_xml_id === selectedMonumentId
      );
      if (feature?.geometry) {
        const [lng, lat] = feature.geometry.coordinates;
        map.setView([lat, lng], Math.max(map.getZoom(), 10), { animate: true });
      }
    }
  }, [selectedMonumentId, monumentData, map]);

  return null;
}

// ─── Monument Layer ────────────────────────────────

type MonumentGroup = {
  lat: number;
  lng: number;
  features: ApiMapMonumentFeature[];
};

function MonumentLayer({
  monumentData,
  selectedMonumentId,
  onMonumentClick,
}: {
  monumentData: ApiMapMonumentFeatureCollection;
  selectedMonumentId?: string | null;
  onMonumentClick?: (xmlId: string) => void;
}) {
  const getText = useLocalizedText();

  // Group features by exact coordinate so overlapping monuments collapse into
  // one bubble with a summed inscription count.
  const groups = useMemo<MonumentGroup[]>(() => {
    const byCoord = new Map<string, MonumentGroup>();
    for (const f of monumentData.features) {
      if (!f.geometry) continue;
      const [lng, lat] = f.geometry.coordinates;
      const key = `${lng.toFixed(6)}|${lat.toFixed(6)}`;
      let group = byCoord.get(key);
      if (!group) {
        group = { lat, lng, features: [] };
        byCoord.set(key, group);
      }
      group.features.push(f);
    }
    return Array.from(byCoord.values());
  }, [monumentData]);

  return (
    <>
      {groups.map((group) => {
        const totalCount = group.features.reduce(
          (sum, f) => sum + f.properties.inscription_count,
          0
        );
        const isSelected = group.features.some(
          (f) => f.properties.monument_xml_id === selectedMonumentId
        );
        const key = group.features.map((f) => f.properties.monument_xml_id).join('|');
        const primary = group.features[0];
        const isSingle = group.features.length === 1;

        return (
          <Marker
            key={key}
            position={[group.lat, group.lng]}
            icon={createMonumentBubbleIcon(totalCount, isSelected)}
            eventHandlers={{
              click: () => {
                // With multiple monuments at the same point, default to the
                // first; the tooltip lists all of them so the user can still
                // navigate via the sidebar hierarchy tree.
                onMonumentClick?.(primary.properties.monument_xml_id);
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={0.95}>
              <div style={{ textAlign: 'center' }}>
                {isSingle ? (
                  <>
                    <strong>
                      {getText({
                        en: primary.properties.monument_name_en || '',
                        hy: primary.properties.monument_name_hy || '',
                      })}
                    </strong>
                    <br />
                    <span style={{ fontSize: 11, color: '#666' }}>
                      {primary.properties.place_name_en}
                      {primary.properties.region_name_en
                        ? `, ${primary.properties.region_name_en}`
                        : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <strong>{group.features.length} monuments here</strong>
                    {group.features.map((f) => (
                      <div
                        key={f.properties.monument_xml_id}
                        style={{ fontSize: 11, color: '#666', marginTop: 4 }}
                      >
                        {getText({
                          en: f.properties.monument_name_en || '',
                          hy: f.properties.monument_name_hy || '',
                        })}{' '}
                        ({f.properties.inscription_count})
                      </div>
                    ))}
                  </>
                )}
              </div>
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}

// ─── Selected inscription highlight ring ───────────

function SelectionHighlight({
  lat,
  lng,
  id,
}: {
  lat: number | null;
  lng: number | null;
  id: number | null;
}) {
  if (lat == null || lng == null || id == null) return null;
  return (
    <CircleMarker
      key={`highlight-${id}`}
      center={[lat, lng]}
      radius={18}
      pathOptions={{
        color: '#f59e0b',
        weight: 3,
        fillColor: '#f59e0b',
        fillOpacity: 0.15,
        dashArray: '6 4',
      }}
    />
  );
}

// ─── Main MapView ──────────────────────────────────

export function MapView({
  monumentData,
  selectedInscription,
  selectedMonumentId,
  onMonumentClick,
  loading = false,
  error = null,
  center = [40.0, 46.7],
  zoom = 9,
}: MapViewProps) {
  const selLat = selectedInscription?.latitude ?? null;
  const selLng = selectedInscription?.longitude ?? null;
  const selId = selectedInscription?.id ?? null;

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
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          selectedInscriptionLat={selLat}
          selectedInscriptionLng={selLng}
          selectedMonumentId={selectedMonumentId}
          monumentData={monumentData}
        />

        {monumentData && (
          <MonumentLayer
            monumentData={monumentData}
            selectedMonumentId={selectedMonumentId}
            onMonumentClick={onMonumentClick}
          />
        )}

        <SelectionHighlight lat={selLat} lng={selLng} id={selId} />
      </MapContainer>
    </div>
  );
}
