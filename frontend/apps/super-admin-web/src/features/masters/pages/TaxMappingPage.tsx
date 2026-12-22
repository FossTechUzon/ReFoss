import { useState, type FormEvent } from "react";
import { DataTable, type Column } from "../../../components/DataTable";
import { Modal } from "../../../components/Modal";
import { StatusBadge } from "../../../components/StatusBadge";
import type { Country, CountryTaxMapping } from "../types";

export interface TaxMappingPageProps {
  taxMappings: CountryTaxMapping[];
  countries: Country[];
  onChange: (next: CountryTaxMapping[]) => void;
}

export function TaxMappingPage({ taxMappings, countries, onChange }: TaxMappingPageProps) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CountryTaxMapping | null>(null);
  const [draft, setDraft] = useState<Omit<CountryTaxMapping, "id">>({
    countryId: countries[0]?.id ?? "",
    taxName: "",
    taxRatePercent: 0,
    isActive: true,
  });

  const countryById = new Map(countries.map((c) => [c.id, c]));

  const filtered = taxMappings.filter((t) => {
    const countryName = countryById.get(t.countryId)?.name ?? "";
    const q = search.trim().toLowerCase();
    return (
      !q ||
      countryName.toLowerCase().includes(q) ||
      t.taxName.toLowerCase().includes(q)
    );
  });

  function openCreate() {
    setEditing(null);
    setDraft({
      countryId: countries[0]?.id ?? "",
      taxName: "",
      taxRatePercent: 0,
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(item: CountryTaxMapping) {
    setEditing(item);
    const { id: _id, ...rest } = item;
    setDraft(rest);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (editing) {
      onChange(
        taxMappings.map((t) => (t.id === editing.id ? { ...draft, id: editing.id } : t))
      );
    } else {
      onChange([{ ...draft, id: `tax-${Date.now()}` }, ...taxMappings]);
    }
    setModalOpen(false);
  }

  const columns: Column<CountryTaxMapping>[] = [
    {
      key: "country",
      header: "Country",
      render: (r) => <strong>{countryById.get(r.countryId)?.name ?? "—"}</strong>,
    },
    { key: "taxName", header: "Tax Name", render: (r) => r.taxName },
    {
      key: "taxRatePercent",
      header: "Rate (%)",
      render: (r) => `${r.taxRatePercent}%`,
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
            placeholder="Search country or tax name..."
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
        emptyMessage="No tax mappings configured."
        onEdit={openEdit}
        onToggleStatus={(row) =>
          onChange(
            taxMappings.map((t) => (t.id === row.id ? { ...t, isActive: !t.isActive } : t))
          )
        }
        onDelete={(row) => onChange(taxMappings.filter((t) => t.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Country Tax Mapping" : "Add Country Tax Mapping"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-field">
            <label htmlFor="tax-country">Country</label>
            <select
              id="tax-country"
              className="select"
              required
              value={draft.countryId}
              onChange={(e) => setDraft((p) => ({ ...p, countryId: e.target.value }))}
            >
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.isoCode})
                </option>
              ))}
            </select>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="tax-name">Tax Name (e.g. GST, VAT)</label>
              <input
                id="tax-name"
                className="input"
                required
                value={draft.taxName}
                onChange={(e) => setDraft((p) => ({ ...p, taxName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="tax-rate">Tax Rate (%)</label>
              <input
                id="tax-rate"
                className="input"
                type="number"
                step="0.01"
                min={0}
                max={100}
                required
                value={draft.taxRatePercent}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, taxRatePercent: Number(e.target.value) }))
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
