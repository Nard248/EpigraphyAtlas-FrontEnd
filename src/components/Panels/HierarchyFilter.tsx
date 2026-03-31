import { useState, useCallback } from 'react';
import { useLocalizedText } from '../../context/LanguageContext';
import type {
  ApiPlaceHierarchyCountry,
  ApiPlaceHierarchyRegion,
  ApiPlaceHierarchyPlace,
  ApiPlaceHierarchyMonument,
} from '../../api';
import './HierarchyFilter.css';

type SelectionLevel = 'country' | 'region' | 'place' | 'monument';

interface HierarchySelection {
  level: SelectionLevel;
  countryId?: number;
  regionId?: number;
  placeId?: number;
  monumentXmlId?: string;
}

interface HierarchyFilterProps {
  hierarchy: ApiPlaceHierarchyCountry[];
  loading?: boolean;
  /** Currently active selection — used to highlight the matching node */
  activeMonumentXmlId?: string | null;
  onSelectMonument: (xmlId: string) => void;
  onSelectPlace: (placeId: number) => void;
  onSelectRegion: (regionId: number) => void;
  onClear: () => void;
}

export function HierarchyFilter({
  hierarchy,
  loading = false,
  activeMonumentXmlId,
  onSelectMonument,
  onSelectPlace,
  onSelectRegion,
  onClear,
}: HierarchyFilterProps) {
  const getText = useLocalizedText();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selection, setSelection] = useState<HierarchySelection | null>(null);

  const toggle = useCallback((key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleSelectMonument = useCallback((mon: ApiPlaceHierarchyMonument) => {
    setSelection({ level: 'monument', monumentXmlId: mon.xml_id });
    onSelectMonument(mon.xml_id);
  }, [onSelectMonument]);

  const handleSelectPlace = useCallback((place: ApiPlaceHierarchyPlace) => {
    setSelection({ level: 'place', placeId: place.id });
    onSelectPlace(place.id);
  }, [onSelectPlace]);

  const handleSelectRegion = useCallback((region: ApiPlaceHierarchyRegion) => {
    setSelection({ level: 'region', regionId: region.id });
    onSelectRegion(region.id);
  }, [onSelectRegion]);

  const handleClear = useCallback(() => {
    setSelection(null);
    onClear();
  }, [onClear]);

  if (loading) {
    return <div className="hierarchy-filter hierarchy-loading">Loading locations...</div>;
  }

  if (!hierarchy || hierarchy.length === 0) {
    return null;
  }

  // Count total inscriptions in a subtree
  const countRegionInscriptions = (region: ApiPlaceHierarchyRegion): number =>
    region.places.reduce((sum, place) =>
      sum + place.monuments.reduce((mSum, mon) => mSum + mon.inscription_count, 0), 0);

  const countCountryInscriptions = (country: ApiPlaceHierarchyCountry): number =>
    country.regions.reduce((sum, region) => sum + countRegionInscriptions(region), 0);

  const isMonumentActive = (xmlId: string) =>
    activeMonumentXmlId === xmlId || selection?.monumentXmlId === xmlId;

  return (
    <div className="hierarchy-filter">
      <div className="hierarchy-header">
        <span className="hierarchy-label">Location</span>
        {selection && (
          <button className="hierarchy-clear" onClick={handleClear}>Clear</button>
        )}
      </div>

      <div className="hierarchy-tree">
        {hierarchy.map((country) => {
          const countryKey = `c-${country.id}`;
          const countryCount = countCountryInscriptions(country);
          const isCountryExpanded = expanded.has(countryKey);
          const countryName = getText({ en: country.name_en, hy: country.name_hy }) || country.name_en;

          // Skip countries with no inscriptions
          if (countryCount === 0 && country.regions.every(r => r.places.length === 0)) return null;

          return (
            <div key={country.id} className="tree-node">
              <button
                className={`tree-row tree-country ${selection?.level === 'country' && selection.countryId === country.id ? 'active' : ''}`}
                onClick={() => toggle(countryKey)}
              >
                <span className={`tree-chevron ${isCountryExpanded ? 'expanded' : ''}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </span>
                <span className="tree-label">{countryName}</span>
                {countryCount > 0 && <span className="tree-count">{countryCount}</span>}
              </button>

              {isCountryExpanded && country.regions.map((region) => {
                const regionKey = `r-${region.id}`;
                const regionCount = countRegionInscriptions(region);
                const isRegionExpanded = expanded.has(regionKey);
                const regionName = getText({ en: region.name_en, hy: region.name_hy }) || region.name_en;

                if (region.places.length === 0) return null;

                return (
                  <div key={region.id} className="tree-node tree-indent-1">
                    <button
                      className={`tree-row tree-region ${selection?.level === 'region' && selection.regionId === region.id ? 'active' : ''}`}
                      onClick={() => toggle(regionKey)}
                    >
                      <span className={`tree-chevron ${isRegionExpanded ? 'expanded' : ''}`}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </span>
                      <span className="tree-label">{regionName}</span>
                      {regionCount > 0 && <span className="tree-count">{regionCount}</span>}
                    </button>

                    {/* Filter action for region */}
                    {isRegionExpanded && regionCount > 0 && (
                      <button
                        className="tree-filter-btn tree-indent-2"
                        onClick={() => handleSelectRegion(region)}
                      >
                        Show all in {regionName}
                      </button>
                    )}

                    {isRegionExpanded && region.places.map((place) => {
                      const placeKey = `p-${place.id}`;
                      const placeHasMonuments = place.monuments.length > 0;
                      const isPlaceExpanded = expanded.has(placeKey);
                      const placeName = getText({ en: place.name_en, hy: place.name_hy }) || place.name_en;
                      const placeMonCount = place.monuments.reduce((s, m) => s + m.inscription_count, 0);

                      if (!placeHasMonuments) return null;

                      return (
                        <div key={place.id} className="tree-node tree-indent-2">
                          <button
                            className={`tree-row tree-place ${selection?.level === 'place' && selection.placeId === place.id ? 'active' : ''}`}
                            onClick={() => placeHasMonuments ? toggle(placeKey) : handleSelectPlace(place)}
                          >
                            {placeHasMonuments ? (
                              <span className={`tree-chevron ${isPlaceExpanded ? 'expanded' : ''}`}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M9 18l6-6-6-6" />
                                </svg>
                              </span>
                            ) : (
                              <span className="tree-dot" />
                            )}
                            <span className="tree-label">{placeName}</span>
                            {placeMonCount > 0 && <span className="tree-count">{placeMonCount}</span>}
                          </button>

                          {isPlaceExpanded && place.monuments.map((monument) => {
                            const monName = getText({ en: monument.name_en, hy: monument.name_hy }) || monument.name_en || monument.monument_type;

                            return (
                              <button
                                key={monument.id}
                                className={`tree-row tree-monument tree-indent-3 ${isMonumentActive(monument.xml_id) ? 'active' : ''}`}
                                onClick={() => handleSelectMonument(monument)}
                              >
                                <span className="tree-monument-icon">
                                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="6" />
                                  </svg>
                                </span>
                                <span className="tree-label">{monName}</span>
                                {monument.inscription_count > 0 && (
                                  <span className="tree-count">{monument.inscription_count}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
