import type { BilingualText, Coordinates } from './common';

export interface Country {
  id: number;
  name: BilingualText;
  isoCode?: string;
  coordinates?: Coordinates;
}

export interface Region {
  id: number;
  name: BilingualText;
  country?: Country;
}

export interface Place {
  id: string;                           // xml_id (e.g., PLC_VAGHUHAS)
  name: BilingualText & { hyLatn?: string };
  altNames?: string[];
  placeType?: BilingualText;
  coordinates?: Coordinates;
  region?: Region;
  externalIds?: {
    geonames?: string;
    wikipedia?: string;
    pleiades?: string;
  };
}

export interface Monument {
  id: number;
  xmlId: string;
  name: BilingualText;
  monumentType: BilingualText;
  coordinates?: Coordinates;
  displayCoordinates?: Coordinates;
  inscriptionCount: number;
  place?: Place;
}

export interface SubMonument {
  id: number;
  xmlId: string;
  name: BilingualText;
  submonumentType: BilingualText;
  monument?: Monument;
}

export interface PlaceHierarchy {
  place: Place;
  parent?: PlaceHierarchy;
}
