import type { AdminEntityConfig } from '../types';

export const inscriptionDocumentsConfig: AdminEntityConfig = {
  slug: 'inscription-documents',
  label: 'Inscription Document',
  labelPlural: 'Inscription Documents',
  apiEndpoint: '/inscription-documents/',
  group: 'media',
  supportsFileUpload: true,
  displayField: 'title',

  fields: [
    {
      key: 'inscription',
      label: 'Inscription',
      type: 'fk',
      required: true,
      fkEndpoint: '/inscriptions/',
      fkLabelField: 'title_en',
      fkSearchable: true,
    },
    { key: 'document', label: 'Document', type: 'file', accept: '.pdf,.doc,.docx' },
    { key: 'document_url', label: 'Document URL', type: 'url' },
    { key: 'original_filename', label: 'Original Filename', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    {
      key: 'document_type',
      label: 'Document Type',
      type: 'select',
      options: [
        { value: 'pdf', label: 'PDF' },
        { value: 'article', label: 'Article' },
        { value: 'book_chapter', label: 'Book Chapter' },
        { value: 'other', label: 'Other' },
      ],
    },
    { key: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
  ],

  columns: [
    { key: 'inscription', label: 'Inscription', width: '80px' },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'document_type', label: 'Type', width: '100px' },
    { key: 'original_filename', label: 'File' },
  ],

  tableFilters: [
    { paramKey: 'inscription', label: 'Inscription', fkEndpoint: '/inscriptions/', fkLabelField: 'title_en' },
  ],
};

export default inscriptionDocumentsConfig;
