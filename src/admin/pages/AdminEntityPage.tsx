import { useState, useCallback, useMemo } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { getEntityConfig } from '../config/entities';
import { useAdminList } from '../hooks/useAdminList';
import { useAdminCreate, useAdminUpdate, useAdminDelete, useAdminUpload } from '../hooks/useAdminMutations';
import { useDebounce } from '../hooks/useDebounce';
import { AdminTable } from '../components/AdminTable';
import { AdminFormModal } from '../components/AdminFormModal';
import { AdminDeleteDialog } from '../components/AdminDeleteDialog';
import type { AdminEntityConfig } from '../types';
import type { ApiError } from '../../api';
import './AdminEntityPage.css';

type ModalMode = null | 'create' | 'edit';

export default function AdminEntityPage() {
  const { entitySlug } = useParams<{ entitySlug: string }>();
  const config = entitySlug ? getEntityConfig(entitySlug) : undefined;

  // State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [tableFilterValues, setTableFilterValues] = useState<Record<string, unknown>>({});
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(null);
  const [deletingRow, setDeletingRow] = useState<Record<string, unknown> | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const debouncedSearch = useDebounce(search);



  // Build query params (includes table filter values)
  const queryParams = useMemo(() => {
    const params: Record<string, unknown> = {
      page,
      page_size: config?.pageSize ?? 25,
    };
    if (debouncedSearch) params.search = debouncedSearch;
    if (sortField) {
      params.ordering = sortDir === 'desc' ? `-${sortField}` : sortField;
    } else if (config?.defaultSort) {
      params.ordering = config.defaultSort;
    }
    // Merge table filter values
    for (const [key, value] of Object.entries(tableFilterValues)) {
      if (value !== null && value !== undefined && value !== '') {
        params[key] = value;
      }
    }
    return params;
  }, [page, debouncedSearch, sortField, sortDir, config, tableFilterValues]);

  // Queries & mutations
  const { data, isLoading, error } = useAdminList(
    entitySlug ?? '',
    config?.apiEndpoint ?? '',
    queryParams
  );

  const createMut = useAdminCreate(entitySlug ?? '', config?.apiEndpoint ?? '');
  const updateMut = useAdminUpdate(entitySlug ?? '', config?.apiEndpoint ?? '');
  const deleteMut = useAdminDelete(entitySlug ?? '', config?.apiEndpoint ?? '');
  const uploadMut = useAdminUpload(entitySlug ?? '', config?.apiEndpoint ?? '');

  // Handlers
  const handleCreate = useCallback(() => {
    setFieldErrors({});
    setEditingRow(null);
    setModalMode('create');
  }, []);

  const handleEdit = useCallback((row: Record<string, unknown>) => {
    setFieldErrors({});
    setEditingRow(row);
    setModalMode('edit');
  }, []);

  const handleDelete = useCallback((row: Record<string, unknown>) => {
    setDeletingRow(row);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalMode(null);
    setEditingRow(null);
    setFieldErrors({});
  }, []);

  const handleSort = useCallback((field: string) => {
    setSortField((prev) => {
      if (prev === field) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        return field;
      }
      setSortDir('asc');
      return field;
    });
  }, []);

  const handleFormSubmit = useCallback((formData: Record<string, unknown>) => {
    if (!config) return;

    // Remap M2M write keys
    const payload = remapM2MKeys(formData, config);

    const onError = (err: ApiError) => {
      setFieldErrors(err.fieldErrors ?? {});
    };

    if (config.supportsFileUpload && hasFileField(formData)) {
      const fd = buildFormData(payload);
      uploadMut.mutate(fd, {
        onSuccess: () => handleCloseModal(),
        onError,
      });
    } else if (modalMode === 'create') {
      createMut.mutate(payload, {
        onSuccess: () => handleCloseModal(),
        onError,
      });
    } else if (modalMode === 'edit' && editingRow) {
      const id = editingRow.id as number;
      updateMut.mutate({ id, data: payload }, {
        onSuccess: () => handleCloseModal(),
        onError,
      });
    }
  }, [config, modalMode, editingRow, createMut, updateMut, uploadMut, handleCloseModal]);

  const handleConfirmDelete = useCallback(() => {
    if (!deletingRow) return;
    const id = deletingRow.id as number;
    deleteMut.mutate(id, {
      onSuccess: () => setDeletingRow(null),
    });
  }, [deletingRow, deleteMut]);

  if (!config) {
    return <Navigate to="/admin" replace />;
  }

  const pageSize = config.pageSize ?? 25;
  const totalCount = data?.count ?? 0;
  const resultsOnPage = data?.results?.length ?? 0;
  // Backend may ignore page_size and return all results on one page.
  // If results count equals total count, there's only 1 page.
  const effectivePageSize = (page === 1 && resultsOnPage >= totalCount) ? totalCount : pageSize;
  const totalPages = effectivePageSize > 0 ? Math.ceil(totalCount / effectivePageSize) : 1;
  const items = (data?.results ?? []) as Record<string, unknown>[];
  const displayField = config.displayField ?? 'name_en';
  const isSubmitting = createMut.isPending || updateMut.isPending || uploadMut.isPending;

  return (
    <div className="admin-entity-page">
      <AdminTable
        config={config}
        data={items}
        totalCount={totalCount}
        currentPage={page}
        totalPages={totalPages}
        isLoading={isLoading}
        error={error?.message ?? null}
        searchTerm={search}
        sortField={sortField}
        sortDirection={sortDir}
        tableFilterValues={tableFilterValues}
        onTableFilterChange={(key, val) => {
          setTableFilterValues((prev) => {
            const next = { ...prev, [key]: val || undefined };
            // Clear dependent table filters
            if (config.tableFilters) {
              for (const tf of config.tableFilters) {
                if (tf.dependsOn === key) {
                  next[tf.paramKey] = undefined;
                }
              }
            }
            return next;
          });
          setPage(1);
        }}
        onSearchChange={(val) => { setSearch(val); setPage(1); }}
        onPageChange={setPage}
        onSortChange={handleSort}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCreate={handleCreate}
      />

      {modalMode && (
        <AdminFormModal
          config={config}
          mode={modalMode}
          initialData={editingRow ?? undefined}
          isOpen={true}
          onClose={handleCloseModal}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          fieldErrors={fieldErrors}
        />
      )}

      {deletingRow && (
        <AdminDeleteDialog
          entityLabel={config.label}
          itemName={String(deletingRow[displayField] ?? deletingRow.xml_id ?? deletingRow.id ?? '')}
          isOpen={true}
          isDeleting={deleteMut.isPending}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingRow(null)}
        />
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────

function remapM2MKeys(data: Record<string, unknown>, config: AdminEntityConfig): Record<string, unknown> {
  const result = { ...data };
  for (const field of config.fields) {
    if (field.type === 'm2m' && field.m2mWriteKey && field.key in result) {
      result[field.m2mWriteKey] = result[field.key];
      delete result[field.key];
    }
  }
  return result;
}

function hasFileField(data: Record<string, unknown>): boolean {
  return Object.values(data).some((v) => v instanceof File);
}

function buildFormData(data: Record<string, unknown>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    if (value instanceof File) {
      fd.append(key, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        fd.append(key, String(item));
      }
    } else {
      fd.append(key, String(value));
    }
  }
  return fd;
}
