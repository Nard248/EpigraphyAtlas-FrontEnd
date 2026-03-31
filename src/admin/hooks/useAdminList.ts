import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import type { PaginatedResponse } from '../../api';

interface AdminListParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  [key: string]: unknown;
}

export function useAdminList<T = Record<string, unknown>>(
  entitySlug: string,
  endpoint: string,
  params: AdminListParams = {}
) {
  const queryKey = ['admin', entitySlug, 'list', params];

  return useQuery<PaginatedResponse<T>>({
    queryKey,
    queryFn: async () => {
      const filtered = Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => [k, String(v)]);
      const qs = filtered.length > 0 ? '?' + new URLSearchParams(filtered).toString() : '';
      return api.request<PaginatedResponse<T>>(`${endpoint}${qs}`);
    },
    staleTime: 30_000,
  });
}

export function useAdminDetail<T = Record<string, unknown>>(
  entitySlug: string,
  endpoint: string,
  id: number | null
) {
  return useQuery<T>({
    queryKey: ['admin', entitySlug, 'detail', id],
    queryFn: () => api.request<T>(`${endpoint}${id}/`),
    enabled: id !== null,
    staleTime: 30_000,
  });
}
