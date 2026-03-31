import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

export function useMapDataQuery() {
  return useQuery({
    queryKey: queryKeys.mapData.inscriptions(),
    queryFn: () => api.getMapData(),
    staleTime: Infinity, // GeoJSON rarely changes during a session
  });
}

export function useMapMonumentsQuery() {
  return useQuery({
    queryKey: queryKeys.mapData.monuments(),
    queryFn: () => api.getMapMonuments(),
    staleTime: Infinity,
  });
}
