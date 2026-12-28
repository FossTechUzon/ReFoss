import { useMemo, useState, type FormEvent } from "react";
import { usePersistedList } from "../../hooks/usePersistedModule";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";

interface CompanyProfile {
  id: string;
  companyName: string;
  legalName: string;
  email: string;
  mobile: string;
  website: string;
  gstNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  timezone: string;
  currency: string;
  logoUrl: string;
  isActive: boolean;
}

const INITIAL_PROFILES: CompanyProfile[] = [
  {
    id: "cp-1",
    companyName: "ReFoss SaaS",
    legalName: "Fosstech Technologies Pvt. Ltd.",
    email: "support@refoss.app",
    mobile: "+91 98765 43210",
    website: "https://refoss.app",
    gstNumber: "27AAAAA0000A1Z5",
    address: "Tech Park, Phase 2",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    pincode: "400001",
    timezone: "Asia/Kolkata",
    currency: "INR",
    logoUrl: "",
    isActive: true,
  },
];

const EMPTY_PROFILE: Omit<CompanyProfile, "id"> = {
  companyName: "",
  legalName: "",
  email: "",
  mobile: "",
  website: "",
  gstNumber: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  timezone: "Asia/Kolkata",
  currency: "INR",
  logoUrl: "",
  isActive: true,
};

export function CompanyProfilePage() {
  const [profiles, setProfiles] = usePersistedList<CompanyProfile>("company-profiles", INITIAL_PROFILES);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CompanyProfile | null>(null);
  const [draft, setDraft] = useState<Omit<CompanyProfile, "id">>(EMPTY_PROFILE);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.companyName.toLowerCase().includes(q) ||
        p.legalName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.gstNumber.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
    );
  }, [profiles, search]);

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_PROFILE);
    setModalOpen(true);
  }

  function openEdit(item: CompanyProfile) {
    setEditing(item);
    const { id: _id, ...rest } = item;
    setDraft(rest);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (editing) {
      setProfiles((prev) => prev.map((p) => (p.id === editing.id ? { ...draft, id: editing.id } : p)));
    } else {
      setProfiles((prev) => [{ ...draft, id: `cp-${Date.now()}` }, ...prev]);
    }
    setModalOpen(false);
  }

  const columns: Column<CompanyProfile>[] = [
    {
      key: "companyName",
      header: "Company Name",
      render: (r) => (
        <div>
          <strong>{r.companyName}</strong>
          <div className="form-hint">{r.legalName || "—"}</div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (r) => (
        <div>
          <div>{r.email}</div>
          <div className="form-hint">{r.mobile || "—"}</div>
        </div>
      ),
    },
    { key: "gstNumber", header: "GST / Tax / VAT", render: (r) => r.gstNumber || "—" },
    {
      key: "location",
      header: "Location",
      render: (r) => [r.city, r.state, r.country].filter(Boolean).join(", ") || "—",
    },
    { key: "currency", header: "Currency", render: (r) => r.currency },
    { key: "timezone", header: "Time Zone", render: (r) => r.timezone },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search company, legal name, email, GST..."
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

      <DataTable
        columns={columns}
        rows={filtered}
        emptyMessage="No company profiles found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          setProfiles((prev) =>
            prev.map((p) => (p.id === row.id ? { ...p, isActive: !p.isActive } : p))
          )
        }
        onDelete={(row) => setProfiles((prev) => prev.filter((p) => p.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Company Profile" : "Add Company Profile"}
        size="lg"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-section" style={{ borderTop: "none", paddingTop: 0 }}>
            <div className="form-section-title">Company Details</div>
            <div className="form-field">
              <label htmlFor="cp-name">Company Name *</label>
              <input
                id="cp-name"
                className="input"
                required
                value={draft.companyName}
                onChange={(e) => setDraft((p) => ({ ...p, companyName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-legal">Legal Name</label>
              <input
                id="cp-legal"
                className="input"
                value={draft.legalName}
                onChange={(e) => setDraft((p) => ({ ...p, legalName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-gst">GST / Tax / VAT Number</label>
              <input
                id="cp-gst"
                className="input"
                value={draft.gstNumber}
                onChange={(e) => setDraft((p) => ({ ...p, gstNumber: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-logo">Logo URL</label>
              <input
                id="cp-logo"
                type="url"
                className="input"
                placeholder="https://..."
                value={draft.logoUrl}
                onChange={(e) => setDraft((p) => ({ ...p, logoUrl: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Contact Information</div>
            <div className="form-field">
              <label htmlFor="cp-email">Email *</label>
              <input
                id="cp-email"
                type="email"
                className="input"
                required
                value={draft.email}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-mobile">Mobile Number</label>
              <input
                id="cp-mobile"
                className="input"
                value={draft.mobile}
                onChange={(e) => setDraft((p) => ({ ...p, mobile: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-website">Website</label>
              <input
                id="cp-website"
                type="url"
                className="input"
                placeholder="https://..."
                value={draft.website}
                onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Location &amp; Defaults</div>
            <div className="form-field">
              <label htmlFor="cp-country">Country</label>
              <input
                id="cp-country"
                className="input"
                value={draft.country}
                onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-state">State</label>
              <input
                id="cp-state"
                className="input"
                value={draft.state}
                onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-city">City</label>
              <input
                id="cp-city"
                className="input"
                value={draft.city}
                onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-pincode">Pincode</label>
              <input
                id="cp-pincode"
                className="input"
                value={draft.pincode}
                onChange={(e) => setDraft((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "span 2" }}>
              <label htmlFor="cp-address">Address</label>
              <input
                id="cp-address"
                className="input"
                value={draft.address}
                onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-tz">Time Zone</label>
              <input
                id="cp-tz"
                className="input"
                value={draft.timezone}
                onChange={(e) => setDraft((p) => ({ ...p, timezone: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cp-curr">Currency</label>
              <select
                id="cp-curr"
                className="select"
                value={draft.currency}
                onChange={(e) => setDraft((p) => ({ ...p, currency: e.target.value }))}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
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
