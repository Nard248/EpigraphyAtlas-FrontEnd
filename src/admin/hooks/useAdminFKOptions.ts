import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import type { PaginatedResponse } from '../../api';

export interface FKOption {
  value: number;
  label: string;
}

/**
 * Load FK dropdown options from an API endpoint.
 * Supports cascading filters: pass filterParams to narrow results
 * (e.g., { monument: 3 } to only show submonuments of monument 3).
 */
export function useAdminFKOptions(
  endpoint: string | undefined,
  labelField = 'name_en',
  valueField = 'id',
  filterParams?: Record<string, unknown>
) {
  // Build query string from filter params
  const filterEntries = filterParams
    ? Object.entries(filterParams).filter(([, v]) => v !== null && v !== undefined && v !== '')
    : [];
  const filterQs = filterEntries.map(([k, v]) => `${k}=${v}`).join('&');

  return useQuery<FKOption[]>({
    // Include filter params in query key so it refetches when parent changes
    queryKey: ['admin', 'fk-options', endpoint, filterParams],
    queryFn: async () => {
      if (!endpoint) return [];
      const separator = filterQs ? '&' : '';
      const data = await api.request<PaginatedResponse<Record<string, unknown>>>(
        `${endpoint}?page_size=200${separator}${filterQs}`
      );
      return data.results.map((item) => ({
        value: item[valueField] as number,
        label: String(item[labelField] ?? item['xml_id'] ?? item[valueField] ?? ''),
      }));
    },
    enabled: !!endpoint,
    staleTime: 5 * 60 * 1000,
  });
}
