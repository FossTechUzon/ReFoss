import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "./Modal";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: string }> {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
  onAddBranch?: (row: T) => void;
  onAssignPermissions?: (row: T) => void;
  onViewReceipt?: (row: T) => void;
  canViewReceipt?: (row: T) => boolean;
  onEdit?: (row: T) => void;
  onDetails?: (row: T) => void;
  onToggleStatus?: (row: T) => void;
  onDelete?: (row: T) => void;
}

interface MenuPosition {
  top: number;
  left: number;
}

export function DataTable<T extends { id: string; isActive?: boolean }>({
  columns,
  rows,
  emptyMessage = "No records found.",
  onAddBranch,
  onAssignPermissions,
  onViewReceipt,
  canViewReceipt,
  onEdit,
  onDetails,
  onToggleStatus,
  onDelete,
}: DataTableProps<T>) {
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const [detailsRow, setDetailsRow] = useState<T | null>(null);
  const hasActions = Boolean(
    onAddBranch || onAssignPermissions || onViewReceipt || onEdit || onDetails || onToggleStatus || onDelete
  );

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
      top: rect.bottom + 6,
      left: rect.left,
    });
  }

  function closeMenu() {
    setOpenRowId(null);
    setMenuPos(null);
  }

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {hasActions && <th className="actions-col">Action</th>}
              {columns.map((col) => (
                <th key={col.key}>{col.header}</th>
              ))}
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
                    {hasActions && (
                      <td className="actions-cell">
                        <div
                          className="action-menu"
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className={`action-trigger ${isOpen ? "open" : ""}`}
                            aria-label="Row actions"
                            aria-haspopup="menu"
                            aria-expanded={isOpen}
                            onClick={(e) => toggleMenu(row.id, e.currentTarget)}
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                              <circle cx="8" cy="3" r="1.35" />
                              <circle cx="8" cy="8" r="1.35" />
                              <circle cx="8" cy="13" r="1.35" />
                            </svg>
                          </button>
                          {isOpen && menuPos && (
                            <div
                              className="action-dropdown"
                              role="menu"
                              style={{ top: menuPos.top, left: menuPos.left }}
                            >
                              {onAddBranch && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="action-dropdown-item"
                                  onClick={() => {
                                    closeMenu();
                                    onAddBranch(row);
                                  }}
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                  <span>Add Branch</span>
                                </button>
                              )}

                              {onEdit && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="action-dropdown-item edit"
                                  onClick={() => {
                                    closeMenu();
                                    onEdit(row);
                                  }}
                                >
                                  <svg className="action-icon edit" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M12 20h9" />
                                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                  </svg>
                                  <span>Edit</span>
                                </button>
                              )}

                              <button
                                type="button"
                                role="menuitem"
                                className="action-dropdown-item details"
                                onClick={() => {
                                  closeMenu();
                                  if (onDetails) {
                                    onDetails(row);
                                  } else {
                                    setDetailsRow(row);
                                  }
                                }}
                              >
                                <svg className="action-icon details" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                <span>Details</span>
                              </button>

                              {onViewReceipt && (!canViewReceipt || canViewReceipt(row)) && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="action-dropdown-item"
                                  onClick={() => {
                                    closeMenu();
                                    onViewReceipt(row);
                                  }}
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
                                    <path d="M8 7h8" />
                                    <path d="M8 11h8" />
                                    <path d="M8 15h5" />
                                  </svg>
                                  <span>View Receipt</span>
                                </button>
                              )}

                              {onAssignPermissions && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="action-dropdown-item permissions"
                                  onClick={() => {
                                    closeMenu();
                                    onAssignPermissions(row);
                                  }}
                                >
                                  <svg className="action-icon permissions" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    <path d="m9 12 2 2 4-4" />
                                  </svg>
                                  <span>Assign Permissions</span>
                                </button>
                              )}

                              {onToggleStatus && typeof row.isActive === "boolean" && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="action-dropdown-item toggle"
                                  onClick={() => {
                                    closeMenu();
                                    onToggleStatus(row);
                                  }}
                                >
                                  <svg className="action-icon toggle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                                    <line x1="12" y1="2" x2="12" y2="12" />
                                  </svg>
                                  <span>{row.isActive ? "Deactivate" : "Activate"}</span>
                                </button>
                              )}

                              {onDelete && (
                                <>
                                  <div className="action-dropdown-divider" role="separator" />
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="action-dropdown-item danger"
                                    onClick={() => {
                                      closeMenu();
                                      onDelete(row);
                                    }}
                                  >
                                    <svg className="action-icon delete" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                      <line x1="10" y1="11" x2="10" y2="17" />
                                      <line x1="14" y1="11" x2="14" y2="17" />
                                    </svg>
                                    <span>Delete</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key}>{col.render(row)}</td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(detailsRow)}
        title="Record Details"
        onClose={() => setDetailsRow(null)}
      >
        {detailsRow && (
          <div className="details-list">
            {columns.map((col) => (
              <div key={col.key} className="details-row">
                <span className="details-label">{col.header}</span>
                <span className="details-value">{col.render(detailsRow)}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
