import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { BillingCycle, SubscriptionPlan } from "../types";

export interface SubscriptionPlansPageProps {
  plans: SubscriptionPlan[];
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

export function SubscriptionPlansPage({ plans, onChange }: SubscriptionPlansPageProps) {
  const [search, setSearch] = useState("");
  const [cycleFilter, setCycleFilter] = useState<"all" | BillingCycle>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [draft, setDraft] = useState<Omit<SubscriptionPlan, "id">>(EMPTY_PLAN);
  const [autoForeign, setAutoForeign] = useState(true);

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
    setAutoForeign(true);
    setModalOpen(true);
  }

  function openEdit(plan: SubscriptionPlan) {
    setEditing(plan);
    const { id: _id, ...rest } = plan;
    setDraft(rest);
    setAutoForeign(plan.foreignPrice === plan.indiaPrice * 5);
    setModalOpen(true);
  }

  function handleIndiaPriceChange(value: number) {
    const price = Number.isFinite(value) ? value : 0;
    setDraft((prev) => ({
      ...prev,
      indiaPrice: price,
      foreignPrice: autoForeign ? price * 5 : prev.foreignPrice,
    }));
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
    {
      key: "indiaPrice",
      header: "India Price (INR)",
      render: (r) => `₹${r.indiaPrice.toLocaleString("en-IN")}`,
    },
    {
      key: "foreignPrice",
      header: "Foreign Price (5x)",
      render: (r) => r.foreignPrice.toLocaleString("en-US"),
    },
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
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Add Plan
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
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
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
              <label htmlFor="plan-india">India Price</label>
              <input
                id="plan-india"
                className="input"
                type="number"
                min={0}
                required
                value={draft.indiaPrice}
                onChange={(e) => handleIndiaPriceChange(Number(e.target.value))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="plan-foreign">Foreign Price</label>
              <input
                id="plan-foreign"
                className="input"
                type="number"
                min={0}
                required
                disabled={autoForeign}
                value={draft.foreignPrice}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, foreignPrice: Number(e.target.value) }))
                }
              />
              <span className="form-hint">Rule: Foreign price defaults to 5× India price.</span>
            </div>
          </div>

          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={autoForeign}
              onChange={(e) => {
                const checked = e.target.checked;
                setAutoForeign(checked);
                if (checked) {
                  setDraft((p) => ({ ...p, foreignPrice: p.indiaPrice * 5 }));
                }
              }}
            />
            Auto-calculate foreign price (5× India price)
          </label>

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
              {editing ? "Save Changes" : "Create Plan"}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
