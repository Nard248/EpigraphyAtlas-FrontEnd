import type { AdminEntityConfig } from '../types';

export const submonumentsConfig: AdminEntityConfig = {
  slug: 'submonuments',
  label: 'SubMonument',
  labelPlural: 'SubMonuments',
  apiEndpoint: '/submonuments/',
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
      key: 'monument',
      label: 'Monument',
      type: 'fk',
      fkEndpoint: '/monuments/',
      fkLabelField: 'name_en',
      fkSearchable: true,
    },
    { key: 'submonument_type_en', label: 'SubMonument Type (EN)', type: 'text' },
    { key: 'submonument_type_hy', label: 'SubMonument Type (HY)', type: 'text' },
    { key: 'latitude', label: 'Latitude', type: 'number' },
    { key: 'longitude', label: 'Longitude', type: 'number' },
    { key: 'external_links', label: 'External Links', type: 'text' },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '120px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'submonument_type_en', label: 'SubMonument Type (EN)' },
    {
      key: 'monument',
      label: 'Monument',
      render: (_value, row) =>
        (row as Record<string, any>).monument_detail?.name_en
        ?? (row as Record<string, any>).monument_name
        ?? '\u2014',
    },
  ],

  tableFilters: [
    { paramKey: 'monument', label: 'Monument', fkEndpoint: '/monuments/', fkLabelField: 'name_en' },
  ],
};

export default submonumentsConfig;
