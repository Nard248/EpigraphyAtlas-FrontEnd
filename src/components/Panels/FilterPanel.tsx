import { useLanguage, useLocalizedText } from '../../context/LanguageContext';
import type {
  ApiObjectType,
  ApiInscriptionType,
  ApiPlaceListItem,
  ApiPlaceHierarchyCountry,
  ApiInscriptionFilters,
} from '../../api';
import { HierarchyFilter } from './HierarchyFilter';
import './FilterPanel.css';

interface FilterPanelProps {
  filters: ApiInscriptionFilters;
  onFiltersChange: (filters: ApiInscriptionFilters) => void;
  resultCount: number;
  objectTypes: ApiObjectType[];
  inscriptionTypes: ApiInscriptionType[];
  places: ApiPlaceListItem[];
  hierarchy?: ApiPlaceHierarchyCountry[] | null;
  hierarchyLoading?: boolean;
  /** The currently selected inscription's monument xml_id — for highlighting in the tree */
  activeMonumentXmlId?: string | null;
  loading?: boolean;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  resultCount,
  objectTypes,
  inscriptionTypes,
  hierarchy,
  hierarchyLoading = false,
  activeMonumentXmlId,
  loading = false,
}: FilterPanelProps) {
  const { t } = useLanguage();
  const getText = useLocalizedText();

  const handleFilterChange = (
    key: keyof ApiInscriptionFilters,
    value: string | number | undefined
  ) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  const handleDateChange = (key: 'date_gregorian_int__gte' | 'date_gregorian_int__lte', value: string) => {
    const numValue = value ? parseInt(value, 10) : undefined;
    onFiltersChange({
      ...filters,
      [key]: numValue,
    });
  };

  const handleReset = () => {
    onFiltersChange({});
  };

  // Hierarchy filter handlers — set geographic filter and clear conflicting ones
  const handleSelectMonument = (xmlId: string) => {
    onFiltersChange({
      ...filters,
      monument__xml_id: xmlId,
      monument__place: undefined,
      monument__place__region: undefined,
    });
  };

  const handleSelectPlace = (placeId: number) => {
    onFiltersChange({
      ...filters,
      monument__place: placeId,
      monument__xml_id: undefined,
      monument__place__region: undefined,
    });
  };

  const handleSelectRegion = (regionId: number) => {
    onFiltersChange({
      ...filters,
      monument__place__region: regionId,
      monument__place: undefined,
      monument__xml_id: undefined,
    });
  };

  const handleClearLocation = () => {
    onFiltersChange({
      ...filters,
      monument__xml_id: undefined,
      monument__place: undefined,
      monument__place__region: undefined,
    });
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== null && v !== ''
  );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== null && v !== ''
  ).length;

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h2>
          {t('filters.title')}
          {activeFilterCount > 0 && (
            <span className="filter-badge">{activeFilterCount}</span>
          )}
        </h2>
        <button
          className="reset-btn"
          onClick={handleReset}
          disabled={!hasActiveFilters}
        >
          {t('filters.reset')}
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
          value={filters.object_type__xml_id || ''}
          onChange={(e) => handleFilterChange('object_type__xml_id', e.target.value)}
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
          value={filters.inscription_type__xml_id || ''}
          onChange={(e) => handleFilterChange('inscription_type__xml_id', e.target.value)}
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

      {/* Hierarchy Tree replaces flat place dropdown */}
      {hierarchy ? (
        <HierarchyFilter
          hierarchy={hierarchy}
          loading={hierarchyLoading}
          activeMonumentXmlId={activeMonumentXmlId || filters.monument__xml_id}
          onSelectMonument={handleSelectMonument}
          onSelectPlace={handleSelectPlace}
          onSelectRegion={handleSelectRegion}
          onClear={handleClearLocation}
        />
      ) : (
        <div className="filter-group">
          <label>{t('filters.site')}</label>
          <div className="filter-loading"><span>Loading locations...</span></div>
        </div>
      )}

      <div className="filter-group">
        <label htmlFor="period">{t('filters.period')} (CE)</label>
        <p className="filter-hint">Gregorian year — from the earliest up to the latest</p>
        <div className="date-range">
          <input
            type="number"
            placeholder="From year"
            aria-label="From year (CE)"
            min="500"
            max="2000"
            value={filters.date_gregorian_int__gte || ''}
            onChange={(e) => handleDateChange('date_gregorian_int__gte', e.target.value)}
            disabled={loading}
          />
          <span>–</span>
          <input
            type="number"
            placeholder="Up to year"
            aria-label="Up to year (CE)"
            min="500"
            max="2000"
            value={filters.date_gregorian_int__lte || ''}
            onChange={(e) => handleDateChange('date_gregorian_int__lte', e.target.value)}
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
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="filter-results">
        <span>
          {t('filters.results')}: <strong>{resultCount}</strong>
        </span>
      </div>
    </div>
  );
}
