import type { AdminEntityConfig } from '../types';

export const inscriptionTypesConfig: AdminEntityConfig = {
  slug: 'inscription-types',
  label: 'Inscription Type',
  labelPlural: 'Inscription Types',
  apiEndpoint: '/inscription-types/',
  group: 'authority',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'name_en',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'name_en', label: 'Name (EN)', type: 'text', required: true },
    { key: 'name_hy', label: 'Name (HY)', type: 'text' },
    { key: 'description_en', label: 'Description (EN)', type: 'textarea', fullWidth: true },
    { key: 'description_hy', label: 'Description (HY)', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '140px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
  ],
};

export default inscriptionTypesConfig;
