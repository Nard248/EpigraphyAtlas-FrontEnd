import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ApiInscriptionFilters } from '../api';

/**
 * The filters live in the address, so a filtered view can be linked, bookmarked and cited —
 * and so the map and the list are the same view seen two ways: moving between them keeps the
 * selection of records intact.
 *
 * URL names are short and stable; the API names they map to are an implementation detail.
 */
const TEXT_PARAMS: Record<string, keyof ApiInscriptionFilters> = {
  q: 'search',
  source: 'source__xml_id',
  settlement: 'settlement',
  monument: 'monument__xml_id',
  object: 'object_type__xml_id',
  kind: 'inscription_type__xml_id',
  condition: 'condition__xml_id',
  monument_type: 'monument_type',
  basis: 'edition_basis',
  material: 'material__xml_id',
  script: 'scripts__xml_id',
  technique: 'technique__xml_id',
  part: 'submonument__xml_id',
  bibl: 'bibliography',
};
const NUMBER_PARAMS: Record<string, keyof ApiInscriptionFilters> = {
  from: 'year_from',
  to: 'year_to',
};
const FLAG_PARAMS: Record<string, keyof ApiInscriptionFilters> = {
  text: 'has_edition',
  image: 'has_image',
};

export const FILTER_PARAM_NAMES = [
  ...Object.keys(TEXT_PARAMS), ...Object.keys(NUMBER_PARAMS), ...Object.keys(FLAG_PARAMS), 'page',
];

/** Read the filters out of a query string (used by the pages and when building links). */
export function filtersFromParams(params: URLSearchParams): ApiInscriptionFilters {
  const filters: Record<string, unknown> = {};
  for (const [param, key] of Object.entries(TEXT_PARAMS)) {
    const value = params.get(param);
    if (value) filters[key] = value;
  }
  for (const [param, key] of Object.entries(NUMBER_PARAMS)) {
    const value = Number(params.get(param));
    if (params.get(param) && Number.isFinite(value)) filters[key] = value;
  }
  for (const [param, key] of Object.entries(FLAG_PARAMS)) {
    const value = params.get(param);
    if (value === 'yes' || value === 'no') filters[key] = value === 'yes';
  }
  return filters as ApiInscriptionFilters;
}

/** The query string for a set of filters, keeping other parameters (like a selection). */
export function paramsFromFilters(filters: ApiInscriptionFilters, keep?: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams();
  if (keep) {
    for (const [key, value] of keep.entries()) {
      if (!FILTER_PARAM_NAMES.includes(key)) next.set(key, value);
    }
  }
  const values = filters as Record<string, unknown>;
  for (const [param, key] of Object.entries({ ...TEXT_PARAMS, ...NUMBER_PARAMS })) {
    const value = values[key];
    if (value !== undefined && value !== null && value !== '') next.set(param, String(value));
  }
  for (const [param, key] of Object.entries(FLAG_PARAMS)) {
    const value = values[key];
    if (value === true || value === false) next.set(param, value ? 'yes' : 'no');
  }
  return next;
}

export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const setFilters = useCallback(
    (next: ApiInscriptionFilters) => {
      const params = paramsFromFilters(next, searchParams);
      setSearchParams(params);                    // a new result set: worth a history entry
    },
    [searchParams, setSearchParams]
  );

  const setPage = useCallback(
    (nextPage: number) => {
      const params = new URLSearchParams(searchParams);
      if (nextPage > 1) params.set('page', String(nextPage));
      else params.delete('page');
      setSearchParams(params);
    },
    [searchParams, setSearchParams]
  );

  const clear = useCallback(() => {
    setSearchParams(paramsFromFilters({}, searchParams));
  }, [searchParams, setSearchParams]);

  /** The same view on the other page: /map?… ↔ /inscriptions?… */
  const linkWithFilters = useCallback(
    (path: string) => {
      const query = paramsFromFilters(filters).toString();
      return query ? `${path}?${query}` : path;
    },
    [filters]
  );

  const activeCount = Object.values(filters).filter((v) => v !== undefined && v !== '').length;

  return { filters, page, setFilters, setPage, clear, linkWithFilters, activeCount };
}
