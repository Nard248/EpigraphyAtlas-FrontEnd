/**
 * API Response Types
 * Based on FRONTEND_INTEGRATION_GUIDE.md and verified against live API responses.
 */

// ─── Pagination ────────────────────────────────────────────

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ─── Compact List Item Types (nested in detail responses) ──

export interface ApiCountryListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  iso_code: string;
  latitude: number | null;
  longitude: number | null;
}

export interface ApiRegionListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  country_name: string;
}

export interface ApiPlaceListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  place_type_name: string | null;
  region_name: string | null;
}

export interface ApiMonumentListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  monument_type_en: string;
  place_name: string | null;
  display_latitude: number | null;
  display_longitude: number | null;
}

export interface ApiSubMonumentListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  submonument_type_en: string;
  monument_name: string | null;
}

export interface ApiObjectTypeListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
}

export interface ApiMaterialListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
}

export interface ApiScriptListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
}

export interface ApiTechniqueListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
}

export interface ApiInscriptionTypeListItem {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
}

export interface ApiBibliographyListItem {
  id: number;
  xml_id: string;
  author: string;
  title: string;
  date_published: string;
}

// ─── Geographic Hierarchy (full models) ────────────────────

export interface ApiCountry {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  name_hy_latn: string;
  alt_names_en: string;
  alt_names_hy: string;
  iso_code: string;
  latitude: number | null;
  longitude: number | null;
  wikidata_id: string;
  geonames_id: string;
  pleiades_id: string;
  notes: string;
}

export interface ApiRegion {
  id: number;
  xml_id: string;
  country: number;
  country_detail: ApiCountryListItem;
  place_type: number | null;
  name_en: string;
  name_hy: string;
  name_hy_latn: string;
  alt_names_en: string;
  alt_names_hy: string;
  latitude: number | null;
  longitude: number | null;
  wikidata_id: string;
  geonames_id: string;
  pleiades_id: string;
  notes: string;
}

export interface ApiPlaceType {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en: string;
}

export interface ApiPlace {
  id: number;
  xml_id: string;
  region: number | null;
  region_detail: ApiRegionListItem | null;
  place_type: number | null;
  place_type_detail: ApiPlaceType | null;
  name_en: string;
  name_hy: string;
  name_hy_latn: string;
  alt_names: string;
  location: GeoJSONPoint | null;
  latitude: number | null;
  longitude: number | null;
  wikidata_id: string;
  geonames_id: string;
  notes: string;
  full_location_name: string;
}

export interface ApiMonument {
  id: number;
  xml_id: string;
  place: number | null;
  place_detail: ApiPlaceListItem | null;
  monument_type_en: string;
  monument_type_hy: string;
  name_en: string;
  name_hy: string;
  name_hy_latn: string;
  alt_names_en: string;
  alt_names_hy: string;
  latitude: number | null;
  longitude: number | null;
  display_latitude: number | null;
  display_longitude: number | null;
  wikipedia_id: string;
  geonames_id: string;
  pleiades_id: string;
  external_links: string;
  notes: string;
  full_location_name: string;
  inscription_count: number;
}

export interface ApiSubMonument {
  id: number;
  xml_id: string;
  monument: number | null;
  monument_detail: ApiMonumentListItem | null;
  submonument_type_en: string;
  submonument_type_hy: string;
  name_en: string;
  name_hy: string;
  name_hy_latn: string;
  alt_names_en: string;
  alt_names_hy: string;
  latitude: number | null;
  longitude: number | null;
  display_latitude: number | null;
  display_longitude: number | null;
  external_links: string;
}

// ─── Authority / Master Data ───────────────────────────────

export interface ApiCondition {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en: string;
  description_hy: string;
}

export interface ApiObjectType {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en?: string;
  description_hy?: string;
}

// Provenance of a record (which dataset / team it came from)
export interface ApiSourceListItem {
  id: number;
  xml_id: string;   // SRC_ARMEPIDOC | SRC_COMMUNITY_NAREK_C | …
  name: string;
  color: string;    // map marker colour (#rrggbb), assigned once by the backend; may be ''
}

export interface ApiSource extends ApiSourceListItem {
  description: string;
  url: string;
  notes: string;
  inscription_count: number;
}

export interface ApiMaterial {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en?: string;
  description_hy?: string;
  aat_id?: string;
  aat_uri?: string;
  eagle_uri?: string;
  relation_type_eagle?: string;
}

export interface ApiScript {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en?: string;
  description_hy?: string;
  note_en?: string;
  note_hy?: string;
}

export interface ApiTechnique {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en?: string;
  description_hy?: string;
}

export interface ApiInscriptionType {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en?: string;
  description_hy?: string;
}

export interface ApiBibliography {
  id: number;
  xml_id: string;
  urn: string;
  author: string;
  title: string;
  date_published: string;
  part_of: string;
  publisher: string;
  pub_place: string;
  pages: string;
  url: string;
  notes: string;
}

export interface ApiPeriod {
  id: number;
  xml_id: string;
  label_en: string;
  label_hy: string;
  date_start: number | null;
  date_end: number | null;
}

// ─── Inscription ───────────────────────────────────────────

export interface ApiInscriptionImage {
  id: number;
  inscription: number;
  image: string | null;
  image_url: string;
  image_url_full: string | null;
  thumbnail_url: string | null;
  medium_url: string | null;
  description_en: string;
  description_hy: string;
  photographer: string;
  date_taken: string;
  is_drawing: boolean;
  /** photograph | drawing | page_scan — a scan of a publication is not a photograph of the stone */
  kind?: 'photograph' | 'drawing' | 'page_scan';
  kind_label?: string;
  folder_link: string;
  display_order: number;
  /** This file's EXIF Orientation tag is known wrong; ignore it, the stored pixels are correct. */
  ignore_exif_orientation?: boolean;
}

export interface ApiInscriptionDocument {
  id: number;
  inscription: number;
  document: string | null;
  document_url: string | null;
  original_filename: string;
  title: string;
  document_type: 'pdf' | 'article' | 'book_chapter' | 'other';
  display_order: number;
}

export interface ApiInscriptionBibliographyCitation {
  id: number;
  inscription: number;
  bibliography: number;
  bibliography_detail: ApiBibliographyListItem;
  cited_page: string;
}

// Inscription list item (compact, from /api/inscriptions/)
export interface ApiInscriptionListItem {
  id: number;
  xml_id: string;
  title_en: string;
  title_hy: string;
  object_type_name: string | null;
  monument_name: string | null;
  place_name: string | null;
  date_gregorian: string;
  display_date: string;
  latitude: number | null;
  longitude: number | null;
  thumbnail: string | null;
  source_xml_id: string | null;
  source_name: string | null;
  /** The map marker colour for this record's source (#rrggbb), so a marker is never grey while
   * a separate sources request is still in flight. */
  source_color?: string | null;
  /** Facet values and the reading badge, so a list row needs no extra request */
  place_xml_id?: string | null;
  monument_type?: string | null;
  condition_name?: string | null;
  edition_basis?: string;
}

export interface ApiLicence {
  name: string;
  url: string;
  /** Rights statement for the images, which the text licence does not cover */
  images: string;
}

// Inscription detail (full, from /api/inscriptions/:id/ — :id is the identifier, e.g. ART0042)
export interface ApiInscriptionDetail {
  id: number;
  xml_id: string;
  title_en: string;
  title_hy: string;

  // Publication: permanent address, the TEI published next to it, suggested citation, licence.
  // Optional so a client built before the backend deploy keeps compiling against old responses.
  /** What the reading rests on: image | print | document | none */
  edition_basis?: string;
  edition_basis_label?: string;
  permalink?: string;
  tei_url?: string;
  citation?: string;
  licence?: ApiLicence;
  former_identifiers?: string[];

  // FK IDs (writable)
  monument: number | null;
  submonument: number | null;
  object_type: number | null;
  material: number | null;
  technique: number | null;
  condition: number | null;
  source: number | null;
  source_record_id: string;
  place: number | null;            // settlement-level location (no monument known)

  // Nested detail objects (read-only)
  monument_detail: ApiMonumentListItem | null;
  submonument_detail: ApiSubMonumentListItem | null;
  place_detail: ApiPlaceListItem | null;
  source_detail: ApiSource | null;   // the whole source record: its description and address
  object_type_detail: ApiObjectTypeListItem | null;
  material_detail: ApiMaterialListItem | null;
  technique_detail: ApiTechniqueListItem | null;
  condition_detail: ApiCondition | null;

  // M2M fields
  scripts: number[];
  scripts_detail: ApiScriptListItem[];
  inscription_types: number[];
  inscription_types_detail: ApiInscriptionTypeListItem[];

  // Dimensions
  dimensions_h: number | null;
  dimensions_w: number | null;
  dimensions_d: number | null;
  line_count: number | null;

  // Layout
  layout_en: string;
  layout_hy: string;

  // Location (computed, read-only)
  latitude: number | null;
  longitude: number | null;
  location_display: string;

  // Dating
  date_text: string;
  date_armenian: string;
  date_gregorian: string;
  date_gregorian_int: number | null;
  date_not_before: number | null;
  date_not_after: number | null;
  date_precision: string;
  date_evidence: string;
  display_date: string;

  // Text content
  edition_xml: string;           // Raw TEI XML fragment (source of truth)
  edition_html: string;          // Server-rendered HTML (read-only)
  edition_diplomatic: string;
  edition_interpretive: string;
  translation_en: string;
  translation_hy: string;
  commentary_en: string;
  commentary_hy: string;

  // Backup xml_ids for FK references
  monument_xml_id: string;
  submonument_xml_id: string;
  object_type_xml_id: string;
  material_xml_id: string;
  script_xml_id: string;
  technique_xml_id: string;
  condition_xml_id: string;
  inscription_type_xml_id: string;

  notes: string;

  // Related
  images: ApiInscriptionImage[];
  documents: ApiInscriptionDocument[];
  bibliography_citations: ApiInscriptionBibliographyCitation[];

  created_at: string;
  updated_at: string;
}

// ─── GeoJSON — Individual Inscriptions (/api/map-data/) ───

export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GeoJSONFeatureProperties {
  id: number;
  xml_id: string;
  title_en: string;
  title_hy: string;
  object_type_en: string | null;
  object_type_hy: string | null;
  inscription_type_en: string | null;
  monument_name_en: string | null;
  monument_name_hy: string | null;
  place_name_en: string | null;
  place_name_hy: string | null;
  date_gregorian: string;
  display_date: string;
  thumbnail: string | null;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONPoint;
  properties: GeoJSONFeatureProperties;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

// ─── GeoJSON — Monument Groups (/api/map-monuments/) ──────

export interface ApiMapMonumentInscription {
  id: number;
  xml_id: string;
  title_en: string;
  title_hy: string;
  thumbnail: string | null;
  display_date: string;
  object_type_en: string | null;
  submonument_name_en: string | null;
}

export interface ApiMapMonumentProperties {
  monument_id: number;
  monument_xml_id: string;
  monument_name_en: string;
  monument_name_hy: string;
  monument_type: string;
  place_name_en: string | null;
  place_name_hy: string | null;
  region_name_en: string | null;
  country_name_en: string | null;
  inscription_count: number;
  inscriptions: ApiMapMonumentInscription[];
}

export interface ApiMapMonumentFeature {
  type: 'Feature';
  geometry: GeoJSONPoint | null;
  properties: ApiMapMonumentProperties;
}

export interface ApiMapMonumentFeatureCollection {
  type: 'FeatureCollection';
  features: ApiMapMonumentFeature[];
}

// ─── Place Hierarchy (/api/places/hierarchy/) ──────────────

export interface ApiPlaceHierarchyMonument {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  monument_type: string;
  inscription_count: number;
}

export interface ApiPlaceHierarchyPlace {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  type: 'place';
  place_type: string;
  monuments: ApiPlaceHierarchyMonument[];
}

export interface ApiPlaceHierarchyRegion {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  type: 'region';
  places: ApiPlaceHierarchyPlace[];
}

export interface ApiPlaceHierarchyCountry {
  id: number;
  xml_id: string;
  name_en: string;
  name_hy: string;
  type: 'country';
  regions: ApiPlaceHierarchyRegion[];
}

// ─── Statistics (/api/stats/) ──────────────────────────────

export interface ApiStatistics {
  total_inscriptions: number;
  total_monuments: number;
  total_places: number;
  by_object_type: Record<string, number>;
  by_inscription_type: Record<string, number>;
  by_century: Record<string, number>;
  by_monument: Record<string, number>;
  by_country: Record<string, number>;
  by_source: Record<string, number>;
  by_condition: Record<string, number>;
  /** How many readings rest on print / a contributor's record / an image / nothing yet */
  by_edition_basis: Record<string, number>;
  coverage: {
    with_edition: number;
    without_edition: number;
    with_translation_en: number;
    with_translation_hy: number;
    with_images: number;
    /** photographs of the stone — page scans of a publication are counted separately */
    with_photograph: number;
    with_drawing: number;
    with_page_scan: number;
    with_bibliography: number;
    with_coordinates: number;
  };
  dated_records: number;
  earliest_year: number | null;
  latest_year: number | null;
  last_revised: string | null;
}

// ─── Filter Parameters ─────────────────────────────────────

export interface ApiInscriptionFilters {
  // FK filters by ID
  object_type?: number;
  monument?: number;
  monument__place?: number;
  monument__place__region?: number;
  monument__place__region__country?: number;
  material?: number;
  technique?: number;
  condition?: number;
  scripts?: number;
  inscription_types?: number;

  // FK filters by xml_id
  object_type__xml_id?: string;
  monument__xml_id?: string;
  material__xml_id?: string;
  inscription_type__xml_id?: string;
  source__xml_id?: string;
  place__xml_id?: string;
  scripts__xml_id?: string;
  technique__xml_id?: string;
  submonument__xml_id?: string;
  /** inscriptions citing a bibliography entry (BIBL_…) */
  bibliography?: string;

  // Facets (see core/filters.py): a settlement covers records on a monument and records
  // recorded only at settlement level; the year range keeps records dated to a span.
  settlement?: string;
  monument_type?: string;
  condition__xml_id?: string;
  edition_basis?: string;
  has_edition?: boolean;
  has_image?: boolean;
  year_from?: number;
  year_to?: number;

  // Date filters
  date_gregorian_int?: number;
  date_gregorian_int__gte?: number;
  date_gregorian_int__lte?: number;

  // Text search
  search?: string;

  // Ordering
  ordering?: string;

  // Pagination
  page?: number;
  page_size?: number;
}

// ─── Vocabularies (/api/vocabularies/) ─────────────────────

export interface ApiVocabularyTerm {
  xml_id: string;
  name_en: string;
  name_hy: string;
  description_en: string;
  description_hy: string;
  /** How many records use the term */
  records: number;
}

export interface ApiVocabularies {
  identifiers: { prefix: string; meaning: string; urn: string }[];
  vocabularies: {
    object_types: ApiVocabularyTerm[];
    inscription_types: ApiVocabularyTerm[];
    materials: ApiVocabularyTerm[];
    techniques: ApiVocabularyTerm[];
    scripts: ApiVocabularyTerm[];
    conditions: ApiVocabularyTerm[];
    sources: { xml_id: string; name: string; description: string; url: string; records: number }[];
    edition_basis: { value: string; label: string }[];
    image_kinds: { value: string; label: string }[];
  };
}

// ==================== Search (GET /api/search/, backend core/search_engine.py) ====================

export type ApiSearchKind = 'place' | 'monument' | 'submonument' | 'term' | 'bibliography' | 'inscription';

export interface ApiSearchSnippet {
  field: string;
  label: string;
  /** HTML: the matched words in <mark>, everything else escaped by the server */
  html: string;
}

export interface ApiSearchHit {
  kind: ApiSearchKind;
  id: string;
  title: string;
  title_hy: string;
  subtitle: string;
  url: string | null;
  api_url: string | null;
  score: number | null;
  /** how the words were found: as written, through a spelling variant, or by similarity */
  match: 'exact' | 'spelling' | 'fuzzy' | null;
  matched_fields: string[];
  snippets: ApiSearchSnippet[];
  date: { text: string | null; not_before: number | null; not_after: number | null } | null;
  location: { lat: number; lon: number } | null;
  distance_km?: number;
  thumbnail: string | null;
  meta: Record<string, string | boolean | null | string[]>;
}

export interface ApiSearchFacetValue {
  value: string;
  label: string;
  count: number;
}

export interface ApiSearchTerm {
  text: string;
  key: string | null;
  phrase: boolean;
}

export interface ApiSearchResponse {
  query: {
    q: string;
    mode: 'match' | 'fuzzy' | 'browse';
    terms: ApiSearchTerm[];
    excluded: ApiSearchTerm[];
    scopes: string[];
    kinds: string[];
    filters: Record<string, string[]>;
    year_from: number | null;
    year_to: number | null;
    sort: string;
  };
  count: number;
  page: number;
  page_size: number;
  pages: number;
  next: string | null;
  previous: string | null;
  results: ApiSearchHit[];
  facets?: Record<string, ApiSearchFacetValue[]>;
  did_you_mean?: string | null;
}

export interface ApiSearchSuggestion {
  kind: ApiSearchKind;
  id: string;
  title: string;
  title_hy: string;
  subtitle: string;
  url: string | null;
  api_url: string | null;
}
