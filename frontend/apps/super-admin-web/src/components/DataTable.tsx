import { useEffect, useState, type ReactNode } from "react";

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

interface MenuPosition {
  top: number;
  right: number;
}

export function DataTable<T extends { id: string; isActive?: boolean }>({
  columns,
  rows,
  emptyMessage = "No records found.",
  onEdit,
  onToggleStatus,
  onDelete,
}: DataTableProps<T>) {
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const hasActions = Boolean(onEdit || onToggleStatus || onDelete);

  useEffect(() => {
    if (!openRowId) return;

    function handleClose() {
      setOpenRowId(null);
      setMenuPos(null);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }

    document.addEventListener("mousedown", handleClose);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleClose, true);
    return () => {
      document.removeEventListener("mousedown", handleClose);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, [openRowId]);

  function toggleMenu(rowId: string, buttonEl: HTMLButtonElement) {
    if (openRowId === rowId) {
      setOpenRowId(null);
      setMenuPos(null);
      return;
    }
    const rect = buttonEl.getBoundingClientRect();
    setOpenRowId(rowId);
    setMenuPos({
      top: rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  }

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
            rows.map((row) => {
              const isOpen = openRowId === row.id;
              return (
                <tr key={row.id}>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render(row)}</td>
                  ))}
                  {hasActions && (
                    <td className="actions-cell">
                      <div
                        className="action-menu"
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="action-trigger"
                          aria-label="Row actions"
                          aria-haspopup="menu"
                          aria-expanded={isOpen}
                          onClick={(e) => toggleMenu(row.id, e.currentTarget)}
                        >
                          ⋮
                        </button>
                        {isOpen && menuPos && (
                          <div
                            className="action-dropdown"
                            role="menu"
                            style={{ top: menuPos.top, right: menuPos.right }}
                          >
                            {onEdit && (
                              <button
                                type="button"
                                role="menuitem"
                                className="action-dropdown-item"
                                onClick={() => {
                                  setOpenRowId(null);
                                  setMenuPos(null);
                                  onEdit(row);
                                }}
                              >
                                Edit
                              </button>
                            )}
                            {onToggleStatus && typeof row.isActive === "boolean" && (
                              <button
                                type="button"
                                role="menuitem"
                                className="action-dropdown-item"
                                onClick={() => {
                                  setOpenRowId(null);
                                  setMenuPos(null);
                                  onToggleStatus(row);
                                }}
                              >
                                {row.isActive ? "Deactivate" : "Activate"}
                              </button>
                            )}
                            {onDelete && (
                              <button
                                type="button"
                                role="menuitem"
                                className="action-dropdown-item danger"
                                onClick={() => {
                                  setOpenRowId(null);
                                  setMenuPos(null);
                                  onDelete(row);
                                }}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
