import type { BilingualText } from './common';

// Generic authority item structure
export interface AuthorityItem {
  id: number;
  xmlId: string;
  name: BilingualText;
  description?: BilingualText;
}

// Semantic type aliases — extend AuthorityItem with domain context
export type ObjectType = AuthorityItem;
export type InscriptionType = AuthorityItem;
export type Material = AuthorityItem;
export type Technique = AuthorityItem;
export type Condition = AuthorityItem;

// Scripts have an additional note field
export interface Script extends AuthorityItem {
  note?: BilingualText;
}

// Historical periods
export interface HistoricalPeriod {
  id: number;
  xmlId: string;
  label: BilingualText;
  dateRange: {
    notBefore: number | null;
    notAfter: number | null;
  };
}

// Complete authority data structure
export interface AuthorityData {
  objectTypes: ObjectType[];
  inscriptionTypes: InscriptionType[];
  materials: Material[];
  techniques: Technique[];
  scripts: Script[];
  conditions: Condition[];
  periods: HistoricalPeriod[];
}
