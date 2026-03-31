import type { AdminEntityConfig } from '../types';

export const materialsConfig: AdminEntityConfig = {
  slug: 'materials',
  label: 'Material',
  labelPlural: 'Materials',
  apiEndpoint: '/materials/',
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
    { key: 'aat_id', label: 'AAT ID', type: 'text', helpText: 'AAT identifier' },
    { key: 'aat_uri', label: 'AAT URI', type: 'text' },
    { key: 'eagle_uri', label: 'EAGLE URI', type: 'text' },
    { key: 'relation_type_eagle', label: 'Relation Type (EAGLE)', type: 'text' },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '140px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
  ],
};

export default materialsConfig;
