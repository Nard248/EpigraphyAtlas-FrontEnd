import type { ApiInscriptionFilters } from '../../api';

export const queryKeys = {
  inscriptions: {
    all: ['inscriptions'] as const,
    list: (filters: ApiInscriptionFilters) => ['inscriptions', 'list', filters] as const,
    detail: (id: number | string | null) => ['inscriptions', 'detail', id] as const,
  },
  mapData: {
    all: ['map-data'] as const,
    monuments: () => ['map-data', 'monuments'] as const,
  },
  authority: {
    all: ['authority'] as const,
    objectTypes: () => ['authority', 'object-types'] as const,
    inscriptionTypes: () => ['authority', 'inscription-types'] as const,
    materials: () => ['authority', 'materials'] as const,
    scripts: () => ['authority', 'scripts'] as const,
    techniques: () => ['authority', 'techniques'] as const,
    conditions: () => ['authority', 'conditions'] as const,
    periods: () => ['authority', 'periods'] as const,
    places: () => ['authority', 'places'] as const,
    sources: () => ['authority', 'sources'] as const,
  },
  hierarchy: {
    places: () => ['hierarchy', 'places'] as const,
  },
  stats: () => ['stats'] as const,
  search: {
    results: (params: string) => ['search', 'results', params] as const,
    suggest: (q: string) => ['search', 'suggest', q] as const,
  },
} as const;
