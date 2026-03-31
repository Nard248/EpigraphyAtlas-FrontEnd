import { createElement } from 'react';
import type { AdminEntityConfig } from '../types';

export const inscriptionImagesConfig: AdminEntityConfig = {
  slug: 'inscription-images',
  label: 'Inscription Image',
  labelPlural: 'Inscription Images',
  apiEndpoint: '/inscription-images/',
  group: 'media',
  supportsFileUpload: true,
  displayField: 'description_en',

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
    { key: 'image', label: 'Image', type: 'file', accept: 'image/*' },
    { key: 'image_url', label: 'Image URL', type: 'url', helpText: 'Alternative to file upload' },
    { key: 'description_en', label: 'Description (EN)', type: 'text' },
    { key: 'description_hy', label: 'Description (HY)', type: 'text' },
    { key: 'photographer', label: 'Photographer', type: 'text' },
    { key: 'date_taken', label: 'Date Taken', type: 'text' },
    { key: 'is_drawing', label: 'Is Drawing', type: 'boolean' },
    { key: 'folder_link', label: 'Folder Link', type: 'url' },
    { key: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
  ],

  columns: [
    {
      key: 'image_url_full',
      label: 'Preview',
      width: '80px',
      render: (value) => {
        if (value && typeof value === 'string') {
          return createElement('img', {
            src: value,
            alt: 'preview',
            style: { width: 48, height: 48, objectFit: 'cover', borderRadius: 4 },
          });
        }
        return '\u2014';
      },
    },
    { key: 'inscription', label: 'Inscription', width: '80px' },
    { key: 'description_en', label: 'Description' },
    { key: 'photographer', label: 'Photographer' },
    {
      key: 'is_drawing',
      label: 'Drawing?',
      width: '70px',
      render: (value) => (value ? 'Yes' : 'No'),
    },
    { key: 'display_order', label: '#', width: '50px' },
  ],

  tableFilters: [
    { paramKey: 'inscription', label: 'Inscription', fkEndpoint: '/inscriptions/', fkLabelField: 'title_en' },
  ],
};

export default inscriptionImagesConfig;
