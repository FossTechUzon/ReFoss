import { useEffect, useState, type FormEvent } from "react";
import { usePersistedList } from "../../hooks/usePersistedModule";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";
import { INITIAL_MASTERS_STATE } from "../masters/data/initialMastersData";
import { INITIAL_CLIENTS } from "../clients/initialClientsData";
import { INITIAL_BRANCHES } from "./initialBranchesData";
import type { BranchRecord, BranchStatus } from "./types";

export interface BranchesPageProps {
  autoOpenCreate?: boolean;
  onAutoOpenHandled?: () => void;
  clientFilterLabel?: string | null;
  clientFilterMatch?: string | null;
  onBackToClients?: () => void;
  onClearClientFilter?: () => void;
}

export function BranchesPage({
  autoOpenCreate = false,
  onAutoOpenHandled,
  clientFilterLabel = null,
  clientFilterMatch = null,
  onBackToClients,
  onClearClientFilter,
}: BranchesPageProps) {
  const [branches, setBranches] = usePersistedList<BranchRecord>("branches", INITIAL_BRANCHES);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BranchStatus>("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BranchRecord | null>(null);

  const plans = INITIAL_MASTERS_STATE.plans;
  const planByName = new Map(plans.map((p) => [p.name, p]));
  const cities = INITIAL_MASTERS_STATE.cities;
  const resortTypes = INITIAL_MASTERS_STATE.resortTypes;
  const clients = INITIAL_CLIENTS;
  const clientByName = new Map(clients.map((c) => [c.companyName, c]));

  const getDefaultPricing = (clientName: string, planName: string): number | undefined => {
    const plan = planByName.get(planName);
    if (!plan) return undefined;
    const client = clientByName.get(clientName);
    const isIndia = client?.countryId === "c-in";
    return isIndia ? plan.indiaPrice : plan.foreignPrice;
  };

  const formatPricing = (clientName: string, planName: string, customPricing?: number): string => {
    const price = customPricing ?? getDefaultPricing(clientName, planName);
    if (price === undefined) return "—";
    return `₹${price.toLocaleString("en-IN")}`;
  };

  const createEmptyDraft = (): Omit<BranchRecord, "id"> => ({
    clientName: clients[0]?.companyName ?? "",
    branchName: "",
    resortName: "",
    resortType: resortTypes[0]?.name ?? "",
    branchManager: "",
    contactNumber: "",
    whatsappNumber: "",
    email: "",
    postalCode: "",
    city: cities[0]?.name ?? "",
    state: "",
    country: "",
    address: "",
    planName: plans[0]?.name ?? "",
    pricing: getDefaultPricing(clients[0]?.companyName ?? "", plans[0]?.name ?? ""),
    status: "Active",
    isActive: true,
  });

  const [draft, setDraft] = useState<Omit<BranchRecord, "id">>(createEmptyDraft);

  useEffect(() => {
    if (autoOpenCreate) {
      setEditing(null);
      setDraft(createEmptyDraft());
      setModalOpen(true);
      onAutoOpenHandled?.();
    }
  }, [autoOpenCreate]);

  const clientOptions = Array.from(new Set(branches.map((b) => b.clientName).filter(Boolean))).sort();
  const cityOptions = Array.from(new Set(branches.map((b) => b.city).filter(Boolean))).sort();
  const planOptions = Array.from(
    new Set([...plans.map((p) => p.name), ...branches.map((b) => b.planName)].filter(Boolean))
  ).sort();

  const filtered = branches.filter((b) => {
    if (clientFilterMatch) {
      const target = clientFilterMatch.toLowerCase();
      const label = (clientFilterLabel ?? "").toLowerCase();
      const resort = b.resortName.toLowerCase();
      const client = b.clientName.toLowerCase();
      if (
        !resort.includes(target) &&
        !target.includes(resort) &&
        !client.includes(target) &&
        !target.includes(client) &&
        (!label || (!resort.includes(label) && !label.includes(resort) && !client.includes(label) && !label.includes(client)))
      ) {
        return false;
      }
    }
    const matchesClient = clientFilter === "all" || b.clientName === clientFilter;
    const matchesCity = cityFilter === "all" || b.city === cityFilter;
    const matchesPlan = planFilter === "all" || b.planName === planFilter;
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.clientName.toLowerCase().includes(q) ||
      b.branchName.toLowerCase().includes(q) ||
      b.resortName.toLowerCase().includes(q) ||
      b.resortType.toLowerCase().includes(q) ||
      b.branchManager.toLowerCase().includes(q) ||
      b.whatsappNumber.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.postalCode.toLowerCase().includes(q);
    return matchesClient && matchesCity && matchesPlan && matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setDraft(createEmptyDraft());
    setModalOpen(true);
  }

  function openEdit(branch: BranchRecord) {
    setEditing(branch);
    const { id: _id, ...rest } = branch;
    setDraft({
      ...rest,
      pricing: rest.pricing ?? getDefaultPricing(rest.clientName, rest.planName),
    });
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload: Omit<BranchRecord, "id"> = {
      ...draft,
      status: draft.isActive ? "Active" : "Inactive",
    };

    if (editing) {
      setBranches((prev) =>
        prev.map((b) => (b.id === editing.id ? { ...payload, id: editing.id } : b))
      );
    } else {
      setBranches((prev) => [{ ...payload, id: `br-${Date.now()}` }, ...prev]);
    }
    setModalOpen(false);
  }

  const columns: Column<BranchRecord>[] = [
    { key: "resortName", header: "Branch Name", render: (r) => <strong>{r.resortName}</strong> },
    { key: "clientName", header: "Client Name", render: (r) => r.clientName },
    { key: "resortType", header: "Resort Type", render: (r) => r.resortType },
    { key: "branchManager", header: "Branch Manager", render: (r) => r.branchManager },
    {
      key: "contact",
      header: "Contact",
      render: (r) => (
        <div>
          <div>{r.contactNumber}</div>
          {r.whatsappNumber && <div className="form-hint">WA: {r.whatsappNumber}</div>}
          <div className="form-hint">{r.email}</div>
        </div>
      ),
    },
    {
      key: "location",
      header: "City",
      render: (r) => r.city,
    },
    { key: "planName", header: "Plan", render: (r) => r.planName },
    {
      key: "pricing",
      header: "Pricing",
      render: (r) => {
        const formatted = formatPricing(r.clientName, r.planName, r.pricing);
        return formatted === "—" ? "—" : <strong>{formatted}</strong>;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge active={r.isActive} />,
    },
  ];

  return (
    <section className="card">
      {clientFilterLabel && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "12px",
            padding: "10px 12px",
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: "8px",
          }}
        >
          <span style={{ fontSize: "0.88rem", color: "#1e3a8a" }}>
            Showing branches for <strong>{clientFilterLabel}</strong>
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            {onBackToClients && (
              <button type="button" className="btn btn-cancel btn-sm" onClick={onBackToClients}>
                ← Back to Clients
              </button>
            )}
            {onClearClientFilter && (
              <button type="button" className="btn btn-view btn-sm" onClick={onClearClientFilter}>
                Show All Branches
              </button>
            )}
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search branch, resort, manager, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            aria-label="Filter by client"
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
          >
            <option value="all">All Clients</option>
            {clientOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="select"
            aria-label="Filter by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
          >
            <option value="all">All Cities</option>
            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <select
            className="select"
            aria-label="Filter by plan"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
          >
            <option value="all">All Plans</option>
            {planOptions.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </select>
          <select
            className="select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | BranchStatus)}
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button
            type="button"
            className="btn btn-cancel btn-sm"
            onClick={() => {
              setSearch("");
              setClientFilter("all");
              setCityFilter("all");
              setPlanFilter("all");
              setStatusFilter("all");
            }}
          >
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
        emptyMessage="No branches found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          setBranches((prev) =>
            prev.map((b) => {
              if (b.id !== row.id) return b;
              const nextActive = !b.isActive;
              return { ...b, isActive: nextActive, status: nextActive ? "Active" : "Inactive" };
            })
          )
        }
        onDelete={(row) => setBranches((prev) => prev.filter((b) => b.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Branch" : "Create Branch"}
        size="lg"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div
            className="form-section"
            style={{ gridTemplateColumns: "auto 1.5fr 1fr 1fr" }}
          >
            <div className="form-section-title">Branch Details</div>
            <div className="form-field" style={{ alignItems: "flex-start" }}>
              <label>Status</label>
              <label
                className={`active-pill ${draft.isActive ? "checked" : ""}`}
                style={{ marginLeft: 0, alignSelf: "flex-start" }}
              >
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => {
                    const active = e.target.checked;
                    setDraft((p) => ({
                      ...p,
                      isActive: active,
                      status: active ? "Active" : "Inactive",
                    }));
                  }}
                />
                <span>Active</span>
              </label>
            </div>
            <div className="form-field">
              <label htmlFor="br-client">Client Name</label>
              <select
                id="br-client"
                className="select"
                style={{ minWidth: "240px" }}
                required
                value={draft.clientName}
                onChange={(e) => setDraft((p) => ({ ...p, clientName: e.target.value }))}
              >
                {clients.map((cl) => (
                  <option key={cl.id} value={cl.companyName}>
                    {cl.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="br-resort">Branch Name</label>
              <input
                id="br-resort"
                className="input"
                required
                value={draft.resortName}
                onChange={(e) => setDraft((p) => ({ ...p, resortName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-resort-type">Resort Type</label>
              <select
                id="br-resort-type"
                className="select"
                required
                value={draft.resortType}
                onChange={(e) => setDraft((p) => ({ ...p, resortType: e.target.value }))}
              >
                {resortTypes.map((rt) => (
                  <option key={rt.id} value={rt.name}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>
            <div
              style={{
                gridColumn: "1 / -1",
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: "inherit",
              }}
            >
              <div className="form-field">
                <label htmlFor="br-plan">Plan</label>
                <select
                  id="br-plan"
                  className="select"
                  value={draft.planName}
                  onChange={(e) => {
                    const nextPlan = e.target.value;
                    setDraft((p) => ({
                      ...p,
                      planName: nextPlan,
                      pricing: getDefaultPricing(p.clientName, nextPlan),
                    }));
                  }}
                >
                  {plans.map((pl) => (
                    <option key={pl.id} value={pl.name}>
                      {pl.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="br-pricing">Pricing (₹)</label>
                <input
                  id="br-pricing"
                  type="number"
                  min={0}
                  className="input"
                  value={draft.pricing ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((p) => ({
                      ...p,
                      pricing: val === "" ? undefined : Number(val),
                    }));
                  }}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Contact Information</div>
            <div className="form-field">
              <label htmlFor="br-manager">Branch Manager</label>
              <input
                id="br-manager"
                className="input"
                required
                value={draft.branchManager}
                onChange={(e) => setDraft((p) => ({ ...p, branchManager: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-phone">Contact Number</label>
              <input
                id="br-phone"
                className="input"
                required
                value={draft.contactNumber}
                onChange={(e) => setDraft((p) => ({ ...p, contactNumber: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-whatsapp">WhatsApp Number</label>
              <input
                id="br-whatsapp"
                className="input"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft((p) => ({ ...p, whatsappNumber: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-email">Email</label>
              <input
                id="br-email"
                type="email"
                className="input"
                required
                value={draft.email}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Location</div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="br-address">Address</label>
              <textarea
                id="br-address"
                className="textarea"
                rows={2}
                required
                value={draft.address}
                onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-postal">Pincode</label>
              <input
                id="br-postal"
                className="input"
                required
                value={draft.postalCode}
                onChange={(e) => setDraft((p) => ({ ...p, postalCode: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-city">City</label>
              <input
                id="br-city"
                className="input"
                required
                value={draft.city}
                onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-state">State</label>
              <input
                id="br-state"
                className="input"
                value={draft.state ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="br-country">Country</label>
              <input
                id="br-country"
                className="input"
                value={draft.country ?? ""}
                onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value }))}
              />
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
            <button type="submit" className="btn btn-save btn-md">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
