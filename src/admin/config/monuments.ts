import type { AdminEntityConfig } from '../types';

export const monumentsConfig: AdminEntityConfig = {
  slug: 'monuments',
  label: 'Monument',
  labelPlural: 'Monuments',
  apiEndpoint: '/monuments/',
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
      key: 'place',
      label: 'Place',
      type: 'fk',
      fkEndpoint: '/places/',
      fkLabelField: 'name_en',
      fkSearchable: true,
    },
    { key: 'monument_type_en', label: 'Monument Type (EN)', type: 'text' },
    { key: 'monument_type_hy', label: 'Monument Type (HY)', type: 'text' },
    { key: 'latitude', label: 'Latitude', type: 'number' },
    { key: 'longitude', label: 'Longitude', type: 'number' },
    { key: 'wikipedia_id', label: 'Wikipedia ID', type: 'text' },
    { key: 'geonames_id', label: 'GeoNames ID', type: 'text' },
    { key: 'pleiades_id', label: 'Pleiades ID', type: 'text' },
    { key: 'external_links', label: 'External Links', type: 'text' },
    { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '120px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'monument_type_en', label: 'Monument Type (EN)' },
    {
      key: 'place',
      label: 'Place',
      render: (_value, row) =>
        (row as Record<string, any>).place_detail?.name_en
        ?? (row as Record<string, any>).place_name
        ?? '\u2014',
    },
    {
      key: 'inscription_count',
      label: 'Inscriptions',
      width: '90px',
      render: (_value, row) =>
        (row as Record<string, any>).inscription_count,
    },
  ],

  tableFilters: [
    { paramKey: 'place', label: 'Place', fkEndpoint: '/places/', fkLabelField: 'name_en' },
  ],
};

export default monumentsConfig;
