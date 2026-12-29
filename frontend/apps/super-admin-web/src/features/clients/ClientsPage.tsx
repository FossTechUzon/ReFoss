import { useState, type FormEvent } from "react";
import { usePersistedList } from "../../hooks/usePersistedModule";
import { DataTable, type Column } from "../../components/DataTable";
import { Modal } from "../../components/Modal";
import { StatusBadge } from "../../components/StatusBadge";
import { INITIAL_MASTERS_STATE } from "../masters/data/initialMastersData";
import {
  AssignPermissionsPage,
  createDefaultClientPermissions,
  type ClientPermissionsMap,
} from "./AssignPermissionsPage";
import { INITIAL_CLIENTS } from "./initialClientsData";
import type { ClientAccountStatus, ClientRecord } from "./types";

function addMonthsToDate(dateStr: string, months: number): string {
  if (!dateStr) return "";
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

function parseList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export interface ClientsPageProps {
  onAddBranch?: (client: ClientRecord) => void;
  onViewBranches?: (client: ClientRecord) => void;
}

export function ClientsPage({ onAddBranch, onViewBranches }: ClientsPageProps = {}) {
  const [clients, setClients] = usePersistedList<ClientRecord>("clients", INITIAL_CLIENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ClientAccountStatus>("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientRecord | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [permissionClient, setPermissionClient] = useState<ClientRecord | null>(null);
  const [permissionsByClientId, setPermissionsByClientId] = useState<
    Record<string, ClientPermissionsMap>
  >({});

  const countries = INITIAL_MASTERS_STATE.countries;
  const states = INITIAL_MASTERS_STATE.states;
  const cities = INITIAL_MASTERS_STATE.cities;
  const plans = INITIAL_MASTERS_STATE.plans;
  const tenures = INITIAL_MASTERS_STATE.tenures;

  const countryById = new Map(countries.map((c) => [c.id, c]));
  const stateById = new Map(states.map((s) => [s.id, s]));
  const cityById = new Map(cities.map((c) => [c.id, c]));
  const planById = new Map(plans.map((p) => [p.id, p]));

  const defaultCountry = countries[0];
  const defaultState = states.find((s) => s.countryId === defaultCountry?.id) ?? states[0];
  const defaultCity = cities.find((c) => c.stateId === defaultState?.id) ?? cities[0];
  const today = new Date().toISOString().slice(0, 10);

  const createEmptyDraft = (): Omit<ClientRecord, "id"> => ({
    companyName: "",
    brandName: "",
    taxNumber: "",
    contactPersons: [],
    emails: [],
    mobileNumbers: [],
    countryId: defaultCountry?.id ?? "",
    stateId: defaultState?.id ?? "",
    cityId: defaultCity?.id ?? "",
    planId: plans[0]?.id ?? "",
    billingCycle: "Monthly",
    tenureMonths: 1,
    startDate: today,
    endDate: addMonthsToDate(today, 1),
    status: "Active",
    timezone: defaultCountry?.timezone ?? "Asia/Kolkata",
    currency: defaultCountry?.currencyCode ?? "INR",
    transactionId: "",
    invoiceNumber: "",
    paymentDate: today,
    website: "",
    logoUrl: "",
    username: "",
    password: "",
    isActive: true,
  });

  const [draft, setDraft] = useState<Omit<ClientRecord, "id">>(createEmptyDraft);
  const [contactsInput, setContactsInput] = useState("");
  const [emailsInput, setEmailsInput] = useState("");
  const [mobilesInput, setMobilesInput] = useState("");

  const availableStates = states.filter((s) => s.countryId === draft.countryId);
  const availableCities = cities.filter((c) => c.stateId === draft.stateId);

  const clientOptions = Array.from(new Set(clients.map((c) => c.companyName).filter(Boolean))).sort();
  const cityOptions = Array.from(
    new Set(clients.map((c) => cityById.get(c.cityId)?.name).filter((n): n is string => Boolean(n)))
  ).sort();
  const planOptions = Array.from(
    new Set(plans.map((p) => p.name).filter(Boolean))
  ).sort();

  const filtered = clients.filter((c) => {
    const matchesClient = clientFilter === "all" || c.companyName === clientFilter;
    const cityName = cityById.get(c.cityId)?.name ?? "";
    const matchesCity = cityFilter === "all" || cityName === cityFilter;
    const planName = planById.get(c.planId)?.name ?? "";
    const matchesPlan = planFilter === "all" || planName === planFilter;
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.companyName.toLowerCase().includes(q) ||
      c.brandName.toLowerCase().includes(q) ||
      c.taxNumber.toLowerCase().includes(q) ||
      c.emails.some((e) => e.toLowerCase().includes(q)) ||
      c.contactPersons.some((p) => p.toLowerCase().includes(q));
    return matchesClient && matchesCity && matchesPlan && matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setDraft(createEmptyDraft());
    setContactsInput("");
    setEmailsInput("");
    setMobilesInput("");
    setModalOpen(true);
  }

  function openEdit(client: ClientRecord) {
    setEditing(client);
    const { id: _id, ...rest } = client;
    setDraft(rest);
    setContactsInput(client.contactPersons.join(", "));
    setEmailsInput(client.emails.join(", "));
    setMobilesInput(client.mobileNumbers.join(", "));
    setModalOpen(true);
  }

  function handleCountryChange(countryId: string) {
    const country = countryById.get(countryId);
    const nextState = states.find((s) => s.countryId === countryId);
    const nextCity = nextState ? cities.find((c) => c.stateId === nextState.id) : undefined;
    setDraft((prev) => ({
      ...prev,
      countryId,
      stateId: nextState?.id ?? "",
      cityId: nextCity?.id ?? "",
      timezone: country?.timezone ?? prev.timezone,
      currency: country?.currencyCode ?? prev.currency,
    }));
  }

  function handleStateChange(stateId: string) {
    const nextCity = cities.find((c) => c.stateId === stateId);
    setDraft((prev) => ({
      ...prev,
      stateId,
      cityId: nextCity?.id ?? "",
    }));
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload: Omit<ClientRecord, "id"> = {
      ...draft,
      contactPersons: parseList(contactsInput),
      emails: parseList(emailsInput),
      mobileNumbers: parseList(mobilesInput),
      isActive: draft.status === "Active",
    };

    if (editing) {
      setClients((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...payload, id: editing.id } : c))
      );
    } else {
      setClients((prev) => [{ ...payload, id: `cl-${Date.now()}` }, ...prev]);
    }
    setModalOpen(false);
  }

  const columns: Column<ClientRecord>[] = [
    {
      key: "companyName",
      header: "Company Name",
      render: (r) => (
        <div>
          <button
            type="button"
            onClick={() => onViewBranches?.(r)}
            style={{
              border: 0,
              background: "transparent",
              padding: 0,
              color: "#1d4ed8",
              fontWeight: 700,
              fontSize: "inherit",
              fontFamily: "inherit",
              cursor: "pointer",
              textAlign: "left",
              //textDecoration: "underline",
              //textUnderlineOffset: "2px",
            }}
          >
            {r.companyName}
          </button>
          <div className="form-hint">{r.brandName}</div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (r) => (
        <div>
          <div>{r.contactPersons.join(", ") || "—"}</div>
          {r.mobileNumbers[0] && (
            <div className="form-hint" style={{ whiteSpace: "nowrap" }}>
              {r.mobileNumbers[0]}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (r) => {
        const city = cityById.get(r.cityId)?.name;
        const state = stateById.get(r.stateId)?.name;
        const country = countryById.get(r.countryId)?.isoCode;
        const parts = [city, state, country].filter(Boolean);
        if (parts.length === 0) return "—";
        return (
          <div>
            <div>{parts[0]}</div>
            {parts.slice(1).map((part) => (
              <div key={part} className="form-hint">
                {part}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      key: "plan",
      header: "Plan & Cycle",
      render: (r) => (
        <div>
          <strong>{planById.get(r.planId)?.name ?? "—"}</strong>
          <div className="form-hint">{r.billingCycle}</div>
        </div>
      ),
    },
    {
      key: "pricing",
      header: "Pricing",
      render: (r) => {
        const plan = planById.get(r.planId);
        if (!plan) return "—";
        const isIndia = r.countryId === "c-in";
        const price = isIndia ? plan.indiaPrice : plan.foreignPrice;
        return <strong>₹{price.toLocaleString("en-IN")}</strong>;
      },
    },
    {
      key: "validity",
      header: "Validity",
      render: (r) => (
        <div style={{ textAlign: "center" }}>
          <div>{r.startDate}</div>
          <div className="form-hint">to</div>
          <div className="form-hint">{r.endDate}</div>
        </div>
      ),
    },
    { key: "taxNumber", header: "Tax / GST / VAT", render: (r) => r.taxNumber || "—" },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          active={r.status === "Active"}
          activeLabel="Active"
          inactiveLabel={r.status}
        />
      ),
    },
  ];

  if (permissionClient) {
    return (
      <AssignPermissionsPage
        client={permissionClient}
        initialPermissions={
          permissionsByClientId[permissionClient.id] ?? createDefaultClientPermissions()
        }
        onBack={() => setPermissionClient(null)}
        onSave={(clientId, perms) => {
          setPermissionsByClientId((prev) => ({ ...prev, [clientId]: perms }));
          setPermissionClient(null);
        }}
      />
    );
  }

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            type="search"
            className="input"
            placeholder="Search company, brand, contact, GST..."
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
            onChange={(e) => setStatusFilter(e.target.value as "all" | ClientAccountStatus)}
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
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
        emptyMessage="No clients found."
        onAddBranch={onAddBranch}
        onAssignPermissions={(row) => setPermissionClient(row)}
        onEdit={openEdit}
        onToggleStatus={(row) =>
          setClients((prev) =>
            prev.map((c) => {
              if (c.id !== row.id) return c;
              const nextActive = !c.isActive;
              return { ...c, isActive: nextActive, status: nextActive ? "Active" : "Suspended" };
            })
          )
        }
        onDelete={(row) => setClients((prev) => prev.filter((c) => c.id !== row.id))}
      />

      <Modal
        open={modalOpen}
        title={editing ? "Edit Client" : "Create Client"}
        size="lg"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="form-grid">
          <div className="form-section" style={{ borderTop: "none", paddingTop: 0 }}>
            <div className="form-section-title">Company &amp; Status</div>
            <div className="form-field">
              <label htmlFor="cl-company">Company Name</label>
              <input
                id="cl-company"
                className="input"
                required
                value={draft.companyName}
                onChange={(e) => setDraft((p) => ({ ...p, companyName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-brand">Brand / Resort Name</label>
              <input
                id="cl-brand"
                className="input"
                required
                value={draft.brandName}
                onChange={(e) => setDraft((p) => ({ ...p, brandName: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-tax">Tax / GST / VAT Number</label>
              <input
                id="cl-tax"
                className="input"
                value={draft.taxNumber}
                onChange={(e) => setDraft((p) => ({ ...p, taxNumber: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-status">Account Status</label>
              <select
                id="cl-status"
                className="select"
                value={draft.status}
                onChange={(e) => {
                  const status = e.target.value as ClientAccountStatus;
                  setDraft((p) => ({ ...p, status, isActive: status === "Active" }));
                }}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Contact Information</div>
            <div className="form-field">
              <label htmlFor="cl-contacts">Contact Person(s) (comma-separated)</label>
              <input
                id="cl-contacts"
                className="input"
                required
                placeholder="e.g. Rajesh Sharma,"
                value={contactsInput}
                onChange={(e) => setContactsInput(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-emails">Email(s) (comma-separated)</label>
              <input
                id="cl-emails"
                className="input"
                required
                placeholder="e.g. owner@resort.com"
                value={emailsInput}
                onChange={(e) => setEmailsInput(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-mobiles">Mobile Number(s) (comma-separated)</label>
              <input
                id="cl-mobiles"
                className="input"
                required
                placeholder="e.g. +91 98201 11223"
                value={mobilesInput}
                onChange={(e) => setMobilesInput(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-website">Website</label>
              <input
                id="cl-website"
                type="url"
                className="input"
                placeholder="https://..."
                value={draft.website}
                onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Location</div>
            <div className="form-field">
              <label htmlFor="cl-country">Country</label>
              <select
                id="cl-country"
                className="select"
                value={draft.countryId}
                onChange={(e) => handleCountryChange(e.target.value)}
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="cl-state">State</label>
              <select
                id="cl-state"
                className="select"
                value={draft.stateId}
                onChange={(e) => handleStateChange(e.target.value)}
              >
                {availableStates.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="cl-city">City</label>
              <select
                id="cl-city"
                className="select"
                value={draft.cityId}
                onChange={(e) => setDraft((p) => ({ ...p, cityId: e.target.value }))}
              >
                {availableCities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="cl-tz">Time Zone</label>
              <input
                id="cl-tz"
                className="input"
                value={draft.timezone}
                onChange={(e) => setDraft((p) => ({ ...p, timezone: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Subscription &amp; Payment</div>
            <div className="form-field">
              <label htmlFor="cl-plan">Plan</label>
              <select
                id="cl-plan"
                className="select"
                value={draft.planId}
                onChange={(e) => setDraft((p) => ({ ...p, planId: e.target.value }))}
              >
                {plans.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name} ({pl.billingCycle})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="cl-tenure">Billing Cycle</label>
              <select
                id="cl-tenure"
                className="select"
                value={draft.tenureMonths}
                onChange={(e) => {
                  const months = Number(e.target.value);
                  setDraft((p) => ({
                    ...p,
                    tenureMonths: months,
                    endDate: addMonthsToDate(p.startDate, months),
                  }));
                }}
              >
                {tenures.map((t) => (
                  <option key={t.id} value={t.months}>
                    {t.name} ({t.months} mo)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="cl-curr">Currency</label>
              <input
                id="cl-curr"
                className="input"
                value={draft.currency}
                onChange={(e) => setDraft((p) => ({ ...p, currency: e.target.value.toUpperCase() }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-start">Start Date</label>
              <input
                id="cl-start"
                type="date"
                className="input"
                value={draft.startDate}
                onChange={(e) => {
                  const startDate = e.target.value;
                  setDraft((p) => ({
                    ...p,
                    startDate,
                    endDate: addMonthsToDate(startDate, p.tenureMonths),
                  }));
                }}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-end">End Date (auto)</label>
              <input
                id="cl-end"
                type="date"
                className="input"
                value={draft.endDate}
                onChange={(e) => setDraft((p) => ({ ...p, endDate: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-txn">Transaction ID</label>
              <input
                id="cl-txn"
                className="input"
                value={draft.transactionId}
                onChange={(e) => setDraft((p) => ({ ...p, transactionId: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-inv">Invoice Number</label>
              <input
                id="cl-inv"
                className="input"
                value={draft.invoiceNumber}
                onChange={(e) => setDraft((p) => ({ ...p, invoiceNumber: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-paydate">Payment Date</label>
              <input
                id="cl-paydate"
                type="date"
                className="input"
                value={draft.paymentDate}
                onChange={(e) => setDraft((p) => ({ ...p, paymentDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Account Credentials</div>
            <div className="form-field">
              <label htmlFor="cl-user">Username</label>
              <input
                id="cl-user"
                className="input"
                required
                value={draft.username}
                onChange={(e) => setDraft((p) => ({ ...p, username: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="cl-pass">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="cl-pass"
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
            <div className="form-field" style={{ justifyContent: "flex-end" }}>
              <label className={`active-pill ${draft.status === "Active" ? "checked" : ""}`} style={{ height: "38px", alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={draft.status === "Active"}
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
