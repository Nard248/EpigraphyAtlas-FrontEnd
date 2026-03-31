import { Link } from 'react-router-dom';
import type { AdminEntityConfig, AdminTableFilter } from '../types';
import { useAdminFKOptions } from '../hooks/useAdminFKOptions';
import './AdminTable.css';

interface AdminTableProps {
  config: AdminEntityConfig;
  data: Record<string, unknown>[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  sortField: string | null;
  sortDirection: 'asc' | 'desc';
  tableFilterValues: Record<string, unknown>;
  onTableFilterChange: (key: string, value: unknown) => void;
  onSearchChange: (term: string) => void;
  onPageChange: (page: number) => void;
  onSortChange: (field: string) => void;
  onEdit: (row: Record<string, unknown>) => void;
  onDelete: (row: Record<string, unknown>) => void;
  onCreate: () => void;
}

export function AdminTable({
  config,
  data,
  totalCount,
  currentPage,
  totalPages,
  isLoading,
  error,
  searchTerm,
  sortField,
  sortDirection,
  tableFilterValues,
  onTableFilterChange,
  onSearchChange,
  onPageChange,
  onSortChange,
  onEdit,
  onDelete,
  onCreate,
}: AdminTableProps) {
  return (
    <div className="admin-table-container">
      {/* Header */}
      <div className="admin-table-header">
        <div>
          <h1 className="admin-table-title">
            {config.labelPlural}
            <span className="admin-table-count">{totalCount}</span>
          </h1>
        </div>
        <button className="btn-create" onClick={onCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New {config.label}
        </button>
      </div>

      {/* Search */}
      {config.searchable !== false && (
        <div className="admin-table-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder={`Search ${config.labelPlural.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      )}

      {/* Table Filters */}
      {config.tableFilters && config.tableFilters.length > 0 && (
        <div className="admin-table-filters">
          {config.tableFilters.map((tf) => (
            <TableFilterDropdown
              key={tf.paramKey}
              filter={tf}
              value={tableFilterValues[tf.paramKey]}
              parentValue={tf.dependsOn ? tableFilterValues[tf.dependsOn] : undefined}
              onChange={(val) => onTableFilterChange(tf.paramKey, val)}
            />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="admin-table-error">Failed to load data: {error}</div>
      )}

      {/* Table */}
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              {config.columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={col.sortable ? 'sortable' : ''}
                  onClick={col.sortable ? () => onSortChange(col.key) : undefined}
                >
                  {col.label}
                  {col.sortable && sortField === col.key && (
                    <span className="sort-arrow">
                      {sortDirection === 'asc' ? ' \u25B2' : ' \u25BC'}
                    </span>
                  )}
                </th>
              ))}
              <th style={{ width: '80px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && data.length === 0 ? (
              <tr>
                <td colSpan={config.columns.length + 1} className="table-loading">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={config.columns.length + 1} className="table-empty">
                  No {config.labelPlural.toLowerCase()} found
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id as number}>
                  {config.columns.map((col) => (
                    <td key={col.key}>
                      {col.render
                        ? col.render(row[col.key], row)
                        : renderCellValue(row[col.key])}
                    </td>
                  ))}
                  <td>
                    <div className="row-actions">
                      {/* Custom row actions */}
                      {config.customRowActions?.map((action) => (
                        action.getUrl ? (
                          <Link
                            key={action.key}
                            to={action.getUrl(row)}
                            className="row-action-btn custom"
                            title={action.label}
                          >
                            {action.icon === 'code' ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="16 18 22 12 16 6" />
                                <polyline points="8 6 2 12 8 18" />
                              </svg>
                            ) : (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            )}
                          </Link>
                        ) : null
                      ))}
                      <button
                        className="row-action-btn edit"
                        onClick={() => onEdit(row)}
                        title="Edit"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        className="row-action-btn delete"
                        onClick={() => onDelete(row)}
                        title="Delete"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-table-pagination">
          <span className="pagination-info">
            Page {currentPage} of {totalPages} ({totalCount} items)
          </span>
          <div className="pagination-buttons">
            <button
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  className={p === currentPage ? 'active' : ''}
                  onClick={() => onPageChange(p)}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function renderCellValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  const str = String(value);
  return str.length > 80 ? str.slice(0, 80) + '...' : str;
}

// ─── Table Filter Dropdown (with cascading support) ─

function TableFilterDropdown({ filter, value, parentValue, onChange }: {
  filter: AdminTableFilter;
  value: unknown;
  parentValue?: unknown;
  onChange: (value: unknown) => void;
}) {
  // Build cascading filter params
  let filterParams: Record<string, unknown> | undefined;
  if (filter.dependsOn && filter.dependsOnParam && parentValue) {
    filterParams = { [filter.dependsOnParam]: parentValue };
  }

  const { data: options, isLoading } = useAdminFKOptions(
    filter.fkEndpoint,
    filter.fkLabelField ?? 'name_en',
    'id',
    filterParams
  );

  const isDisabled = isLoading || (filter.dependsOn && !parentValue);

  return (
    <div className="table-filter-item">
      <label className="table-filter-label">{filter.label}</label>
      <select
        className="table-filter-select"
        value={value !== null && value !== undefined ? String(value) : ''}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}
        disabled={!!isDisabled}
      >
        <option value="">All</option>
        {options?.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
