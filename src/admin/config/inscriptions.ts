import type { AdminEntityConfig } from '../types';

export const inscriptionsConfig: AdminEntityConfig = {
  slug: 'inscriptions',
  label: 'Inscription',
  labelPlural: 'Inscriptions',
  apiEndpoint: '/inscriptions/',
  group: 'content',
  searchable: true,
  defaultSort: 'xml_id',
  displayField: 'title_en',

  fields: [
    // ── Identity ──────────────────────────────────────────
    { key: 'xml_id', label: 'XML ID', type: 'text', required: true, formGroup: 'Identity' },
    { key: 'title_en', label: 'Title (EN)', type: 'text', formGroup: 'Identity' },
    { key: 'title_hy', label: 'Title (HY)', type: 'text', formGroup: 'Identity' },

    // ── Location ──────────────────────────────────────────
    {
      key: 'monument',
      label: 'Monument',
      type: 'fk',
      fkEndpoint: '/monuments/',
      fkLabelField: 'name_en',
      fkSearchable: true,
      formGroup: 'Location',
    },
    {
      key: 'submonument',
      label: 'Sub-monument',
      type: 'fk',
      fkEndpoint: '/submonuments/',
      fkLabelField: 'name_en',
      fkSearchable: true,
      fkDependsOn: 'monument',
      fkFilterParam: 'monument',
      formGroup: 'Location',
    },

    // ── Classification ────────────────────────────────────
    {
      key: 'object_type',
      label: 'Object Type',
      type: 'fk',
      fkEndpoint: '/object-types/',
      fkLabelField: 'name_en',
      formGroup: 'Classification',
    },
    {
      key: 'material',
      label: 'Material',
      type: 'fk',
      fkEndpoint: '/materials/',
      fkLabelField: 'name_en',
      formGroup: 'Classification',
    },
    {
      key: 'technique',
      label: 'Technique',
      type: 'fk',
      fkEndpoint: '/techniques/',
      fkLabelField: 'name_en',
      formGroup: 'Classification',
    },
    {
      key: 'condition',
      label: 'Condition',
      type: 'fk',
      fkEndpoint: '/conditions/',
      fkLabelField: 'name_en',
      formGroup: 'Classification',
    },
    {
      key: 'scripts',
      label: 'Scripts',
      type: 'm2m',
      m2mEndpoint: '/scripts/',
      m2mLabelField: 'name_en',
      m2mWriteKey: 'script_ids',
      formGroup: 'Classification',
    },
    {
      key: 'inscription_types',
      label: 'Inscription Types',
      type: 'm2m',
      m2mEndpoint: '/inscription-types/',
      m2mLabelField: 'name_en',
      m2mWriteKey: 'inscription_type_ids',
      formGroup: 'Classification',
    },

    // ── Dating ────────────────────────────────────────────
    { key: 'date_text', label: 'Date (Text)', type: 'text', formGroup: 'Dating' },
    { key: 'date_armenian', label: 'Date (Armenian)', type: 'text', formGroup: 'Dating' },
    { key: 'date_gregorian', label: 'Date (Gregorian)', type: 'text', formGroup: 'Dating' },
    { key: 'date_gregorian_int', label: 'Exact Date (Year)', type: 'number', formGroup: 'Dating', helpText: 'Pattern A: exact year' },
    { key: 'date_not_before', label: 'Not Before (Year)', type: 'number', formGroup: 'Dating', helpText: 'Pattern B: range lower bound' },
    { key: 'date_not_after', label: 'Not After (Year)', type: 'number', formGroup: 'Dating', helpText: 'Pattern B: range upper bound' },
    { key: 'date_precision', label: 'Date Precision', type: 'select', formGroup: 'Dating', options: [
      { value: 'exact', label: 'Exact' },
      { value: 'high', label: 'High' },
      { value: 'medium', label: 'Medium' },
      { value: 'low', label: 'Low' },
    ] },
    { key: 'date_evidence', label: 'Date Evidence', type: 'select', formGroup: 'Dating', options: [
      { value: 'internal-date', label: 'Internal date' },
      { value: 'lettering', label: 'Lettering' },
      { value: 'context', label: 'Context' },
      { value: 'archaeological', label: 'Archaeological' },
    ] },

    // ── Dimensions ────────────────────────────────────────
    { key: 'dimensions_h', label: 'Height', type: 'number', formGroup: 'Dimensions' },
    { key: 'dimensions_w', label: 'Width', type: 'number', formGroup: 'Dimensions' },
    { key: 'dimensions_d', label: 'Depth', type: 'number', formGroup: 'Dimensions' },
    { key: 'line_count', label: 'Line Count', type: 'number', formGroup: 'Dimensions' },

    // ── Layout ────────────────────────────────────────────
    { key: 'layout_en', label: 'Layout (EN)', type: 'textarea', fullWidth: true, formGroup: 'Layout' },
    { key: 'layout_hy', label: 'Layout (HY)', type: 'textarea', fullWidth: true, formGroup: 'Layout' },

    // ── Text ──────────────────────────────────────────────
    { key: 'edition_diplomatic', label: 'Edition (Diplomatic)', type: 'textarea', fullWidth: true, formGroup: 'Text' },
    { key: 'edition_interpretive', label: 'Edition (Interpretive)', type: 'textarea', fullWidth: true, formGroup: 'Text' },

    // ── Translations ──────────────────────────────────────
    { key: 'translation_en', label: 'Translation (EN)', type: 'textarea', fullWidth: true, formGroup: 'Translations' },
    { key: 'translation_hy', label: 'Translation (HY)', type: 'textarea', fullWidth: true, formGroup: 'Translations' },

    // ── Commentary ────────────────────────────────────────
    { key: 'commentary_en', label: 'Commentary (EN)', type: 'textarea', fullWidth: true, formGroup: 'Commentary' },
    { key: 'commentary_hy', label: 'Commentary (HY)', type: 'textarea', fullWidth: true, formGroup: 'Commentary' },

    // ── Other ─────────────────────────────────────────────
    { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
  ],

  columns: [
    { key: 'xml_id', label: 'XML ID', sortable: true, width: '100px' },
    { key: 'title_en', label: 'Title', sortable: true },
    { key: 'object_type_name', label: 'Object Type' },
    { key: 'monument_name', label: 'Monument' },
    { key: 'place_name', label: 'Place' },
    { key: 'display_date', label: 'Date', width: '80px' },
  ],

  customRowActions: [
    {
      key: 'edit-xml',
      label: 'Edit XML',
      icon: 'code',
      getUrl: (row) => `/admin/inscriptions/${row.id}/editor`,
    },
  ],

  tableFilters: [
    { paramKey: 'monument', label: 'Monument', fkEndpoint: '/monuments/', fkLabelField: 'name_en' },
    { paramKey: 'object_type', label: 'Object Type', fkEndpoint: '/object-types/', fkLabelField: 'name_en' },
    { paramKey: 'inscription_types', label: 'Inscription Type', fkEndpoint: '/inscription-types/', fkLabelField: 'name_en' },
  ],
};

export default inscriptionsConfig;
