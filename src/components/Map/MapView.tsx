import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, useMap, GeoJSON, Marker, CircleMarker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import type {
  GeoJSONFeatureCollection,
  GeoJSONFeature,
  ApiMapMonumentFeatureCollection,
  ApiMapMonumentFeature,
} from '../../api';
import { useLocalizedText } from '../../context/LanguageContext';
import { useMapZoom } from '../../hooks/useMapZoom';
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

// ─── Icon factories ────────────────────────────────

/** Teardrop marker for individual inscriptions */
const createInscriptionIcon = (color: string, selected = false) => {
  const size = selected ? 30 : 24;
  const extraStyle = selected
    ? 'animation: marker-pulse 1.5s ease-in-out infinite; filter: drop-shadow(0 0 6px rgba(245,158,11,0.6));'
    : '';
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: ${size}px; height: ${size}px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ${extraStyle}
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

/** Monument bubble with visible count number */
const createMonumentBubbleIcon = (count: number, selected = false) => {
  const size = 28 + Math.min(count * 3, 20);
  const bg = selected ? '#f59e0b' : '#b45309';
  const border = selected ? '3px solid #fff' : '2px solid rgba(255,255,255,0.8)';
  const shadow = selected ? '0 0 0 4px rgba(245,158,11,0.3), 0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.3)';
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

// Color mapping for inscription types
const typeColors: Record<string, string> = {
  'donation': '#2563eb',
  'construction': '#16a34a',
  'commemorative': '#9333ea',
  'epitaph': '#dc2626',
};

const getColorForType = (inscriptionType: string | null): string => {
  if (!inscriptionType) return '#6b7280';
  const lower = inscriptionType.toLowerCase();
  for (const [key, color] of Object.entries(typeColors)) {
    if (lower.includes(key)) return color;
  }
  return '#6b7280';
};

// ─── Props ─────────────────────────────────────────

interface MapViewProps {
  mapData: GeoJSONFeatureCollection | null;
  monumentData?: ApiMapMonumentFeatureCollection | null;
  selectedId: number | null;
  selectedMonumentId?: string | null;
  onFeatureClick: (id: number) => void;
  onMonumentClick?: (monumentXmlId: string) => void;
  loading?: boolean;
  error?: string | null;
  center?: [number, number];
  zoom?: number;
}

// ─── MapController ─────────────────────────────────

function MapController({
  selectedId,
  mapData,
  selectedMonumentId,
  monumentData,
}: {
  selectedId: number | null;
  mapData: GeoJSONFeatureCollection | null;
  selectedMonumentId?: string | null;
  monumentData?: ApiMapMonumentFeatureCollection | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedId && mapData) {
      const feature = mapData.features.find((f) => f.properties.id === selectedId);
      if (feature) {
        const [lng, lat] = feature.geometry.coordinates;
        map.setView([lat, lng], Math.max(map.getZoom(), 12), { animate: true });
      }
    }
  }, [selectedId, mapData, map]);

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

// ─── Monument Layer (clustered view) ───────────────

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

  return (
    <>
      {monumentData.features.map((feature: ApiMapMonumentFeature) => {
        if (!feature.geometry) return null;
        const props = feature.properties;
        const [lng, lat] = feature.geometry.coordinates;
        const isSelected = props.monument_xml_id === selectedMonumentId;
        const name = getText({
          en: props.monument_name_en || '',
          hy: props.monument_name_hy || '',
        });

        return (
          <Marker
            key={props.monument_xml_id}
            position={[lat, lng]}
            icon={createMonumentBubbleIcon(props.inscription_count, isSelected)}
            eventHandlers={{
              click: () => onMonumentClick?.(props.monument_xml_id),
            }}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={0.95}>
              <div style={{ textAlign: 'center' }}>
                <strong>{name}</strong>
                <br />
                <span style={{ fontSize: 11, color: '#666' }}>
                  {props.place_name_en}{props.region_name_en ? `, ${props.region_name_en}` : ''}
                </span>
              </div>
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}

// ─── Inscription Layer (zoomed-in view) ────────────

function InscriptionLayer({
  mapData,
  selectedId,
  onFeatureClick,
}: {
  mapData: GeoJSONFeatureCollection;
  selectedId: number | null;
  onFeatureClick: (id: number) => void;
}) {
  const getText = useLocalizedText();

  const geoJsonOptions = useMemo(() => ({
    pointToLayer: (feature: GeoJSONFeature, latlng: L.LatLng) => {
      const props = feature.properties;
      const isSelected = props.id === selectedId;
      const color = isSelected ? '#f59e0b' : getColorForType(props.inscription_type_en);
      return L.marker(latlng, {
        icon: createInscriptionIcon(color, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
      });
    },
    onEachFeature: (feature: GeoJSONFeature, layer: L.Layer) => {
      const props = feature.properties;
      const title = getText({ en: props.title_en, hy: props.title_hy });
      const monumentName = getText({
        en: props.monument_name_en || '',
        hy: props.monument_name_hy || '',
      });
      const placeName = getText({
        en: props.place_name_en || '',
        hy: props.place_name_hy || '',
      });

      layer.bindPopup(`
        <div class="marker-popup">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">
            ${props.xml_id}
          </h3>
          <p style="margin: 0 0 4px 0; font-size: 13px;">
            ${title}
          </p>
          <p style="margin: 0; font-size: 12px; color: #666;">
            ${props.display_date || ''} &bull; ${monumentName || placeName}
          </p>
          ${props.inscription_type_en ? `
            <span style="
              display: inline-block; font-size: 11px; font-weight: 500;
              color: #2563eb; background: #dbeafe;
              padding: 2px 8px; border-radius: 4px; margin-top: 8px;
            ">${props.inscription_type_en}</span>
          ` : ''}
        </div>
      `);

      layer.on('click', () => onFeatureClick(props.id));
    },
  }), [selectedId, onFeatureClick, getText]);

  return (
    <GeoJSON
      key={`inscriptions-${selectedId}-${mapData.features.length}`}
      data={mapData}
      pointToLayer={geoJsonOptions.pointToLayer}
      onEachFeature={geoJsonOptions.onEachFeature}
    />
  );
}

// ─── Selected inscription highlight ring ───────────
// Always rendered (regardless of zoom) so the selection is visible
// even when the layer hasn't switched yet

function SelectionHighlight({
  selectedId,
  mapData,
}: {
  selectedId: number | null;
  mapData: GeoJSONFeatureCollection | null;
}) {
  if (!selectedId || !mapData) return null;

  const feature = mapData.features.find((f) => f.properties.id === selectedId);
  if (!feature) return null;

  const [lng, lat] = feature.geometry.coordinates;

  return (
    <CircleMarker
      key={`highlight-${selectedId}`}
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

// ─── Zoom-aware layer switcher ─────────────────────

function ZoomLayerSwitcher({
  mapData,
  monumentData,
  selectedId,
  selectedMonumentId,
  onFeatureClick,
  onMonumentClick,
}: {
  mapData: GeoJSONFeatureCollection | null;
  monumentData?: ApiMapMonumentFeatureCollection | null;
  selectedId: number | null;
  selectedMonumentId?: string | null;
  onFeatureClick: (id: number) => void;
  onMonumentClick?: (xmlId: string) => void;
}) {
  const { isClusteredView } = useMapZoom();

  if (isClusteredView && monumentData) {
    return (
      <MonumentLayer
        monumentData={monumentData}
        selectedMonumentId={selectedMonumentId}
        onMonumentClick={onMonumentClick}
      />
    );
  }

  if (mapData) {
    return (
      <InscriptionLayer
        mapData={mapData}
        selectedId={selectedId}
        onFeatureClick={onFeatureClick}
      />
    );
  }

  return null;
}

// ─── Main MapView ──────────────────────────────────

export function MapView({
  mapData,
  monumentData,
  selectedId,
  selectedMonumentId,
  onFeatureClick,
  onMonumentClick,
  loading = false,
  error = null,
  center = [40.0, 46.7],
  zoom = 9,
}: MapViewProps) {

  if (error) {
    return (
      <div className="map-error" style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '1rem',
        color: '#dc2626',
        background: '#fef2f2',
      }}>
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
        <div style={{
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
        }}>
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
          selectedId={selectedId}
          mapData={mapData}
          selectedMonumentId={selectedMonumentId}
          monumentData={monumentData}
        />

        <ZoomLayerSwitcher
          mapData={mapData}
          monumentData={monumentData}
          selectedId={selectedId}
          selectedMonumentId={selectedMonumentId}
          onFeatureClick={onFeatureClick}
          onMonumentClick={onMonumentClick}
        />

        {/* Selection highlight — always visible regardless of zoom layer */}
        <SelectionHighlight selectedId={selectedId} mapData={mapData} />
      </MapContainer>
    </div>
  );
}
