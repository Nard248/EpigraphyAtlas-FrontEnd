import { useState, useEffect } from 'react';
import type { AdminEntityConfig, AdminFieldConfig } from '../types';
import { useAdminFKOptions } from '../hooks/useAdminFKOptions';
import './AdminFormModal.css';

interface AdminFormModalProps {
  config: AdminEntityConfig;
  mode: 'create' | 'edit';
  initialData?: Record<string, unknown>;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
  isSubmitting: boolean;
  fieldErrors: Record<string, string[]>;
}

export function AdminFormModal({
  config,
  mode,
  initialData,
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  fieldErrors,
}: AdminFormModalProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  // Initialize form data
  useEffect(() => {
    if (!config) return;
    if (mode === 'edit' && initialData) {
      setFormData({ ...initialData });
    } else {
      const defaults: Record<string, unknown> = {};
      for (const field of config.fields) {
        if (field.defaultValue !== undefined) {
          defaults[field.key] = field.defaultValue;
        }
      }
      setFormData(defaults);
    }
  }, [mode, initialData, config]);

  const handleChange = (key: string, value: unknown) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      // Clear dependent fields when a parent FK changes
      if (config) {
        for (const field of config.fields) {
          if (field.fkDependsOn === key) {
            next[field.key] = null;
          }
        }
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter out read-only and empty fields
    const payload: Record<string, unknown> = {};
    for (const field of config.fields) {
      if (field.type === 'readonly') continue;
      if (field.showInForm === false) continue;
      const value = formData[field.key];
      if (value !== undefined && value !== '') {
        payload[field.key] = value;
      } else if (field.type === 'boolean') {
        payload[field.key] = !!value;
      } else if (value === '' && (field.type === 'fk' || field.type === 'number')) {
        payload[field.key] = null;
      }
    }
    onSubmit(payload);
  };

  if (!isOpen || !config) return null;

  const formFields = config.fields.filter((f) => f.showInForm !== false && f.type !== 'readonly');

  // Group fields by formGroup
  const groups: { label: string | null; fields: AdminFieldConfig[] }[] = [];
  let currentGroup: string | null | undefined = undefined; // sentinel: forces first field to create a group
  for (const field of formFields) {
    const group = field.formGroup ?? null;
    if (group !== currentGroup || groups.length === 0) {
      groups.push({ label: group, fields: [field] });
      currentGroup = group;
    } else {
      groups[groups.length - 1].fields.push(field);
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="form-modal-header">
          <h2>{mode === 'create' ? `New ${config.label}` : `Edit ${config.label}`}</h2>
          <button className="form-modal-close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
            </svg>
          </button>
        </div>

        <form className="form-modal-body" onSubmit={handleSubmit}>
          {groups.map((group, gi) => (
            <div key={gi}>
              {group.label && (
                <div className="form-group-label">{group.label}</div>
              )}
              <div className="form-fields-grid">
                {group.fields.map((field) => (
                  <div
                    key={field.key}
                    className={`form-field ${field.fullWidth ? 'full-width' : ''}`}
                  >
                    <FieldRenderer
                      field={field}
                      value={formData[field.key]}
                      formData={formData}
                      onChange={handleChange}
                      errors={fieldErrors[field.key]}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="form-modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Field Renderer ─────────────────────────────────

interface FieldRendererProps {
  field: AdminFieldConfig;
  value: unknown;
  formData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  errors?: string[];
}

function FieldRenderer({ field, value, formData, onChange, errors }: FieldRendererProps) {
  const hasError = errors && errors.length > 0;

  return (
    <>
      <label className="field-label">
        {field.label}
        {field.required && <span className="field-required">*</span>}
      </label>

      {field.type === 'text' || field.type === 'url' ? (
        <input
          type={field.type === 'url' ? 'url' : 'text'}
          className={`field-input ${hasError ? 'field-error' : ''}`}
          value={String(value ?? '')}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
        />
      ) : field.type === 'number' ? (
        <input
          type="number"
          className={`field-input ${hasError ? 'field-error' : ''}`}
          value={value !== null && value !== undefined ? String(value) : ''}
          onChange={(e) => onChange(field.key, e.target.value ? Number(e.target.value) : null)}
          placeholder={field.placeholder}
        />
      ) : field.type === 'textarea' ? (
        <textarea
          className={`field-input field-textarea ${hasError ? 'field-error' : ''}`}
          value={String(value ?? '')}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={field.placeholder}
          rows={4}
        />
      ) : field.type === 'boolean' ? (
        <label className="field-checkbox">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(field.key, e.target.checked)}
          />
          <span>{field.label}</span>
        </label>
      ) : field.type === 'select' ? (
        <select
          className={`field-input ${hasError ? 'field-error' : ''}`}
          value={String(value ?? '')}
          onChange={(e) => onChange(field.key, e.target.value)}
        >
          <option value="">-- Select --</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : field.type === 'fk' ? (
        <FKField field={field} value={value} formData={formData} onChange={onChange} hasError={!!hasError} />
      ) : field.type === 'm2m' ? (
        <M2MField field={field} value={value} onChange={onChange} />
      ) : field.type === 'file' ? (
        <input
          type="file"
          className="field-input"
          accept={field.accept}
          onChange={(e) => onChange(field.key, e.target.files?.[0] ?? null)}
        />
      ) : null}

      {field.helpText && <span className="field-help">{field.helpText}</span>}
      {hasError && (
        <div className="field-errors">
          {errors!.map((err, i) => <span key={i}>{err}</span>)}
        </div>
      )}
    </>
  );
}

// ─── FK Select Field (with cascading support) ──────

function FKField({ field, value, formData, onChange, hasError }: {
  field: AdminFieldConfig;
  value: unknown;
  formData: Record<string, unknown>;
  onChange: (k: string, v: unknown) => void;
  hasError: boolean;
}) {
  // Build cascading filter params from parent field value
  let filterParams: Record<string, unknown> | undefined;
  if (field.fkDependsOn && field.fkFilterParam) {
    const parentValue = formData[field.fkDependsOn];
    if (parentValue !== null && parentValue !== undefined && parentValue !== '') {
      filterParams = { [field.fkFilterParam]: parentValue };
    }
  }

  const { data: options, isLoading } = useAdminFKOptions(
    field.fkEndpoint,
    field.fkLabelField ?? 'name_en',
    field.fkValueField ?? 'id',
    filterParams
  );

  // If this field depends on a parent and parent is not set, disable it
  const parentNotSet = field.fkDependsOn && !formData[field.fkDependsOn];
  const isDisabled = isLoading || !!parentNotSet;
  const placeholder = parentNotSet
    ? `Select ${field.fkDependsOn} first`
    : isLoading ? 'Loading...' : 'None';

  return (
    <select
      className={`field-input ${hasError ? 'field-error' : ''}`}
      value={value !== null && value !== undefined ? String(value) : ''}
      onChange={(e) => onChange(field.key, e.target.value ? Number(e.target.value) : null)}
      disabled={isDisabled}
    >
      <option value="">-- {placeholder} --</option>
      {options?.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

// ─── M2M Multi-Select Field ─────────────────────────

function M2MField({ field, value, onChange }: {
  field: AdminFieldConfig; value: unknown; onChange: (k: string, v: unknown) => void;
}) {
  const { data: options, isLoading } = useAdminFKOptions(
    field.m2mEndpoint,
    field.m2mLabelField ?? 'name_en',
    'id'
  );

  const selected = Array.isArray(value) ? (value as number[]) : [];

  const toggle = (id: number) => {
    const next = selected.includes(id)
      ? selected.filter((v) => v !== id)
      : [...selected, id];
    onChange(field.key, next);
  };

  if (isLoading) return <span className="field-help">Loading options...</span>;

  return (
    <div className="m2m-field">
      {options?.map((opt) => (
        <label key={opt.value} className="m2m-option">
          <input
            type="checkbox"
            checked={selected.includes(opt.value)}
            onChange={() => toggle(opt.value)}
          />
          <span>{opt.label}</span>
        </label>
      ))}
      {(!options || options.length === 0) && (
        <span className="field-help">No options available</span>
      )}
    </div>
  );
}
