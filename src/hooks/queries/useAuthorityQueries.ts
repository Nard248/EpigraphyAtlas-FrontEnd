import { useQuery, useQueries } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

export function useObjectTypesQuery() {
  return useQuery({
    queryKey: queryKeys.authority.objectTypes(),
    queryFn: () => api.getObjectTypes(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function useInscriptionTypesQuery() {
  return useQuery({
    queryKey: queryKeys.authority.inscriptionTypes(),
    queryFn: () => api.getInscriptionTypes(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function useMaterialsQuery() {
  return useQuery({
    queryKey: queryKeys.authority.materials(),
    queryFn: () => api.getMaterials(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function useScriptsQuery() {
  return useQuery({
    queryKey: queryKeys.authority.scripts(),
    queryFn: () => api.getScripts(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function useTechniquesQuery() {
  return useQuery({
    queryKey: queryKeys.authority.techniques(),
    queryFn: () => api.getTechniques(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function useConditionsQuery() {
  return useQuery({
    queryKey: queryKeys.authority.conditions(),
    queryFn: () => api.getConditions(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

export function usePlacesQuery() {
  return useQuery({
    queryKey: queryKeys.authority.places(),
    queryFn: () => api.getPlaces(),
    staleTime: Infinity,
    select: (data) => data.results,
  });
}

/**
 * Fetch all authority data in parallel (replaces useAuthorityData hook)
 */
export function useAuthorityDataQuery() {
  const results = useQueries({
    queries: [
      {
        // Only types/places that actually occur in the data, for filter dropdowns.
        queryKey: [...queryKeys.authority.objectTypes(), 'in-use'],
        queryFn: () => api.getObjectTypes({ inUse: true }),
        staleTime: Infinity,
      },
      {
        queryKey: [...queryKeys.authority.inscriptionTypes(), 'in-use'],
        queryFn: () => api.getInscriptionTypes({ inUse: true }),
        staleTime: Infinity,
      },
      {
        queryKey: queryKeys.authority.materials(),
        queryFn: () => api.getMaterials(),
        staleTime: Infinity,
      },
      {
        queryKey: [...queryKeys.authority.places(), 'in-use'],
        queryFn: () => api.getPlaces({ inUse: true }),
        staleTime: Infinity,
      },
      {
        queryKey: queryKeys.authority.scripts(),
        queryFn: () => api.getScripts(),
        staleTime: Infinity,
      },
      {
        queryKey: queryKeys.authority.techniques(),
        queryFn: () => api.getTechniques(),
        staleTime: Infinity,
      },
      {
        // Provenance (ArmEpiDoc / Community …) — only sources that have inscriptions.
        queryKey: [...queryKeys.authority.sources(), 'in-use'],
        queryFn: () => api.getSources({ inUse: true }),
        staleTime: Infinity,
      },
      {
        // State of preservation, for the facet.
        queryKey: [...queryKeys.authority.conditions(), 'in-use'],
        queryFn: () => api.getConditions({ inUse: true }),
        staleTime: Infinity,
      },
      {
        // Monuments, for the kinds of monument the facet offers.
        queryKey: [...queryKeys.authority.all, 'monuments', 'all'],
        queryFn: () => api.getMonuments({ page_size: 1000 }),
        staleTime: Infinity,
      },
    ],
  });

  const loading = results.some((r) => r.isLoading);
  const error = results.find((r) => r.error)?.error?.message ?? null;

  return {
    data: {
      objectTypes: results[0].data?.results ?? [],
      inscriptionTypes: results[1].data?.results ?? [],
      materials: results[2].data?.results ?? [],
      places: results[3].data?.results ?? [],
      scripts: results[4].data?.results ?? [],
      techniques: results[5].data?.results ?? [],
      sources: results[6].data?.results ?? [],
      conditions: results[7].data?.results ?? [],
      // the kinds of monument that actually occur, in alphabetical order
      monumentTypes: [...new Set((results[8].data?.results ?? [])
        .map((m) => (m as { monument_type_en?: string }).monument_type_en)
        .filter((t): t is string => !!t && t.trim() !== ''))].sort((a, b) => a.localeCompare(b)),
    },
    loading,
    error,
  };
}

