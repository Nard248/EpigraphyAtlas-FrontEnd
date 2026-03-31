import type { AdminEntityConfig } from '../types';

export const bibliographyConfig: AdminEntityConfig = {
  slug: 'bibliography',
  label: 'Bibliography',
  labelPlural: 'Bibliography',
  apiEndpoint: '/bibliography/',
  group: 'authority',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'title',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'urn', label: 'URN', type: 'text' },
    { key: 'author', label: 'Author', type: 'text', required: true },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'date_published', label: 'Date Published', type: 'text' },
    { key: 'part_of', label: 'Part Of', type: 'text' },
    { key: 'publisher', label: 'Publisher', type: 'text' },
    { key: 'pub_place', label: 'Publication Place', type: 'text' },
    { key: 'pages', label: 'Pages', type: 'text' },
    { key: 'url', label: 'URL', type: 'url' },
    { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '100px' },
    { key: 'author', label: 'Author', sortable: true },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'date_published', label: 'Date Published', width: '80px' },
  ],
};

export default bibliographyConfig;
