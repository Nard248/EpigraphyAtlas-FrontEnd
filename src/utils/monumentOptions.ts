import type { ApiPlaceHierarchyCountry } from '../api';

/**
 * A monument entry for the "Location" filter dropdown.
 *
 * The filter param the API expects is `monument__xml_id`, so the options must
 * be monuments (Gandzasar, Dadivank, ...), not places — a place xml_id sent as
 * `monument__xml_id` matches nothing.
 */
export interface MonumentOption {
  xmlId: string;
  name: string;
  placeName: string;
  inscriptionCount: number;
}

/**
 * Flatten the /places/hierarchy/ tree into an alphabetized list of monuments
 * that actually have inscriptions. The place name is kept for disambiguation
 * (two monuments may share a name across villages).
 */
export function buildMonumentOptions(
  hierarchy: ApiPlaceHierarchyCountry[] | null | undefined
): MonumentOption[] {
  const options: MonumentOption[] = [];
  for (const country of hierarchy ?? []) {
    for (const region of country.regions) {
      for (const place of region.places) {
        for (const monument of place.monuments) {
          if (monument.inscription_count <= 0) continue;
          const name = monument.name_en || monument.name_hy;
          if (!name) continue;
          options.push({
            xmlId: monument.xml_id,
            name,
            placeName: place.name_en || place.name_hy,
            inscriptionCount: monument.inscription_count,
          });
        }
      }
    }
  }
  options.sort((a, b) => a.name.localeCompare(b.name));
  return options;
}
