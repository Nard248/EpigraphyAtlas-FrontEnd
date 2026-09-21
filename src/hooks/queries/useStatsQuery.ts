import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

export function useStatsQuery() {
  return useQuery({
    queryKey: queryKeys.stats(),
    queryFn: () => api.getStats(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useVocabulariesQuery() {
  return useQuery({
    queryKey: ['vocabularies'],
    queryFn: () => api.getVocabularies(),
    staleTime: 60 * 60 * 1000,
  });
}
