import type { ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: string }> {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
  onEdit?: (row: T) => void;
  onToggleStatus?: (row: T) => void;
  onDelete?: (row: T) => void;
}

export function DataTable<T extends { id: string; isActive?: boolean }>({
  columns,
  rows,
  emptyMessage = "No records found.",
  onEdit,
  onToggleStatus,
  onDelete,
}: DataTableProps<T>) {
  const hasActions = Boolean(onEdit || onToggleStatus || onDelete);

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
            {hasActions && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (hasActions ? 1 : 0)} className="empty-cell">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render(row)}</td>
                ))}
                {hasActions && (
                  <td className="actions-cell">
                    {onEdit && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onEdit(row)}
                      >
                        Edit
                      </button>
                    )}
                    {onToggleStatus && typeof row.isActive === "boolean" && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onToggleStatus(row)}
                      >
                        {row.isActive ? "Deactivate" : "Activate"}
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => onDelete(row)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
