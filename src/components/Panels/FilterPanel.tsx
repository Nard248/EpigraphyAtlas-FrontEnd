import { useEffect, useState } from 'react';
import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import type {
  ApiObjectType,
  ApiInscriptionType,
  ApiPlaceListItem,
  ApiPlaceHierarchyCountry,
  ApiInscriptionFilters,
  ApiSource,
  ApiCondition,
} from '../../api';
import type { MonumentOption } from '../../utils/monumentOptions';
import './FilterPanel.css';

interface FilterPanelProps {
  filters: ApiInscriptionFilters;
  onFiltersChange: (filters: ApiInscriptionFilters) => void;
  resultCount: number;
  objectTypes: ApiObjectType[];
  inscriptionTypes: ApiInscriptionType[];
  places: ApiPlaceListItem[];
  /** Monuments (with inscriptions) for the Location dropdown. */
  monuments?: MonumentOption[];
  /** Data sources (provenance) that have inscriptions. */
  sources?: ApiSource[];
  /** States of preservation that occur in the data. */
  conditions?: ApiCondition[];
  /** Kinds of monument that occur in the data ("monastic complex/ monastery", "cemetery"…). */
  monumentTypes?: string[];
  /** Settlements, for records recorded at settlement level as well as those on a monument. */
  settlements?: ApiPlaceListItem[];
  hierarchy?: ApiPlaceHierarchyCountry[] | null;
  hierarchyLoading?: boolean;
  /** The currently selected inscription's monument xml_id — for highlighting in the tree */
  activeMonumentXmlId?: string | null;
  loading?: boolean;
}

/** Drop empty values so "no selection" never reaches the query string. */
function cleanFilters(filters: ApiInscriptionFilters): ApiInscriptionFilters {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    cleaned[key] = value;
  }
  return cleaned as ApiInscriptionFilters;
}

function countActive(filters: ApiInscriptionFilters): number {
  return Object.values(filters).filter((v) => v !== undefined && v !== null && v !== '').length;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  resultCount,
  objectTypes,
  inscriptionTypes,
  monuments = [],
  sources = [],
  conditions = [],
  monumentTypes = [],
  settlements = [],
  loading = false,
}: FilterPanelProps) {
  const { t } = useLanguage();
  const getText = useLocalizedText();

  // Filters are STAGED: edits collect in `draft` and only reach the query
  // when the user presses Apply (or Enter). This makes filtering an explicit,
  // predictable action — see feedback item 3 ("does not follow through").
  const [draft, setDraft] = useState<ApiInscriptionFilters>(filters);

  // If the applied filters change from outside (e.g. a reset elsewhere),
  // resync the draft so the inputs never show stale values.
  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const handleDraftChange = (
    key: keyof ApiInscriptionFilters,
    value: string | number | undefined
  ) => {
    setDraft((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const handleDateChange = (key: 'year_from' | 'year_to', value: string) => {
    const numValue = value ? parseInt(value, 10) : undefined;
    setDraft((prev) => ({
      ...prev,
      [key]: Number.isNaN(numValue) ? undefined : numValue,
    }));
  };

  const handleApply = (e?: React.FormEvent) => {
    e?.preventDefault();
    onFiltersChange(cleanFilters(draft));
  };

  const handleReset = () => {
    setDraft({});
    onFiltersChange({});
  };

  const appliedCount = countActive(filters);
  const hasAnything = appliedCount > 0 || countActive(draft) > 0;
  const isDirty =
    JSON.stringify(cleanFilters(draft)) !== JSON.stringify(cleanFilters(filters));

  return (
    <form className="filter-panel" onSubmit={handleApply} noValidate>
      <div className="filter-header">
        <h2>
          {t('filters.title')}
          {appliedCount > 0 && (
            <span className="filter-badge">{appliedCount}</span>
          )}
        </h2>
        {/* The form has grown past one screenful on shorter windows (see .filter-panel-body's
            scroll below); a top submit means applying never requires scrolling past every field
            to reach the bottom button first. */}
        <button
          type="submit"
          className={`apply-btn apply-btn-top${isDirty ? ' is-dirty' : ''}`}
          disabled={loading}
        >
          {getText({ en: 'Apply', hy: 'Կիրառել' })}
        </button>
      </div>

      {loading && (
        <div className="filter-loading">
          <span>Loading filters...</span>
        </div>
      )}

      <div className="filter-group">
        <label htmlFor="objectType">{t('filters.objectType')}</label>
        <select
          id="objectType"
          value={draft.object_type__xml_id || ''}
          onChange={(e) => handleDraftChange('object_type__xml_id', e.target.value)}
          disabled={loading}
        >
          <option value="">{t('filters.allTypes')}</option>
          {objectTypes.map((type) => (
            <option key={type.id} value={type.xml_id}>
              {getText({ en: type.name_en, hy: type.name_hy })}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="inscriptionType">{t('filters.inscriptionType')}</label>
        <select
          id="inscriptionType"
          value={draft.inscription_type__xml_id || ''}
          onChange={(e) => handleDraftChange('inscription_type__xml_id', e.target.value)}
          disabled={loading}
        >
          <option value="">{t('filters.allTypes')}</option>
          {inscriptionTypes.map((type) => (
            <option key={type.id} value={type.xml_id}>
              {getText({ en: type.name_en, hy: type.name_hy })}
            </option>
          ))}
        </select>
      </div>

      {monuments.length > 0 && (
        <div className="filter-group">
          <label htmlFor="monument">
            {getText({ en: 'Location', hy: 'Location' })}
          </label>
          <select
            id="monument"
            value={draft.monument__xml_id || ''}
            onChange={(e) => handleDraftChange('monument__xml_id', e.target.value)}
            disabled={loading}
          >
            <option value="">{getText({ en: 'All Locations', hy: 'All Locations' })}</option>
            {monuments.map((monument) => (
              <option key={monument.xmlId} value={monument.xmlId}>
                {monument.placeName && monument.placeName !== monument.name
                  ? `${monument.name} (${monument.placeName})`
                  : monument.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {settlements.length > 0 && (
        <div className="filter-group">
          <label htmlFor="settlement">{getText({ en: 'Settlement', hy: 'Բնակավայր' })}</label>
          <select
            id="settlement"
            value={draft.settlement || ''}
            onChange={(e) => handleDraftChange('settlement', e.target.value)}
            disabled={loading}
          >
            <option value="">{getText({ en: 'All settlements', hy: 'Բոլոր բնակավայրերը' })}</option>
            {settlements.map((place) => (
              <option key={place.xml_id} value={place.xml_id}>
                {getText({ en: place.name_en, hy: place.name_hy })}
              </option>
            ))}
          </select>
        </div>
      )}

      {monumentTypes.length > 0 && (
        <div className="filter-group">
          <label htmlFor="monumentType">{getText({ en: 'Kind of monument', hy: 'Հուշարձանի տեսակ' })}</label>
          <select
            id="monumentType"
            value={draft.monument_type || ''}
            onChange={(e) => handleDraftChange('monument_type', e.target.value)}
            disabled={loading}
          >
            <option value="">{getText({ en: 'All monuments', hy: 'Բոլորը' })}</option>
            {monumentTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      )}

      {conditions.length > 0 && (
        <div className="filter-group">
          <label htmlFor="condition">{getText({ en: 'State of preservation', hy: 'Պահպանվածություն' })}</label>
          <select
            id="condition"
            value={draft.condition__xml_id || ''}
            onChange={(e) => handleDraftChange('condition__xml_id', e.target.value)}
            disabled={loading}
          >
            <option value="">{getText({ en: 'Any state', hy: 'Բոլորը' })}</option>
            {conditions.map((condition) => (
              <option key={condition.xml_id} value={condition.xml_id}>
                {getText({ en: condition.name_en, hy: condition.name_hy })}
              </option>
            ))}
          </select>
        </div>
      )}

      {sources.length > 1 && (
        <div className="filter-group">
          <label htmlFor="source">{getText({ en: 'Source', hy: 'Աղբյուր' })}</label>
          <select
            id="source"
            value={draft.source__xml_id || ''}
            onChange={(e) => handleDraftChange('source__xml_id', e.target.value)}
            disabled={loading}
          >
            <option value="">{getText({ en: 'All Sources', hy: 'Բոլոր աղբյուրները' })}</option>
            {sources.map((source) => (
              <option key={source.xml_id} value={source.xml_id}>
                {source.name} ({source.inscription_count})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="filter-group">
        <label htmlFor="period">{t('filters.period')} (CE)</label>
        <p className="filter-hint">Gregorian year. A record dated only to a century is kept when the century meets the range.</p>
        <div className="date-range">
          <input
            type="number"
            placeholder="From year"
            aria-label="From year (CE)"
            min="500"
            max="2000"
            value={draft.year_from || ''}
            onChange={(e) => handleDateChange('year_from', e.target.value)}
            disabled={loading}
          />
          <input
            type="number"
            placeholder="Up to year"
            aria-label="Up to year (CE)"
            min="500"
            max="2000"
            value={draft.year_to || ''}
            onChange={(e) => handleDateChange('year_to', e.target.value)}
            disabled={loading}
          />
        </div>
      </div>

      <div className="filter-group">
        <label htmlFor="search">{t('filters.search') || 'Search'}</label>
        <input
          type="text"
          id="search"
          placeholder={t('filters.searchPlaceholder') || 'Search inscriptions...'}
          value={draft.search || ''}
          onChange={(e) => handleDraftChange('search', e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="filter-group filter-check">
        <label htmlFor="hasEdition">
          <input
            id="hasEdition"
            type="checkbox"
            checked={draft.has_edition === true}
            onChange={(e) => setDraft((prev) => ({ ...prev, has_edition: e.target.checked ? true : undefined }))}
            disabled={loading}
          />
          {getText({ en: 'Only records with a transcription', hy: 'Միայն վերծանված արձանագրությունները' })}
        </label>
      </div>

      <div className="filter-actions">
        <button
          type="submit"
          className={`apply-btn${isDirty ? ' is-dirty' : ''}`}
          disabled={loading}
        >
          {getText({ en: 'Apply Filters', hy: 'Apply Filters' })}
        </button>
        <button
          type="button"
          className="reset-btn"
          onClick={handleReset}
          disabled={!hasAnything}
        >
          {t('filters.reset')}
        </button>
      </div>

      <div className="filter-results">
        <span>
          {t('filters.results')}: <strong>{resultCount}</strong>
        </span>
      </div>
    </form>
  );
}
