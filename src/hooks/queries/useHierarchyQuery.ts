import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { queryKeys } from './keys';

export function usePlaceHierarchyQuery() {
  return useQuery({
    queryKey: queryKeys.hierarchy.places(),
    queryFn: () => api.getPlacesHierarchy(),
    staleTime: Infinity,
  });
}
