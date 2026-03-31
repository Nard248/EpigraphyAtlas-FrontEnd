import { useState, useCallback, useMemo } from 'react';
import type { ApiInscriptionFilters } from '../api';

/**
 * Centralized filter state management for the MapPage.
 * Single source of truth for filters shared between FilterPanel, InscriptionList, and MapView.
 */
export function useFilterState() {
  const [filters, setFilters] = useState<ApiInscriptionFilters>({});

  const setObjectType = useCallback((xmlId: string | undefined) => {
    setFilters((prev) => ({ ...prev, object_type__xml_id: xmlId }));
  }, []);

  const setInscriptionType = useCallback((xmlId: string | undefined) => {
    setFilters((prev) => ({ ...prev, inscription_type__xml_id: xmlId }));
  }, []);

  const setMonument = useCallback((xmlId: string | undefined) => {
    setFilters((prev) => ({
      ...prev,
      monument__xml_id: xmlId,
      // Clear place/region filters when monument is set directly
      monument__place: undefined,
      monument__place__region: undefined,
    }));
  }, []);

  const setPlace = useCallback((placeId: number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      monument__place: placeId,
      monument__xml_id: undefined, // Clear monument when filtering by place
      monument__place__region: undefined,
    }));
  }, []);

  const setRegion = useCallback((regionId: number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      monument__place__region: regionId,
      monument__place: undefined, // Clear place when filtering by region
      monument__xml_id: undefined,
    }));
  }, []);

  const setDateRange = useCallback((from: number | undefined, to: number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      date_gregorian_int__gte: from,
      date_gregorian_int__lte: to,
    }));
  }, []);

  const setSearch = useCallback((text: string | undefined) => {
    setFilters((prev) => ({ ...prev, search: text || undefined }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
  }, []);

  const updateFilters = useCallback((newFilters: ApiInscriptionFilters) => {
    setFilters(newFilters);
  }, []);

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter(
      (v) => v !== undefined && v !== null && v !== ''
    ).length;
  }, [filters]);

  const hasActiveFilters = activeFilterCount > 0;

  return {
    filters,
    setObjectType,
    setInscriptionType,
    setMonument,
    setPlace,
    setRegion,
    setDateRange,
    setSearch,
    resetFilters,
    updateFilters,
    activeFilterCount,
    hasActiveFilters,
  };
}
