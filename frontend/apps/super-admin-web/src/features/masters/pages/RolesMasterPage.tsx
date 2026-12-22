import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { Department, RoleMaster } from "../types";

export interface RolesMasterPageProps {
  roles: RoleMaster[];
  departments: Department[];
  onChange: (next: RoleMaster[]) => void;
}

export function RolesMasterPage({ roles, departments, onChange }: RolesMasterPageProps) {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoleMaster | null>(null);
  const [draft, setDraft] = useState<Omit<RoleMaster, "id">>({
    name: "",
    designation: "",
    departmentId: departments[0]?.id ?? "",
    description: "",
    isActive: true,
  });

  const deptById = new Map(departments.map((d) => [d.id, d.name]));

  const filtered = roles.filter((r) => {
    const matchesDept = deptFilter === "all" || r.departmentId === deptFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.designation.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setDraft({
      name: "",
      designation: "",
      departmentId: departments[0]?.id ?? "",
      description: "",
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(role: RoleMaster) {
    setEditing(role);
    const { id: _id, ...rest } = role;
    setDraft(rest);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload = { ...draft, name: draft.designation };
    if (editing) {
      onChange(roles.map((r) => (r.id === editing.id ? { ...payload, id: editing.id } : r)));
    } else {
      onChange([{ ...payload, id: `role-${Date.now()}` }, ...roles]);
    }
    setModalOpen(false);
  }

  const columns: Column<RoleMaster>[] = [
    { key: "designation", header: "Designation", render: (r) => <strong>{r.designation}</strong> },
    {
      key: "departmentId",
      header: "Department",
      render: (r) => deptById.get(r.departmentId) ?? "—",
    },
    { key: "description", header: "Description", render: (r) => r.description || "—" },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search designations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-create" onClick={openCreate}>
          + Create
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        emptyMessage="No designations found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          onChange(roles.map((r) => (r.id === row.id ? { ...r, isActive: !r.isActive } : r)))
        }
        onDelete={(row) => onChange(roles.filter((r) => r.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Designation" : "Add Designation"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field">
            <label htmlFor="role-designation">Designation</label>
            <input
              id="role-designation"
              className="input"
              required
              value={draft.designation}
              onChange={(e) => setDraft((p) => ({ ...p, designation: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="role-dept">Department</label>
            <select
              id="role-dept"
              className="select"
              required
              value={draft.departmentId}
              onChange={(e) => setDraft((p) => ({ ...p, departmentId: e.target.value }))}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="role-desc">Description</label>
            <textarea
              id="role-desc"
              className="textarea"
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <label className={`active-pill ${draft.isActive ? "checked" : ""}`}>
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
            />
            <span>Active</span>
          </label>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-cancel btn-md"
              onClick={() => setModalOpen(false)}
            >
              ✕ Cancel
            </button>
            <button type="submit" className="btn btn-save btn-md">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
