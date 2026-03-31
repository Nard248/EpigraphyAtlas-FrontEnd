// Common types used across the application

export interface BilingualText {
  en: string;
  hy: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export type Language = 'en' | 'hy';

export interface DateRange {
  start: number | null;
  end: number | null;
}

export type CoordinatePrecision = 'exact' | 'monument' | 'place' | 'region' | 'none';

export interface FilterState {
  objectType: string | null;
  inscriptionType: string | null;
  monument: string | null;
  region: string | null;
  country: string | null;
  site: string | null;
  dateRange: DateRange;
}
