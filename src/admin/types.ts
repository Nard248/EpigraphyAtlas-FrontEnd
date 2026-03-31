import type { ReactNode } from 'react';

// ─── Field Types ──────────────────────────────────────

export type AdminFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'fk'
  | 'm2m'
  | 'file'
  | 'readonly'
  | 'url';

// ─── Field Configuration ──────────────────────────────

export interface AdminFieldConfig {
  key: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  defaultValue?: unknown;

  // FK dropdown
  fkEndpoint?: string;
  fkLabelField?: string;     // default: 'name_en'
  fkValueField?: string;     // default: 'id'
  fkSearchable?: boolean;
  /** Cascading: form field key whose value filters this FK's options */
  fkDependsOn?: string;
  /** Cascading: API query param to send (e.g., 'monument' for ?monument=X) */
  fkFilterParam?: string;

  // M2M multi-select
  m2mEndpoint?: string;
  m2mLabelField?: string;    // default: 'name_en'
  m2mWriteKey?: string;      // API write key (e.g., 'script_ids')

  // Static select options
  options?: { value: string; label: string }[];

  // File upload
  accept?: string;

  // Table display
  showInTable?: boolean;
  showInForm?: boolean;       // default: true
  fullWidth?: boolean;
  formGroup?: string;
}

// ─── Table Column Configuration ───────────────────────

export interface AdminTableColumn {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
}

// ─── Entity Configuration ─────────────────────────────

export type AdminEntityGroup = 'content' | 'geography' | 'authority' | 'media' | 'links';

export interface AdminEntityConfig {
  slug: string;
  label: string;
  labelPlural: string;
  apiEndpoint: string;
  group: AdminEntityGroup;

  fields: AdminFieldConfig[];
  columns: AdminTableColumn[];

  defaultSort?: string;
  searchable?: boolean;
  pageSize?: number;
  displayField?: string;
  supportsFileUpload?: boolean;

  /** Custom row action buttons (in addition to edit/delete) */
  customRowActions?: AdminCustomRowAction[];

  /** Table-level FK filter dropdowns shown above the table */
  tableFilters?: AdminTableFilter[];
}

export interface AdminCustomRowAction {
  key: string;
  label: string;
  /** Build URL for link-based actions, receives the row data */
  getUrl?: (row: Record<string, unknown>) => string;
  icon?: 'code' | 'eye' | 'download';
}

export interface AdminTableFilter {
  /** API query param key (e.g., 'monument', 'inscription') */
  paramKey: string;
  label: string;
  /** Endpoint to load dropdown options */
  fkEndpoint: string;
  fkLabelField?: string;  // default: 'name_en'
  /** Cascading: another tableFilter's paramKey that controls this filter's options */
  dependsOn?: string;
  /** Cascading: API query param to send when filtering options */
  dependsOnParam?: string;
}
