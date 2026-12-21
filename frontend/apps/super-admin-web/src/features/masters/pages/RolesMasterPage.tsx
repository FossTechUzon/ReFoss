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
    if (editing) {
      onChange(roles.map((r) => (r.id === editing.id ? { ...draft, id: editing.id } : r)));
    } else {
      onChange([{ ...draft, id: `role-${Date.now()}` }, ...roles]);
    }
    setModalOpen(false);
  }

  const columns: Column<RoleMaster>[] = [
    { key: "name", header: "Role Name", render: (r) => <strong>{r.name}</strong> },
    { key: "designation", header: "Designation", render: (r) => r.designation },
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
            placeholder="Search roles or designations..."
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
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Add Role
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        emptyMessage="No roles found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          onChange(roles.map((r) => (r.id === row.id ? { ...r, isActive: !r.isActive } : r)))
        }
        onDelete={(row) => onChange(roles.filter((r) => r.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Role & Designation" : "Add Role & Designation"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="role-name">Role Name</label>
              <input
                id="role-name"
                className="input"
                required
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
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

          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
            />
            Active
          </label>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? "Save Changes" : "Create Role"}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
