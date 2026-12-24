import { Fragment, useState } from "react";
import { StatusBadge } from "../../components/StatusBadge";
import { INITIAL_MASTERS_STATE } from "../masters/data/initialMastersData";
import type { ClientRecord } from "./types";

export type PermissionAction = "read" | "write" | "create" | "delete" | "import" | "export";

export interface ModulePermissionState {
  enabled: boolean;
  read: boolean;
  write: boolean;
  create: boolean;
  delete: boolean;
  import: boolean;
  export: boolean;
}

export type ClientPermissionsMap = Record<string, ModulePermissionState>;

interface PermissionSection {
  section: string;
  modules: { key: string; label: string }[];
}

const PERMISSION_ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: "read", label: "Read" },
  { key: "write", label: "Write" },
  { key: "create", label: "Create" },
  { key: "delete", label: "Delete" },
  { key: "import", label: "Import" },
  { key: "export", label: "Export" },
];

export const APPLICATION_PERMISSION_SECTIONS: PermissionSection[] = [
  {
    section: "Core & Overview",
    modules: [
      { key: "dashboard", label: "Dashboard" },
      { key: "bookings", label: "Bookings" },
    ],
  },
  {
    section: "Masters",
    modules: [
      { key: "resort-types", label: "Resort Types" },
      { key: "payment-methods", label: "Payment Methods" },
      { key: "billing-cycle", label: "Billing Cycle" },
      { key: "food-types", label: "Food Types" },
      { key: "service-categories", label: "Service Categories" },
      { key: "locations", label: "Locations" },
      { key: "plans", label: "Plans" },
      { key: "departments", label: "Departments" },
      { key: "designation", label: "Designation" },
      { key: "tax-mapping", label: "Tax Mapping" },
    ],
  },
  {
    section: "Catalog & Operations",
    modules: [
      { key: "services", label: "Services" },
      { key: "products", label: "Products" },
      { key: "clients", label: "Clients" },
      { key: "branches", label: "Branch Management" },
      { key: "packages", label: "Packages" },
      { key: "reception-checkin", label: "Reception & Check-In" },
      { key: "rfid-wristbands", label: "RFID Wristbands" },
      { key: "guest-wallets", label: "Guest Wallets" },
      { key: "food-pos", label: "Food & POS" },
    ],
  },
  {
    section: "System & Settings",
    modules: [
      { key: "users", label: "Users" },
      { key: "roles-permissions", label: "Roles & Permissions" },
      { key: "audit-logs", label: "Audit Logs" },
      { key: "company-profile", label: "Company Profile" },
      { key: "reports", label: "Reports & Analytics" },
    ],
  },
];

export function createDefaultClientPermissions(): ClientPermissionsMap {
  const map: ClientPermissionsMap = {};
  for (const group of APPLICATION_PERMISSION_SECTIONS) {
    for (const mod of group.modules) {
      map[mod.key] = {
        enabled: true,
        read: true,
        write: true,
        create: true,
        delete: true,
        import: true,
        export: true,
      };
    }
  }
  return map;
}

export interface AssignPermissionsPageProps {
  client: ClientRecord;
  initialPermissions: ClientPermissionsMap;
  onBack: () => void;
  onSave: (clientId: string, permissions: ClientPermissionsMap) => void;
}

type PermissionPageTab = "permissions" | "client-details";

export function AssignPermissionsPage({
  client,
  initialPermissions,
  onBack,
  onSave,
}: AssignPermissionsPageProps) {
  const [activeTab, setActiveTab] = useState<PermissionPageTab>("permissions");
  const [permissions, setPermissions] = useState<ClientPermissionsMap>(() => ({
    ...createDefaultClientPermissions(),
    ...initialPermissions,
  }));

  const plan = INITIAL_MASTERS_STATE.plans.find((p) => p.id === client.planId);
  const country = INITIAL_MASTERS_STATE.countries.find((c) => c.id === client.countryId);
  const state = INITIAL_MASTERS_STATE.states.find((s) => s.id === client.stateId);
  const city = INITIAL_MASTERS_STATE.cities.find((c) => c.id === client.cityId);

  const allKeys = APPLICATION_PERMISSION_SECTIONS.flatMap((s) =>
    s.modules.map((m) => m.key)
  );
  const allModulesEnabled = allKeys.every((k) => permissions[k]?.enabled);
  const allActionsChecked = allKeys.every((k) =>
    PERMISSION_ACTIONS.every((a) => permissions[k]?.[a.key])
  );

  function toggleAllModules(enabled: boolean) {
    setPermissions((prev) => {
      const next: ClientPermissionsMap = { ...prev };
      for (const key of allKeys) {
        next[key] = { ...next[key], enabled };
      }
      return next;
    });
  }

  function toggleAllPermissions(checked: boolean) {
    setPermissions((prev) => {
      const next: ClientPermissionsMap = { ...prev };
      for (const key of allKeys) {
        next[key] = {
          ...next[key],
          read: checked,
          write: checked,
          create: checked,
          delete: checked,
          import: checked,
          export: checked,
        };
      }
      return next;
    });
  }

  function toggleModuleEnabled(moduleKey: string, enabled: boolean) {
    setPermissions((prev) => ({
      ...prev,
      [moduleKey]: { ...prev[moduleKey], enabled },
    }));
  }

  function toggleModuleAction(
    moduleKey: string,
    action: PermissionAction,
    checked: boolean
  ) {
    setPermissions((prev) => ({
      ...prev,
      [moduleKey]: { ...prev[moduleKey], [action]: checked },
    }));
  }

  return (
    <section className="card">
      <div className="perm-header">
        <div className="perm-title-group">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <h3>Assign Permissions</h3>
          <span className="pill">{client.companyName}</span>
          <StatusBadge
            active={client.status === "Active"}
            activeLabel="Active"
            inactiveLabel={client.status}
          />
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button type="button" className="btn btn-cancel btn-md" onClick={onBack}>
            ← Back to Clients
          </button>
          <button
            type="button"
            className="btn btn-save btn-md"
            onClick={() => onSave(client.id, permissions)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg> Save Permissions
          </button>
        </div>
      </div>

      <div className="client-summary-strip">
        <div className="client-summary-item">
          <span className="client-summary-label">Brand / Resort</span>
          <span className="client-summary-value">{client.brandName || "—"}</span>
        </div>
        <div className="client-summary-item">
          <span className="client-summary-label">Phone Number</span>
          <span className="client-summary-value">{client.mobileNumbers.join(", ") || "—"}</span>
        </div>
        <div className="client-summary-item">
          <span className="client-summary-label">Email</span>
          <span className="client-summary-value">{client.emails.join(", ") || "—"}</span>
        </div>
        <div className="client-summary-item">
          <span className="client-summary-label">Plan Name</span>
          <span className="client-summary-value">
            {plan ? `${plan.name} (${client.billingCycle})` : "—"}
          </span>
        </div>
      </div>

      <div className="sub-tabs-bar" style={{ borderBottom: 0, paddingBottom: 0 }}>
        <div className="sub-tabs" role="tablist" aria-label="Permission view tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "permissions"}
            className={`sub-tab-btn ${activeTab === "permissions" ? "active" : ""}`}
            onClick={() => setActiveTab("permissions")}
          >
            Role Permissions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "client-details"}
            className={`sub-tab-btn ${activeTab === "client-details" ? "active" : ""}`}
            onClick={() => setActiveTab("client-details")}
          >
            Client Details
          </button>
        </div>
      </div>

      {activeTab === "client-details" ? (
        <div className="client-details-grid">
          <div className="client-summary-item">
            <span className="client-summary-label">Company Name</span>
            <span className="client-summary-value">{client.companyName}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Brand / Resort Name</span>
            <span className="client-summary-value">{client.brandName || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Contact Person(s)</span>
            <span className="client-summary-value">{client.contactPersons.join(", ") || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Phone Number(s)</span>
            <span className="client-summary-value">{client.mobileNumbers.join(", ") || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Email(s)</span>
            <span className="client-summary-value">{client.emails.join(", ") || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Plan Name</span>
            <span className="client-summary-value">
              {plan ? `${plan.name} (${client.billingCycle})` : "—"}
            </span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Subscription Validity</span>
            <span className="client-summary-value">
              {client.startDate} → {client.endDate}
            </span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Location</span>
            <span className="client-summary-value">
              {[city?.name, state?.name, country?.name].filter(Boolean).join(", ") || "—"}
            </span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Tax / GST / VAT</span>
            <span className="client-summary-value">{client.taxNumber || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Username</span>
            <span className="client-summary-value">{client.username || "—"}</span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Time Zone & Currency</span>
            <span className="client-summary-value">
              {client.timezone} ({client.currency})
            </span>
          </div>
          <div className="client-summary-item">
            <span className="client-summary-label">Website</span>
            <span className="client-summary-value">{client.website || "—"}</span>
          </div>
        </div>
      ) : (
        <>
          <div className="perm-topbar">
            <label className="perm-toggle-label">
              <span className="perm-switch">
                <input
                  type="checkbox"
                  checked={allModulesEnabled}
                  onChange={(e) => toggleAllModules(e.target.checked)}
                />
                <span className="perm-slider" />
              </span>
              <span>Enable All Modules</span>
            </label>

            <label className="perm-check" style={{ fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={allActionsChecked}
                onChange={(e) => toggleAllPermissions(e.target.checked)}
              />
              <span>Select All Permissions</span>
            </label>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Module</th>
                  {PERMISSION_ACTIONS.map((action) => (
                    <th key={action.key}>{action.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {APPLICATION_PERMISSION_SECTIONS.map((group) => (
                  <Fragment key={group.section}>
                    <tr className="perm-section-row">
                      <td colSpan={PERMISSION_ACTIONS.length + 1}>{group.section}</td>
                    </tr>
                    {group.modules.map((mod) => {
                      const rowState = permissions[mod.key];
                      return (
                        <tr key={mod.key}>
                          <td>
                            <label className="perm-toggle-label" style={{ fontWeight: 500 }}>
                              <span className="perm-switch">
                                <input
                                  type="checkbox"
                                  checked={rowState.enabled}
                                  onChange={(e) =>
                                    toggleModuleEnabled(mod.key, e.target.checked)
                                  }
                                />
                                <span className="perm-slider" />
                              </span>
                              <span>{mod.label}</span>
                            </label>
                          </td>
                          {PERMISSION_ACTIONS.map((action) => (
                            <td key={action.key}>
                              <label className="perm-check">
                                <input
                                  type="checkbox"
                                  checked={rowState[action.key]}
                                  disabled={!rowState.enabled}
                                  onChange={(e) =>
                                    toggleModuleAction(mod.key, action.key, e.target.checked)
                                  }
                                />
                                <span>{action.label}</span>
                              </label>
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
