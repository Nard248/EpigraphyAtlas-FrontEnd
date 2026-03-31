import type { AdminEntityConfig } from '../types';

export const regionsConfig: AdminEntityConfig = {
  slug: 'regions',
  label: 'Region',
  labelPlural: 'Regions',
  apiEndpoint: '/regions/',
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
    {
      key: 'country',
      label: 'Country',
      type: 'fk',
      required: true,
      fkEndpoint: '/countries/',
      fkLabelField: 'name_en',
    },
    {
      key: 'place_type',
      label: 'Place Type',
      type: 'fk',
      fkEndpoint: '/place-types/',
      fkLabelField: 'name_en',
    },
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
    {
      key: 'country',
      label: 'Country',
      render: (_value, row) =>
        (row as Record<string, any>).country_detail?.name_en ?? '\u2014',
    },
  ],

  tableFilters: [
    { paramKey: 'country', label: 'Country', fkEndpoint: '/countries/', fkLabelField: 'name_en' },
  ],
};

export default regionsConfig;
