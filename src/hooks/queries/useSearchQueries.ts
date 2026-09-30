import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

/** The search API for a set of parameters (see utils/search.ts apiParamsFromUrl). */
export function useSearchQuery(params: URLSearchParams, enabled = true) {
  const key = params.toString();
  return useQuery({
    queryKey: queryKeys.search.results(key),
    queryFn: () => api.search(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}

/** Names beginning with what has been typed (two letters at least). */
export function useSuggestQuery(q: string) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: queryKeys.search.suggest(trimmed),
    queryFn: () => api.suggest(trimmed, 6),
    enabled: trimmed.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
}

/** Facet counts over every record of a kind (by default the inscriptions): what the indices count. */
export function useCorpusFacets(kind: string = 'inscription') {
  return useQuery({
    queryKey: queryKeys.search.results(`corpus:${kind}`),
    queryFn: () => api.search({ kind, facets: 'true', facet_limit: '500', page_size: '1' }),
    staleTime: 10 * 60 * 1000,
  });
}

/** Every record of a kind, in title order (the API gives at most 100 a page). */
export function useAllRecords(kind: string) {
  return useQuery({
    queryKey: queryKeys.search.results(`all:${kind}`),
    queryFn: async () => {
      const first = await api.search({ kind, sort: 'title', page_size: '100' });
      const rest = await Promise.all(
        Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) =>
          api.search({ kind, sort: 'title', page_size: '100', page: String(i + 2) })),
      );
      return [first, ...rest].flatMap((page) => page.results);
    },
    staleTime: 10 * 60 * 1000,
  });
}
