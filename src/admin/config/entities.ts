import type { AdminEntityConfig } from '../types';

// Content
import { inscriptionsConfig } from './inscriptions';

// Geography
import { countriesConfig } from './countries';
import { regionsConfig } from './regions';
import { placeTypesConfig } from './placeTypes';
import { placesConfig } from './places';
import { monumentsConfig } from './monuments';
import { submonumentsConfig } from './submonuments';

// Authority
import { objectTypesConfig } from './objectTypes';
import { inscriptionTypesConfig } from './inscriptionTypes';
import { materialsConfig } from './materials';
import { scriptsConfig } from './scripts';
import { techniquesConfig } from './techniques';
import { conditionsConfig } from './conditions';
import { periodsConfig } from './periods';
import { bibliographyConfig } from './bibliography';

// Media
import { inscriptionImagesConfig } from './inscriptionImages';
import { inscriptionDocumentsConfig } from './inscriptionDocuments';

// Links
import { inscriptionBibliographyConfig } from './inscriptionBibliography';

export const entityConfigs: AdminEntityConfig[] = [
  // Content
  inscriptionsConfig,
  // Geography
  countriesConfig,
  regionsConfig,
  placeTypesConfig,
  placesConfig,
  monumentsConfig,
  submonumentsConfig,
  // Authority
  objectTypesConfig,
  inscriptionTypesConfig,
  materialsConfig,
  scriptsConfig,
  techniquesConfig,
  conditionsConfig,
  periodsConfig,
  bibliographyConfig,
  // Media
  inscriptionImagesConfig,
  inscriptionDocumentsConfig,
  // Links
  inscriptionBibliographyConfig,
];

const entityConfigMap = new Map(
  entityConfigs.map((c) => [c.slug, c])
);

export function getEntityConfig(slug: string): AdminEntityConfig | undefined {
  return entityConfigMap.get(slug);
}

export const entityGroups = [
  { key: 'content', label: 'Content' },
  { key: 'geography', label: 'Geography' },
  { key: 'authority', label: 'Authority' },
  { key: 'media', label: 'Media' },
  { key: 'links', label: 'Links' },
] as const;
