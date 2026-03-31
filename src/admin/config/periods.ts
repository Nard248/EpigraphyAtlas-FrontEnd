import type { AdminEntityConfig } from '../types';

export const periodsConfig: AdminEntityConfig = {
  slug: 'periods',
  label: 'Period',
  labelPlural: 'Periods',
  apiEndpoint: '/periods/',
  group: 'authority',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'label_en',

  fields: [
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true },
    { key: 'label_en', label: 'Label (EN)', type: 'text', required: true },
    { key: 'label_hy', label: 'Label (HY)', type: 'text' },
    { key: 'date_start', label: 'Date Start', type: 'number', placeholder: 'AD year' },
    { key: 'date_end', label: 'Date End', type: 'number', placeholder: 'AD year' },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '140px' },
    { key: 'label_en', label: 'Label (EN)', sortable: true },
    { key: 'date_start', label: 'Start' },
    { key: 'date_end', label: 'End' },
  ],
};

export default periodsConfig;
