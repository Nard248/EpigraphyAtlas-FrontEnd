import type { AdminEntityConfig } from '../types';

export const scriptsConfig: AdminEntityConfig = {
  slug: 'scripts',
  label: 'Script',
  labelPlural: 'Scripts',
  apiEndpoint: '/scripts/',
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
    { key: 'note_en', label: 'Note (EN)', type: 'textarea', fullWidth: true },
    { key: 'note_hy', label: 'Note (HY)', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '140px' },
    { key: 'name_en', label: 'Name (EN)', sortable: true },
    { key: 'name_hy', label: 'Name (HY)' },
  ],
};

export default scriptsConfig;
