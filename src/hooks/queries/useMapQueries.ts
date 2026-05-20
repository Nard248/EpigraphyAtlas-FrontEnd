import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

export function useMapMonumentsQuery() {
  return useQuery({
    queryKey: queryKeys.mapData.monuments(),
    queryFn: () => api.getMapMonuments(),
    staleTime: Infinity,
  });
}
