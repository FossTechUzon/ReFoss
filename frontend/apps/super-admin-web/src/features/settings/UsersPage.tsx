import { useEffect, useMemo, useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";

const USERS_API_URL = "/api/v1/users";

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  isActive: boolean;
}

const ROLE_OPTIONS = [
  { value: "SuperAdmin", label: "Super Admin" },
  { value: "ResortAdmin", label: "Resort Admin" },
  { value: "BranchManager", label: "Branch Manager" },
  { value: "Customer", label: "Customer" },
];

const EMPTY_USER = {
  name: "",
  email: "",
  password: "",
  role: "SuperAdmin",
  isActive: true,
};

export function UsersPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState(EMPTY_USER);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(USERS_API_URL);
        if (!res.ok) {
          throw new Error(`Failed to load users (${res.status})`);
        }
        const data: PlatformUser[] = await res.json();
        if (active) setUsers(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load users from server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_USER);
    setError(null);
    setModalOpen(true);
  }

  function openEdit(user: PlatformUser) {
    setEditing(user);
    setDraft({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role || "SuperAdmin",
      isActive: user.isActive,
    });
    setError(null);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      if (editing) {
        const res = await fetch(`${USERS_API_URL}/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: draft.name.trim(),
            email: draft.email.trim(),
            password: draft.password.trim() || null,
            role: draft.role,
            isActive: draft.isActive,
          }),
        });
        if (!res.ok) {
          throw new Error(`Failed to update user (${res.status})`);
        }
        const updated: PlatformUser = await res.json();
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      } else {
        const res = await fetch(USERS_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: draft.name.trim(),
            email: draft.email.trim(),
            password: draft.password,
            role: draft.role,
            isActive: draft.isActive,
          }),
        });
        if (!res.ok) {
          throw new Error(`Failed to create user (${res.status})`);
        }
        const created: PlatformUser = await res.json();
        setUsers((prev) => [created, ...prev]);
      }

      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save user.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(row: PlatformUser) {
    try {
      setError(null);
      const res = await fetch(`${USERS_API_URL}/${row.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: row.name,
          email: row.email,
          password: null,
          role: row.role || "SuperAdmin",
          isActive: !row.isActive,
        }),
      });
      if (!res.ok) {
        throw new Error(`Failed to update status (${res.status})`);
      }
      const updated: PlatformUser = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user status.");
    }
  }

  async function handleDelete(row: PlatformUser) {
    try {
      setError(null);
      const res = await fetch(`${USERS_API_URL}/${row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(`Failed to delete user (${res.status})`);
      }
      setUsers((prev) => prev.filter((u) => u.id !== row.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    }
  }

  const columns: Column<PlatformUser>[] = [
    { key: "name", header: "Name", render: (r) => <strong>{r.name}</strong> },
    { key: "email", header: "Email", render: (r) => r.email },
    {
      key: "role",
      header: "Role",
      render: (r) => ROLE_OPTIONS.find((o) => o.value === r.role)?.label ?? r.role ?? "Super Admin",
    },
    {
      key: "password",
      header: "Password",
      render: (r) => {
        const isRevealed = Boolean(revealedPasswords[r.id]);
        const pwd = r.password || "••••••••";
        return (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              gap: "8px",
            }}
          >
            <span
              title={isRevealed ? pwd : undefined}
              style={{
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {isRevealed ? pwd : "••••••••"}
            </span>
            <button
              type="button"
              aria-label={isRevealed ? "Hide password" : "Show password"}
              onClick={() =>
                setRevealedPasswords((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
              }
              style={{
                border: 0,
                background: "transparent",
                cursor: "pointer",
                color: "#64748b",
                display: "inline-flex",
                padding: "2px",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </span>
        );
      },
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-cancel btn-sm" onClick={() => setSearch("")}>
            ↺ Reset
          </button>
        </div>
        <button type="button" className="btn btn-create" onClick={openCreate}>
          + Create
        </button>
      </div>

      {error && (
        <div
          style={{
            marginBottom: "12px",
            padding: "8px 12px",
            borderRadius: "6px",
            background: "#fef2f2",
            color: "#b91c1c",
            fontSize: "13px",
          }}
        >
          {error}
        </div>
      )}

      <div className="users-equal-table">
        <style>{`
          .users-equal-table table { table-layout: fixed; width: 100%; }
          .users-equal-table th:first-child, .users-equal-table td:first-child { width: 72px; }
        `}</style>
        <DataTable
          columns={columns}
          rows={filtered}
          emptyMessage={loading ? "Loading users..." : "No users found."}
          onEdit={openEdit}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
        />
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Edit User" : "Add User"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div
            style={{
              gridColumn: "1 / -1",
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "16px",
              alignItems: "start",
            }}
          >
            <div className="form-field" style={{ alignItems: "flex-start" }}>
              <label>Status</label>
              <label
                className={`active-pill ${draft.isActive ? "checked" : ""}`}
                style={{ marginLeft: 0, alignSelf: "flex-start" }}
              >
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
                />
                <span>Active</span>
              </label>
            </div>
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
          </div>
          <div className="form-field">
            <label htmlFor="usr-email">Username (Email) *</label>
            <input
              id="usr-email"
              type="email"
              autoComplete="off"
              className="input"
              required
              value={draft.email}
              onChange={(e) => {
                const email = e.target.value;
                const localPart = email.split("@")[0];
                setDraft((p) => ({
                  ...p,
                  email,
                  password: !editing && localPart ? `${localPart}@12345` : p.password,
                }));
              }}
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
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="usr-pass">{editing ? "New Password (optional)" : "Password *"}</label>
            <div style={{ position: "relative" }}>
              <input
                id="usr-pass"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
                  cursor: "pointer",
                  color: "#64748b",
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
