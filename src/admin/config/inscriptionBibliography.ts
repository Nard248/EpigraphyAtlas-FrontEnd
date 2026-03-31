import type { AdminEntityConfig } from '../types';

export const inscriptionBibliographyConfig: AdminEntityConfig = {
  slug: 'inscription-bibliography',
  label: 'Bibliography Citation',
  labelPlural: 'Bibliography Citations',
  apiEndpoint: '/inscription-bibliography/',
  group: 'links',
  displayField: 'cited_page',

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
    {
      key: 'bibliography',
      label: 'Bibliography',
      type: 'fk',
      required: true,
      fkEndpoint: '/bibliography/',
      fkLabelField: 'title',
    },
    { key: 'cited_page', label: 'Cited Page', type: 'text', placeholder: 'e.g., pp. 42-45' },
  ],

  columns: [
    {
      key: 'inscription',
      label: 'Inscription',
      render: (_v, row) => {
        const r = row as Record<string, any>;
        return `#${r.inscription}`;
      },
    },
    {
      key: 'bibliography',
      label: 'Bibliography',
      render: (_v, row) => {
        const r = row as Record<string, any>;
        return `${r.bibliography_detail?.author} \u2014 ${r.bibliography_detail?.title}`;
      },
    },
    { key: 'cited_page', label: 'Cited Page' },
  ],

  tableFilters: [
    { paramKey: 'inscription', label: 'Inscription', fkEndpoint: '/inscriptions/', fkLabelField: 'title_en' },
    { paramKey: 'bibliography', label: 'Bibliography', fkEndpoint: '/bibliography/', fkLabelField: 'title' },
  ],
};

export default inscriptionBibliographyConfig;
