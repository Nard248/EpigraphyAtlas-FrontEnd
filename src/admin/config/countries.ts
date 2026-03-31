import type { AdminEntityConfig } from '../types';

export const countriesConfig: AdminEntityConfig = {
  slug: 'countries',
  label: 'Country',
  labelPlural: 'Countries',
  apiEndpoint: '/countries/',
  group: 'geography',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'name_en',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'name_en', label: 'Name (EN)', type: 'text', required: true },
    { key: 'name_hy', label: 'Name (HY)', type: 'text' },
    { key: 'name_hy_latn', label: 'Name (HY-Latn)', type: 'text' },
    { key: 'alt_names_en', label: 'Alt Names (EN)', type: 'text' },
    { key: 'alt_names_hy', label: 'Alt Names (HY)', type: 'text' },
    { key: 'iso_code', label: 'ISO Code', type: 'text', required: true },
    { key: 'latitude', label: 'Latitude', type: 'number' },
    { key: 'longitude', label: 'Longitude', type: 'number' },
    { key: 'wikidata_id', label: 'Wikidata ID', type: 'text' },
    { key: 'geonames_id', label: 'GeoNames ID', type: 'text' },
    { key: 'pleiades_id', label: 'Pleiades ID', type: 'text' },
    { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '120px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
    { key: 'iso_code', label: 'ISO Code', width: '60px' },
  ],
};

export default countriesConfig;
