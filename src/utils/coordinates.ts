import type { CoordinatePrecision } from '../types';
import type { ApiInscriptionDetail } from '../api';

/**
 * Determine coordinate precision by comparing inscription coordinates
 * with the monument's display coordinates.
 *
 * - 'exact': inscription has its own coordinates distinct from monument
 * - 'monument': coordinates inherited from the monument
 * - 'place': monument has no coords, fell back to place-level
 * - 'none': no coordinates at all
 */
export function determineCoordinatePrecision(
  detail: ApiInscriptionDetail
): CoordinatePrecision {
  if (!detail.latitude || !detail.longitude) return 'none';
  if (!detail.monument_detail) return 'exact';

  const monLat = detail.monument_detail.display_latitude;
  const monLng = detail.monument_detail.display_longitude;

  if (!monLat || !monLng) return 'place';

  const latMatch = Math.abs(detail.latitude - monLat) < 0.0001;
  const lngMatch = Math.abs(detail.longitude - monLng) < 0.0001;

  return (latMatch && lngMatch) ? 'monument' : 'exact';
}

export function getPrecisionLabel(precision: CoordinatePrecision): { en: string; hy: string } {
  switch (precision) {
    case 'exact': return { en: 'Exact location', hy: 'Exact location' };
    case 'monument': return { en: 'Monument-level', hy: 'Monument-level' };
    case 'place': return { en: 'Place-level', hy: 'Place-level' };
    case 'region': return { en: 'Region-level', hy: 'Region-level' };
    case 'none': return { en: 'No location', hy: 'No location' };
  }
}

export function getPrecisionColor(precision: CoordinatePrecision): string {
  switch (precision) {
    case 'exact': return '#16a34a';    // green
    case 'monument': return '#2563eb'; // blue
    case 'place': return '#d97706';    // amber
    case 'region': return '#d97706';   // amber
    case 'none': return '#9ca3af';     // gray
  }
}
