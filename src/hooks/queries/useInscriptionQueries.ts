import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { api } from '../../api';
import type { ApiInscriptionFilters } from '../../api';
import { queryKeys } from './keys';
import { prerenderedAt, prerenderedInscription } from '../../utils/prerendered';

export function useInscriptionsQuery(filters: ApiInscriptionFilters = {}) {
  return useQuery({
    queryKey: queryKeys.inscriptions.list(filters),
    queryFn: () => api.getInscriptions(filters),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useInscriptionQuery(id: number | string | null) {
  return useQuery({
    queryKey: queryKeys.inscriptions.detail(id),
    queryFn: () => api.getInscription(id!),
    enabled: id !== null,
    staleTime: 5 * 60 * 1000,
    // a static record page carries the record: start from it, refresh in the background
    initialData: () => prerenderedInscription(id),
    initialDataUpdatedAt: prerenderedAt,
  });
}
