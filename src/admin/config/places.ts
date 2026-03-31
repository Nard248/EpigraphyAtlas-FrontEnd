import type { AdminEntityConfig } from '../types';

export const placesConfig: AdminEntityConfig = {
  slug: 'places',
  label: 'Place',
  labelPlural: 'Places',
  apiEndpoint: '/places/',
  group: 'geography',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'name_en',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'name_en', label: 'Name (EN)', type: 'text', required: true },
    { key: 'name_hy', label: 'Name (HY)', type: 'text' },
    { key: 'name_hy_latn', label: 'Name (HY-Latn)', type: 'text' },
    { key: 'alt_names', label: 'Alt Names', type: 'text' },
    {
      key: 'region',
      label: 'Region',
      type: 'fk',
      fkEndpoint: '/regions/',
      fkLabelField: 'name_en',
    },
    {
      key: 'place_type',
      label: 'Place Type',
      type: 'fk',
      fkEndpoint: '/place-types/',
      fkLabelField: 'name_en',
    },
    { key: 'wikidata_id', label: 'Wikidata ID', type: 'text' },
    { key: 'geonames_id', label: 'GeoNames ID', type: 'text' },
    { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '120px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
    {
      key: 'region',
      label: 'Region',
      render: (_value, row) =>
        (row as Record<string, any>).region_detail?.name_en
        ?? (row as Record<string, any>).region_name
        ?? '\u2014',
    },
    {
      key: 'place_type',
      label: 'Place Type',
      render: (_value, row) =>
        (row as Record<string, any>).place_type_detail?.name_en
        ?? (row as Record<string, any>).place_type_name
        ?? '\u2014',
    },
  ],

  tableFilters: [
    { paramKey: 'region', label: 'Region', fkEndpoint: '/regions/', fkLabelField: 'name_en' },
  ],
};

export default placesConfig;
