import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

/** The search API for a set of parameters (see utils/search.ts apiParamsFromUrl). */
export function useSearchQuery(params: URLSearchParams) {
  const key = params.toString();
  return useQuery({
    queryKey: queryKeys.search.results(key),
    queryFn: () => api.search(params),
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
