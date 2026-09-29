/**
 * Mappers to convert API response types to internal application types
 */

import type {
  ApiInscriptionListItem,
  ApiInscriptionDetail,
  ApiInscriptionImage,
  ApiObjectType,
  ApiInscriptionType,
  ApiPlace,
  GeoJSONFeature,
  ApiInscriptionFilters,
} from '../api';

import type {
  Inscription,
  InscriptionImage,
  TypeReference,
  InscriptionFilters,
} from '../types';

import type { BilingualText, Coordinates } from '../types';

/**
 * Collapse repeated consecutive segments in a comma-joined location string,
 * e.g. "Katoghike Church, Dadivank, Dadivank" → "Katoghike Church, Dadivank".
 * The backend already does this for `location_display`; this guards the
 * client-side joins (and any stale data) so a name never shows twice in a row.
 */
export function dedupeLocationDisplay(value: string): string {
  const out: string[] = [];
  for (const seg of value.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (out[out.length - 1] !== seg) out.push(seg);
  }
  return out.join(', ');
}

/**
 * Map API inscription list item to internal Inscription type
 * Note: List items have limited data, so some fields will be empty
 */
export function mapApiListItemToInscription(item: ApiInscriptionListItem): Inscription {
  return {
    id: item.id,
    xmlId: item.xml_id,
    title: {
      en: item.title_en || '',
      hy: item.title_hy || '',
    },
    coordinates: item.latitude && item.longitude
      ? { lat: item.latitude, lng: item.longitude }
      : undefined,
    coordinatePrecision: item.latitude ? 'monument' : 'none', // Can't determine exact precision from list
    date: {
      gregorian: item.date_gregorian || '',
      displayText: item.display_date || '',
    },
    objectType: item.object_type_name
      ? { id: 0, xmlId: '', label: { en: item.object_type_name, hy: '' } }
      : undefined,
    inscriptionTypes: [],
    material: undefined,
    technique: undefined,
    condition: undefined,
    scripts: [],
    location: {
      locationDisplay: dedupeLocationDisplay([item.monument_name, item.place_name].filter(Boolean).join(', ')),
    },
    images: item.thumbnail
      ? [{ url: item.thumbnail, caption: { en: '', hy: '' }, isDrawing: false, ignoreExifOrientation: false }]
      : [],
    translations: {},
    bibliography: [],
    source: item.source_xml_id
      ? { xmlId: item.source_xml_id, name: item.source_name || item.source_xml_id }
      : undefined,
  };
}

/**
 * Map API inscription detail to internal Inscription type
 */
export function mapApiDetailToInscription(detail: ApiInscriptionDetail): Inscription {
  return {
    id: detail.id,
    xmlId: detail.xml_id,
    title: {
      en: detail.title_en || '',
      hy: detail.title_hy || '',
    },
    monument: detail.monument_detail
      ? {
          id: detail.monument_detail.id,
          xmlId: detail.monument_detail.xml_id,
          name: { en: detail.monument_detail.name_en, hy: detail.monument_detail.name_hy },
          monumentType: { en: detail.monument_detail.monument_type_en, hy: '' },
          inscriptionCount: 0,
          displayCoordinates: detail.monument_detail.display_latitude && detail.monument_detail.display_longitude
            ? { lat: detail.monument_detail.display_latitude, lng: detail.monument_detail.display_longitude }
            : undefined,
        }
      : undefined,
    submonument: detail.submonument_detail
      ? {
          id: detail.submonument_detail.id,
          xmlId: detail.submonument_detail.xml_id,
          name: { en: detail.submonument_detail.name_en, hy: detail.submonument_detail.name_hy },
          submonumentType: { en: detail.submonument_detail.submonument_type_en, hy: '' },
        }
      : undefined,
    coordinates: detail.latitude && detail.longitude
      ? { lat: detail.latitude, lng: detail.longitude }
      : undefined,
    coordinatePrecision: determineCoordinatePrecision(detail),
    location: {
      locationDisplay: dedupeLocationDisplay(detail.location_display || ''),
      layout: { en: detail.layout_en || '', hy: detail.layout_hy || '' },
    },
    date: {
      armenian: detail.date_armenian || undefined,
      gregorian: detail.date_gregorian || '',
      gregorianInt: detail.date_gregorian_int,
      displayText: detail.display_date || detail.date_text || '',
      precision: detail.date_precision || undefined,
      evidence: detail.date_evidence || undefined,
    },
    objectType: detail.object_type_detail
      ? {
          id: detail.object_type_detail.id,
          xmlId: detail.object_type_detail.xml_id,
          label: { en: detail.object_type_detail.name_en, hy: detail.object_type_detail.name_hy },
        }
      : undefined,
    inscriptionTypes: detail.inscription_types_detail.map((it) => ({
      id: it.id,
      xmlId: it.xml_id,
      label: { en: it.name_en, hy: it.name_hy },
    })),
    material: detail.material_detail
      ? {
          id: detail.material_detail.id,
          xmlId: detail.material_detail.xml_id,
          label: { en: detail.material_detail.name_en, hy: detail.material_detail.name_hy },
        }
      : undefined,
    technique: detail.technique_detail
      ? {
          id: detail.technique_detail.id,
          xmlId: detail.technique_detail.xml_id,
          label: { en: detail.technique_detail.name_en, hy: detail.technique_detail.name_hy },
        }
      : undefined,
    condition: detail.condition_detail
      ? {
          id: detail.condition_detail.id,
          xmlId: detail.condition_detail.xml_id,
          label: { en: detail.condition_detail.name_en, hy: detail.condition_detail.name_hy },
          description: {
            en: detail.condition_detail.description_en || '',
            hy: detail.condition_detail.description_hy || '',
          },
        }
      : undefined,
    scripts: detail.scripts_detail.map((s) => ({
      id: s.id,
      xmlId: s.xml_id,
      label: { en: s.name_en, hy: s.name_hy },
    })),
    dimensions: (detail.dimensions_h || detail.dimensions_w || detail.dimensions_d || detail.line_count)
      ? {
          height: detail.dimensions_h,
          width: detail.dimensions_w,
          depth: detail.dimensions_d,
          lineCount: detail.line_count,
        }
      : undefined,
    images: detail.images.map(mapApiImageToInscriptionImage),
    editionDiplomatic: detail.edition_diplomatic || undefined,
    editionInterpretive: detail.edition_interpretive || undefined,
    translations: {
      hy: detail.translation_hy || undefined,
      en: detail.translation_en || undefined,
    },
    commentary: (detail.commentary_en || detail.commentary_hy)
      ? { en: detail.commentary_en || '', hy: detail.commentary_hy || '' }
      : undefined,
    bibliography: detail.bibliography_citations.map((cit) => ({
      id: cit.id,
      author: cit.bibliography_detail.author || '',
      title: cit.bibliography_detail.title || '',
      datePublished: cit.bibliography_detail.date_published || '',
      citedPage: cit.cited_page || '',
    })),
    source: detail.source_detail
      ? { xmlId: detail.source_detail.xml_id, name: detail.source_detail.name }
      : undefined,
    notes: detail.notes || undefined,
  };
}

/**
 * Determine coordinate precision by comparing inscription coords with monument coords
 */
function determineCoordinatePrecision(
  detail: ApiInscriptionDetail
): 'exact' | 'monument' | 'place' | 'none' {
  if (!detail.latitude || !detail.longitude) return 'none';
  if (!detail.monument_detail) return 'exact'; // Has coords but no monument → must be direct

  const monLat = detail.monument_detail.display_latitude;
  const monLng = detail.monument_detail.display_longitude;

  // If monument has no coords but inscription does, inscription coords are from higher up
  if (!monLat || !monLng) return 'place';

  // Compare coords — if they match, it's monument-level
  const latMatch = Math.abs(detail.latitude - monLat) < 0.0001;
  const lngMatch = Math.abs(detail.longitude - monLng) < 0.0001;

  return (latMatch && lngMatch) ? 'monument' : 'exact';
}

/**
 * Map API image to internal InscriptionImage type
 */
export function mapApiImageToInscriptionImage(image: ApiInscriptionImage): InscriptionImage {
  // Construct full image URL if needed
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:8000';
  const imageUrl = image.image_url_full || image.image_url || image.image || '';

  // If the URL is relative or just a filename, prepend the media URL
  const fullUrl = imageUrl.startsWith('http')
    ? imageUrl
    : `${baseUrl}/media/${imageUrl}`;

  return {
    url: fullUrl,
    thumbnailUrl: image.thumbnail_url || undefined,
    mediumUrl: image.medium_url || undefined,
    caption: {
      en: image.description_en || '',
      hy: image.description_hy || '',
    },
    isDrawing: image.is_drawing,
    kind: image.kind,
    kindLabel: image.kind_label,
    ignoreExifOrientation: !!image.ignore_exif_orientation,
  };
}

/**
 * Map GeoJSON feature to a simplified marker data structure
 */
export interface MapMarker {
  id: number;
  xmlId: string;
  coordinates: Coordinates;
  title: BilingualText;
  objectType: BilingualText;
  inscriptionType: string | null;
  monumentName: BilingualText;
  placeName: BilingualText;
  dateGregorian: string;
  displayDate: string;
  thumbnail: string | null;
}

export function mapGeoJSONFeatureToMarker(feature: GeoJSONFeature): MapMarker {
  const [lng, lat] = feature.geometry.coordinates;
  const props = feature.properties;

  return {
    id: props.id,
    xmlId: props.xml_id,
    coordinates: { lat, lng },
    title: {
      en: props.title_en || '',
      hy: props.title_hy || '',
    },
    objectType: {
      en: props.object_type_en || '',
      hy: props.object_type_hy || '',
    },
    inscriptionType: props.inscription_type_en,
    monumentName: {
      en: props.monument_name_en || '',
      hy: props.monument_name_hy || '',
    },
    placeName: {
      en: props.place_name_en || '',
      hy: props.place_name_hy || '',
    },
    dateGregorian: props.date_gregorian,
    displayDate: props.display_date || '',
    thumbnail: props.thumbnail,
  };
}

/**
 * Map authority type to internal TypeReference
 */
export function mapApiTypeToReference(
  type: ApiObjectType | ApiInscriptionType | null | undefined
): TypeReference {
  if (!type) {
    return { id: 0, xmlId: '', label: { en: '', hy: '' } };
  }
  return {
    id: type.id,
    xmlId: type.xml_id,
    label: {
      en: type.name_en || '',
      hy: type.name_hy || '',
    },
  };
}

/**
 * Map API place to internal BilingualText for display
 */
export function mapApiPlaceToName(place: ApiPlace | null | undefined): BilingualText {
  if (!place) {
    return { en: '', hy: '' };
  }
  return {
    en: place.name_en || '',
    hy: place.name_hy || '',
  };
}

/**
 * Map internal InscriptionFilters to API filter parameters
 */
export function mapFiltersToApiParams(filters: InscriptionFilters): ApiInscriptionFilters {
  const apiFilters: ApiInscriptionFilters = {};

  if (filters.objectType) {
    apiFilters.object_type__xml_id = filters.objectType;
  }

  if (filters.inscriptionType) {
    apiFilters.inscription_type__xml_id = filters.inscriptionType;
  }

  if (filters.monument) {
    apiFilters.monument__xml_id = filters.monument;
  }

  if (filters.dateFrom) {
    apiFilters.date_gregorian_int__gte = filters.dateFrom;
  }

  if (filters.dateTo) {
    apiFilters.date_gregorian_int__lte = filters.dateTo;
  }

  if (filters.searchText) {
    apiFilters.search = filters.searchText;
  }

  return apiFilters;
}

/**
 * Map API filter parameters back to internal InscriptionFilters
 */
export function mapApiParamsToFilters(apiFilters: ApiInscriptionFilters): InscriptionFilters {
  return {
    objectType: apiFilters.object_type__xml_id,
    inscriptionType: apiFilters.inscription_type__xml_id,
    monument: apiFilters.monument__xml_id,
    dateFrom: apiFilters.date_gregorian_int__gte,
    dateTo: apiFilters.date_gregorian_int__lte,
    searchText: apiFilters.search,
  };
}
