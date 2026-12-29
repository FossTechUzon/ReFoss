import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { MasterBase } from "../types";

export interface FieldConfig<T> {
  key: keyof T & string;
  label: string;
  type: "text" | "number" | "textarea" | "checkbox";
  required?: boolean;
  placeholder?: string;
}

export interface SimpleLookupMasterPageProps<T extends MasterBase> {
  title: string;
  singularLabel: string;
  items: T[];
  columns: Column<T>[];
  fields: FieldConfig<T>[];
  createEmptyDraft: () => Omit<T, "id">;
  onChange: (nextItems: T[]) => void;
  onSave?: (draft: Omit<T, "id">, editingItem: T | null) => Promise<void> | void;
  onToggleStatus?: (item: T) => Promise<void> | void;
  onDelete?: (item: T) => Promise<void> | void;
  loading?: boolean;
  error?: string | null;
  searchKeys: (keyof T)[];
  hideStatus?: boolean;
}

export function SimpleLookupMasterPage<T extends MasterBase>({
  title,
  singularLabel,
  items,
  columns,
  fields,
  createEmptyDraft,
  onChange,
  onSave,
  onToggleStatus,
  onDelete,
  loading = false,
  error = null,
  searchKeys,
  hideStatus = false,
}: SimpleLookupMasterPageProps<T>) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Omit<T, "id">>(() => createEmptyDraft());

  const filtered = items.filter((item) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && item.isActive) ||
      (statusFilter === "inactive" && !item.isActive);

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      searchKeys.some((key) =>
        String(item[key] ?? "")
          .toLowerCase()
          .includes(q)
      );

    return matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditingItem(null);
    setDraft(createEmptyDraft());
    setModalOpen(true);
  }

  function openEdit(item: T) {
    setEditingItem(item);
    const { id: _id, ...rest } = item;
    setDraft(rest as Omit<T, "id">);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (onSave) {
      setSaving(true);
      try {
        await onSave(draft, editingItem);
        setModalOpen(false);
      } finally {
        setSaving(false);
      }
      return;
    }

    if (editingItem) {
      onChange(
        items.map((item) =>
          item.id === editingItem.id ? ({ ...draft, id: editingItem.id } as T) : item
        )
      );
    } else {
      const next: T = {
        ...draft,
        id: `${singularLabel.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      } as T;
      onChange([next, ...items]);
    }
    setModalOpen(false);
  }

  async function handleToggleStatus(item: T) {
    if (onToggleStatus) {
      await onToggleStatus(item);
      return;
    }
    onChange(
      items.map((entry) =>
        entry.id === item.id ? { ...entry, isActive: !entry.isActive } : entry
      )
    );
  }

  async function handleDelete(item: T) {
    if (onDelete) {
      await onDelete(item);
      return;
    }
    onChange(items.filter((entry) => entry.id !== item.id));
  }

  const fullColumns: Column<T>[] = hideStatus
    ? columns
    : [
        ...columns,
        {
          key: "isActive",
          header: "Status",
          render: (row) => <StatusBadge active={row.isActive} />,
        },
      ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {!hideStatus && (
            <select
              className="select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          )}
        </div>
        <button type="button" className="btn btn-create" onClick={openCreate}>
          + Create
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <DataTable
        columns={fullColumns}
        rows={filtered}
        emptyMessage={loading ? `Loading ${title.toLowerCase()}...` : `No ${title.toLowerCase()} match your filter.`}
        onEdit={openEdit}
        onToggleStatus={hideStatus ? undefined : handleToggleStatus}
        onDelete={handleDelete}
      />

      <Modal
        open={modalOpen}
        title={editingItem ? `Edit ${singularLabel}` : `Add ${singularLabel}`}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          {fields.map((field) => {
            const value = draft[field.key as keyof Omit<T, "id">];
            if (field.type === "checkbox") {
              return (
                <label key={field.key} className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [field.key]: e.target.checked }))
                    }
                  />
                  {field.label}
                </label>
              );
            }

            return (
              <div
                key={field.key}
                className={field.type === "textarea" ? "form-field form-field-full" : "form-field"}
              >
                <label htmlFor={`field-${field.key}`}>{field.label}</label>
                {field.type === "textarea" ? (
                  <textarea
                    id={`field-${field.key}`}
                    className="textarea"
                    rows={3}
                    required={field.required}
                    placeholder={field.placeholder}
                    value={String(value ?? "")}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                  />
                ) : (
                  <input
                    id={`field-${field.key}`}
                    className="input"
                    type={field.type}
                    required={field.required}
                    placeholder={field.placeholder}
                    min={field.type === "number" ? 1 : undefined}
                    value={field.type === "number" ? Number(value ?? 0) : String(value ?? "")}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [field.key]:
                          field.type === "number" ? Number(e.target.value) : e.target.value,
                      }))
                    }
                  />
                )}
              </div>
            );
          })}

          {!hideStatus && (
            <label className={`active-pill ${draft.isActive ? "checked" : ""}`}>
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, isActive: e.target.checked }))
                }
              />
              <span>Active</span>
            </label>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-cancel btn-md"
              onClick={() => setModalOpen(false)}
            >
              ✕ Cancel
            </button>
            <button type="submit" className="btn btn-save btn-md" disabled={saving}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
