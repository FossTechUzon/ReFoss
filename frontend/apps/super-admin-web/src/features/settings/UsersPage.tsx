import { useMemo, useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  department: string;
  isActive: boolean;
}

const INITIAL_USERS: PlatformUser[] = [
  {
    id: "usr-1",
    name: "Super Admin",
    email: "admin@refoss.app",
    mobile: "+91 98765 43210",
    role: "Super Admin",
    department: "Platform Operations",
    isActive: true,
  },
  {
    id: "usr-2",
    name: "Ops Manager",
    email: "ops@refoss.app",
    mobile: "+91 98200 11223",
    role: "Operations Admin",
    department: "Client Onboarding",
    isActive: true,
  },
];

const EMPTY_USER: Omit<PlatformUser, "id"> & { password: string } = {
  name: "",
  email: "",
  mobile: "",
  role: "Operations Admin",
  department: "Platform Operations",
  password: "",
  isActive: true,
};

export function UsersPage() {
  const [users, setUsers] = useState<PlatformUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [draft, setDraft] = useState(EMPTY_USER);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
    );
  }, [users, search]);

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_USER);
    setModalOpen(true);
  }

  function openEdit(user: PlatformUser) {
    setEditing(user);
    setDraft({ ...user, password: "" });
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const { password: _password, ...payload } = draft;
    if (editing) {
      setUsers((prev) => prev.map((u) => (u.id === editing.id ? { ...payload, id: editing.id } : u)));
    } else {
      setUsers((prev) => [{ ...payload, id: `usr-${Date.now()}` }, ...prev]);
    }
    setModalOpen(false);
  }

  const columns: Column<PlatformUser>[] = [
    { key: "name", header: "Name", render: (r) => <strong>{r.name}</strong> },
    { key: "email", header: "Email", render: (r) => r.email },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile || "—" },
    { key: "role", header: "Role", render: (r) => r.role },
    { key: "department", header: "Department", render: (r) => r.department },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search name, email, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="btn btn-create" onClick={openCreate}>
          + Create
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        emptyMessage="No users found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          setUsers((prev) =>
            prev.map((u) => (u.id === row.id ? { ...u, isActive: !u.isActive } : u))
          )
        }
        onDelete={(row) => setUsers((prev) => prev.filter((u) => u.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit User" : "Add User"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field">
            <label htmlFor="usr-name">Full Name *</label>
            <input
              id="usr-name"
              className="input"
              required
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="usr-email">Email *</label>
            <input
              id="usr-email"
              type="email"
              className="input"
              required
              value={draft.email}
              onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="usr-mobile">Mobile Number</label>
            <input
              id="usr-mobile"
              className="input"
              value={draft.mobile}
              onChange={(e) => setDraft((p) => ({ ...p, mobile: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="usr-role">Role</label>
            <select
              id="usr-role"
              className="select"
              value={draft.role}
              onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Operations Admin">Operations Admin</option>
              <option value="Finance Admin">Finance Admin</option>
              <option value="Support Executive">Support Executive</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="usr-dept">Department</label>
            <input
              id="usr-dept"
              className="input"
              value={draft.department}
              onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="usr-pass">{editing ? "New Password (optional)" : "Password *"}</label>
            <div style={{ position: "relative" }}>
              <input
                id="usr-pass"
                type={showPassword ? "text" : "password"}
                className="input"
                required={!editing}
                value={draft.password}
                onChange={(e) => setDraft((p) => ({ ...p, password: e.target.value }))}
                style={{ paddingRight: "40px" }}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: "absolute",
                  right: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: 0,
                  background: "transparent",
                  color: "#64748b",
                  cursor: "pointer",
                  display: "inline-flex",
                  padding: "4px",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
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
