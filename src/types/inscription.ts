import type { BilingualText, Coordinates, CoordinatePrecision } from './common';
import type { Monument, SubMonument } from './place';

export interface InscriptionDate {
  armenian?: string;                     // Armenian calendar (e.g., "ՉԻ-720")
  gregorian: string;                     // Gregorian year string (e.g., "1271")
  gregorianInt?: number | null;          // Gregorian year as integer
  displayText: string;                   // "Armenian year 720 (1271 CE)"
  precision?: string;                    // exact, approximate, etc.
  evidence?: string;                     // internal-date, external-date, etc.
}

export interface InscriptionImage {
  url: string;
  thumbnailUrl?: string;
  mediumUrl?: string;
  caption: BilingualText;
  isDrawing: boolean;
  /** photograph | drawing | page_scan */
  kind?: 'photograph' | 'drawing' | 'page_scan';
  kindLabel?: string;
  /** This file's EXIF Orientation tag is wrong; the browser must not use it to rotate the image. */
  ignoreExifOrientation: boolean;
}

export interface TypeReference {
  id: number;
  xmlId: string;
  label: BilingualText;
}

export interface InscriptionLocation {
  locationDisplay: string;               // "Cathedral, Gandzasar Monastery, Vank"
  layout?: BilingualText;                // Physical position description
}

export interface BibliographyCitation {
  id: number;
  author: string;
  title: string;
  datePublished: string;
  citedPage: string;
}

export interface Dimensions {
  height: number | null;
  width: number | null;
  depth: number | null;
  lineCount: number | null;
}

export interface Inscription {
  id: number;
  xmlId: string;
  title: BilingualText;

  // Geographic hierarchy
  monument?: Monument;
  submonument?: SubMonument;
  coordinates?: Coordinates;
  coordinatePrecision: CoordinatePrecision;
  location: InscriptionLocation;

  // Classification
  objectType?: TypeReference;
  inscriptionTypes: TypeReference[];     // M2M
  material?: TypeReference;
  technique?: TypeReference;
  condition?: TypeReference & { description?: BilingualText };
  scripts: TypeReference[];              // M2M

  // Dating
  date: InscriptionDate;

  // Text content
  editionDiplomatic?: string;
  editionInterpretive?: string;
  translations: {
    hy?: string;                         // Modern Armenian translation
    en?: string;                         // English translation
  };
  commentary?: BilingualText;

  // Physical
  dimensions?: Dimensions;

  // Media & references
  images: InscriptionImage[];
  bibliography: BibliographyCitation[];

  // Provenance (which dataset / team the record came from)
  source?: { xmlId: string; name: string };

  notes?: string;
}

// Filter options for the UI
export interface InscriptionFilters {
  objectType?: string;                   // Filter by object type xml_id
  inscriptionType?: string;              // Filter by inscription type xml_id
  monument?: string;                     // Filter by monument xml_id
  site?: string;                         // Filter by place
  dateFrom?: number;                     // Gregorian year start
  dateTo?: number;                       // Gregorian year end
  searchText?: string;                   // Free text search
}
