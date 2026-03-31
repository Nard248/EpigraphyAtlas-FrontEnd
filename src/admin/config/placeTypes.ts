import type { AdminEntityConfig } from '../types';

export const placeTypesConfig: AdminEntityConfig = {
  slug: 'place-types',
  label: 'Place Type',
  labelPlural: 'Place Types',
  apiEndpoint: '/place-types/',
  group: 'geography',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'name_en',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'name_en', label: 'Name (EN)', type: 'text', required: true },
    { key: 'name_hy', label: 'Name (HY)', type: 'text' },
    { key: 'description_en', label: 'Description (EN)', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
  ],
};

export default placeTypesConfig;
