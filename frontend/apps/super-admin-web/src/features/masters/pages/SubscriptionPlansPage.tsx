import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { BillingCycle, SubscriptionPlan, Tenure } from "../types";

export interface SubscriptionPlansPageProps {
  plans: SubscriptionPlan[];
  billingCycles?: Tenure[];
  onChange: (next: SubscriptionPlan[]) => void;
}

const EMPTY_PLAN: Omit<SubscriptionPlan, "id"> = {
  name: "",
  description: "",
  billingCycle: "Monthly",
  indiaPrice: 0,
  foreignPrice: 0,
  maxBranches: 1,
  maxUsers: 10,
  isActive: true,
};

export function SubscriptionPlansPage({ plans, billingCycles = [], onChange }: SubscriptionPlansPageProps) {
  const cycleOptions = billingCycles.length > 0
    ? billingCycles.filter((t) => t.isActive).map((t) => t.name)
    : ["Monthly", "Quarterly", "Yearly"];
  const [search, setSearch] = useState("");
  const [cycleFilter, setCycleFilter] = useState<"all" | BillingCycle>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [draft, setDraft] = useState<Omit<SubscriptionPlan, "id">>(EMPTY_PLAN);

  const filtered = plans.filter((p) => {
    const matchesCycle = cycleFilter === "all" || p.billingCycle === cycleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchesCycle && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_PLAN);
    setModalOpen(true);
  }

  function openEdit(plan: SubscriptionPlan) {
    setEditing(plan);
    const { id: _id, ...rest } = plan;
    setDraft(rest);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (editing) {
      onChange(plans.map((p) => (p.id === editing.id ? { ...draft, id: editing.id } : p)));
    } else {
      onChange([{ ...draft, id: `plan-${Date.now()}` }, ...plans]);
    }
    setModalOpen(false);
  }

  const columns: Column<SubscriptionPlan>[] = [
    { key: "name", header: "Plan Name", render: (r) => <strong>{r.name}</strong> },
    { key: "billingCycle", header: "Billing Cycle", render: (r) => r.billingCycle },
    { key: "indiaPrice", header: "Price (₹)", render: (r) => <strong>₹{r.indiaPrice.toLocaleString("en-IN")}</strong> },
    { key: "foreignPrice", header: "Foreign Price (5×)", render: (r) => `₹${r.foreignPrice.toLocaleString("en-IN")}` },
    { key: "description", header: "Description", render: (r) => r.description || "—" },
    { key: "maxBranches", header: "Max Branches", render: (r) => r.maxBranches },
    { key: "maxUsers", header: "Max Users", render: (r) => r.maxUsers },
    { key: "status", header: "Status", render: (r) => <StatusBadge active={r.isActive} /> },
  ];

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search plans..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            aria-label="Filter by billing cycle"
            value={cycleFilter}
            onChange={(e) => setCycleFilter(e.target.value as "all" | BillingCycle)}
          >
            <option value="all">All Billing Cycles</option>
            {cycleOptions.map((cycle) => (
              <option key={cycle} value={cycle}>
                {cycle}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-cancel btn-sm"
            onClick={() => {
              setSearch("");
              setCycleFilter("all");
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
        emptyMessage="No subscription plans found."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          onChange(plans.map((p) => (p.id === row.id ? { ...p, isActive: !p.isActive } : p)))
        }
        onDelete={(row) => onChange(plans.filter((p) => p.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Subscription Plan" : "Add Subscription Plan"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="plan-name">Plan Name</label>
              <input
                id="plan-name"
                className="input"
                required
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="plan-cycle">Billing Cycle</label>
              <select
                id="plan-cycle"
                className="select"
                value={draft.billingCycle}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, billingCycle: e.target.value as BillingCycle }))
                }
              >
                {cycleOptions.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {cycle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="plan-desc">Description</label>
            <textarea
              id="plan-desc"
              className="textarea"
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="plan-price">Plan Price (₹)</label>
              <input
                id="plan-price"
                className="input"
                type="number"
                min={0}
                step="0.01"
                required
                placeholder="0"
                value={draft.indiaPrice === 0 ? "" : draft.indiaPrice}
                onChange={(e) => {
                  const indiaPrice = Math.max(0, Number(e.target.value) || 0);
                  setDraft((p) => ({
                    ...p,
                    indiaPrice,
                    foreignPrice: Number((indiaPrice * 5).toFixed(2)),
                  }));
                }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="plan-foreign-price">Foreign Price (5× auto)</label>
              <input
                id="plan-foreign-price"
                className="input"
                type="number"
                min={0}
                step="0.01"
                readOnly
                placeholder="0"
                value={draft.foreignPrice === 0 ? "" : draft.foreignPrice}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="plan-branches">Maximum Branches</label>
              <input
                id="plan-branches"
                className="input"
                type="number"
                min={1}
                required
                value={draft.maxBranches}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, maxBranches: Number(e.target.value) }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="plan-users">Maximum Users</label>
              <input
                id="plan-users"
                className="input"
                type="number"
                min={1}
                required
                value={draft.maxUsers}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, maxUsers: Number(e.target.value) }))
                }
              />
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
