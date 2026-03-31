import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../api';

export function useAdminCreate<T = Record<string, unknown>>(
  entitySlug: string,
  endpoint: string
) {
  const queryClient = useQueryClient();
  return useMutation<T, ApiError, Record<string, unknown>>({
    mutationFn: (data) => api.create<T>(endpoint, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', entitySlug] });
    },
  });
}

export function useAdminUpdate<T = Record<string, unknown>>(
  entitySlug: string,
  endpoint: string
) {
  const queryClient = useQueryClient();
  return useMutation<T, ApiError, { id: number; data: Record<string, unknown> }>({
    mutationFn: ({ id, data }) => api.update<T>(endpoint, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', entitySlug] });
    },
  });
}

export function useAdminDelete(entitySlug: string, endpoint: string) {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, number>({
    mutationFn: (id) => api.remove(endpoint, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', entitySlug] });
    },
  });
}

export function useAdminUpload<T = Record<string, unknown>>(
  entitySlug: string,
  endpoint: string
) {
  const queryClient = useQueryClient();
  return useMutation<T, ApiError, FormData>({
    mutationFn: (formData) => api.uploadFile<T>(endpoint, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', entitySlug] });
    },
  });
}
