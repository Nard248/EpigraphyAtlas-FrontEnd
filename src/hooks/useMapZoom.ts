import { useState, useEffect } from 'react';
import { useMap } from 'react-leaflet';

const CLUSTER_ZOOM_THRESHOLD = 11;

/**
 * Hook that tracks the current Leaflet map zoom level.
 * Must be used inside a MapContainer.
 */
export function useMapZoom() {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());

  useEffect(() => {
    const onZoomEnd = () => setZoom(map.getZoom());
    map.on('zoomend', onZoomEnd);
    return () => { map.off('zoomend', onZoomEnd); };
  }, [map]);

  return {
    zoom,
    isClusteredView: zoom <= CLUSTER_ZOOM_THRESHOLD,
  };
}
