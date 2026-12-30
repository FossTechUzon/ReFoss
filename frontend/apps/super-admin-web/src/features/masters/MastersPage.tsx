import { useEffect, useState } from "react";
import { INITIAL_MASTERS_STATE } from "./data/initialMastersData";
import { GeographyMasterPage } from "./pages/GeographyMasterPage";
import { GuestPricingPage } from "./pages/GuestPricingPage";
import { RolesMasterPage } from "./pages/RolesMasterPage";
import { SimpleLookupMasterPage } from "./pages/SimpleLookupMasterPage";
import { SubscriptionPlansPage } from "./pages/SubscriptionPlansPage";
import { TaxMappingPage } from "./pages/TaxMappingPage";
import type {
  Department,
  FoodType,
  MasterTabId,
  MastersState,
  PaymentMethod,
  ResortType,
  ServiceCategory,
  Tenure,
} from "./types";

export interface MastersPageProps {
  activeTab: MasterTabId;
}

const RESORT_TYPES_API_URL = "/api/v1/resorttypes";

const SIMPLE_MASTER_ENDPOINTS: Partial<Record<MasterTabId, { url: string; stateKey: keyof MastersState }>> = {
  "resort-types": { url: "/api/v1/resorttypes", stateKey: "resortTypes" },
  "payment-methods": { url: "/api/v1/paymentmethods", stateKey: "paymentMethods" },
  "tenure": { url: "/api/v1/tenures", stateKey: "tenures" },
  "food-types": { url: "/api/v1/foodtypes", stateKey: "foodTypes" },
  "service-categories": { url: "/api/v1/servicecategories", stateKey: "serviceCategories" },
  "departments": { url: "/api/v1/departments", stateKey: "departments" },
};

export function MastersPage({ activeTab }: MastersPageProps) {
  const [state, setState] = useState<MastersState>(INITIAL_MASTERS_STATE);
  const [resortTypesLoading, setResortTypesLoading] = useState(false);
  const [resortTypesError, setResortTypesError] = useState<string | null>(null);

  useEffect(() => {
    const complexTabs: Record<string, { key: keyof MastersState; moduleKey: string }[]> = {
      geography: [
        { key: "countries", moduleKey: "countries" },
        { key: "states", moduleKey: "states" },
        { key: "cities", moduleKey: "cities" },
        { key: "pincodes", moduleKey: "pincodes" },
      ],
      plans: [{ key: "plans", moduleKey: "plans" }],
      roles: [{ key: "roles", moduleKey: "roles" }],
      "tax-mapping": [{ key: "taxMappings", moduleKey: "tax-mappings" }],
    };
    const entries = complexTabs[activeTab];
    if (!entries) return;
    let cancelled = false;
    async function loadComplex() {
      for (const entry of entries) {
        try {
          const res = await fetch(`/api/v1/modules/${entry.moduleKey}`);
          if (!res.ok) continue;
          const data = await res.json();
          if (!cancelled && Array.isArray(data) && data.length > 0) {
            setState((prev) => ({ ...prev, [entry.key]: data }));
          }
        } catch {
          // keep fallback
        }
      }
    }
    loadComplex();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  function syncModuleList<K extends keyof MastersState>(moduleKey: string, stateKey: K, next: MastersState[K]) {
    setState((prev) => ({ ...prev, [stateKey]: next }));
    fetch(`/api/v1/modules/${moduleKey}/sync`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {});
  }

  useEffect(() => {
    const config = SIMPLE_MASTER_ENDPOINTS[activeTab];
    if (!config) return;
    let cancelled = false;
    async function loadTab() {
      try {
        setResortTypesLoading(true);
        setResortTypesError(null);
        const res = await fetch(config!.url);
        if (!res.ok) {
          throw new Error(`Failed to load data (${res.status})`);
        }
        const data = await res.json();
        if (!cancelled) {
          setState((prev) => ({ ...prev, [config!.stateKey]: data }));
        }
      } catch (err) {
        if (!cancelled) {
          setResortTypesError(err instanceof Error ? err.message : "Failed to load data");
        }
      } finally {
        if (!cancelled) {
          setResortTypesLoading(false);
        }
      }
    }
    loadTab();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  async function saveSimpleMaster<T extends { id: string; isActive: boolean }>(
    tab: MasterTabId,
    draft: Omit<T, "id">,
    editingItem: T | null
  ) {
    const config = SIMPLE_MASTER_ENDPOINTS[tab];
    if (!config) return;
    setResortTypesError(null);
    const url = editingItem ? `${config.url}/${editingItem.id}` : config.url;
    const method = editingItem ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) {
      const msg = `Failed to save (${res.status})`;
      setResortTypesError(msg);
      throw new Error(msg);
    }
    const saved: T = await res.json();
    setState((prev) => {
      const list = prev[config.stateKey] as unknown as T[];
      return {
        ...prev,
        [config.stateKey]: editingItem
          ? list.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...list],
      };
    });
  }

  async function toggleSimpleMasterStatus<T extends { id: string; isActive: boolean }>(
    tab: MasterTabId,
    item: T
  ) {
    const config = SIMPLE_MASTER_ENDPOINTS[tab];
    if (!config) return;
    setResortTypesError(null);
    const { id: _id, ...rest } = item;
    const res = await fetch(`${config.url}/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rest, isActive: !item.isActive }),
    });
    if (!res.ok) {
      setResortTypesError(`Failed to update status (${res.status})`);
      return;
    }
    const updated: T = await res.json();
    setState((prev) => {
      const list = prev[config.stateKey] as unknown as T[];
      return {
        ...prev,
        [config.stateKey]: list.map((r) => (r.id === updated.id ? updated : r)),
      };
    });
  }

  async function deleteSimpleMaster<T extends { id: string }>(tab: MasterTabId, item: T) {
    const config = SIMPLE_MASTER_ENDPOINTS[tab];
    if (!config) return;
    setResortTypesError(null);
    const res = await fetch(`${config.url}/${item.id}`, { method: "DELETE" });
    if (!res.ok) {
      setResortTypesError(`Failed to delete (${res.status})`);
      return;
    }
    setState((prev) => {
      const list = prev[config.stateKey] as unknown as T[];
      return {
        ...prev,
        [config.stateKey]: list.filter((r) => r.id !== item.id),
      };
    });
  }

  async function handleSaveResortType(
    draft: Omit<ResortType, "id">,
    editingItem: ResortType | null
  ) {
    setResortTypesError(null);
    const url = editingItem
      ? `${RESORT_TYPES_API_URL}/${editingItem.id}`
      : RESORT_TYPES_API_URL;
    const method = editingItem ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name.trim(),
        code: draft.code?.trim() ?? "",
        description: draft.description?.trim() ?? "",
        isActive: draft.isActive,
      }),
    });
    if (!res.ok) {
      const msg = `Failed to save resort type (${res.status})`;
      setResortTypesError(msg);
      throw new Error(msg);
    }
    const saved: ResortType = await res.json();
    setState((prev) => ({
      ...prev,
      resortTypes: editingItem
        ? prev.resortTypes.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...prev.resortTypes],
    }));
  }

  async function handleToggleResortTypeStatus(item: ResortType) {
    setResortTypesError(null);
    const res = await fetch(`${RESORT_TYPES_API_URL}/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: item.name,
        code: item.code ?? "",
        description: item.description ?? "",
        isActive: !item.isActive,
      }),
    });
    if (!res.ok) {
      setResortTypesError(`Failed to update status (${res.status})`);
      return;
    }
    const updated: ResortType = await res.json();
    setState((prev) => ({
      ...prev,
      resortTypes: prev.resortTypes.map((r) => (r.id === updated.id ? updated : r)),
    }));
  }

  async function handleDeleteResortType(item: ResortType) {
    setResortTypesError(null);
    const res = await fetch(`${RESORT_TYPES_API_URL}/${item.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setResortTypesError(`Failed to delete resort type (${res.status})`);
      return;
    }
    setState((prev) => ({
      ...prev,
      resortTypes: prev.resortTypes.filter((r) => r.id !== item.id),
    }));
  }

  return (
    <div>

      {activeTab === "resort-types" && (
        <SimpleLookupMasterPage<ResortType>
          title="Resort Types"
          singularLabel="Resort Type"
          items={state.resortTypes}
          onChange={(resortTypes) => setState((prev) => ({ ...prev, resortTypes }))}
          onSave={handleSaveResortType}
          onToggleStatus={handleToggleResortTypeStatus}
          onDelete={handleDeleteResortType}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name", "description"]}
          createEmptyDraft={() => ({ name: "", code: "", description: "", isActive: true })}
          columns={[
            { key: "name", header: "Name", render: (r) => <strong>{r.name}</strong> },
            { key: "description", header: "Description", render: (r) => r.description || "—" },
          ]}
          fields={[
            { key: "name", label: "Resort Type Name", type: "text", required: true, placeholder: "e.g. Water Park" },
            { key: "description", label: "Description", type: "textarea" },
          ]}
        />
      )}

      {activeTab === "payment-methods" && (
        <SimpleLookupMasterPage<PaymentMethod>
          title="Payment Methods"
          singularLabel="Payment Method"
          items={state.paymentMethods}
          onChange={(paymentMethods) => setState((prev) => ({ ...prev, paymentMethods }))}
          onSave={(draft, editing) => saveSimpleMaster("payment-methods", draft, editing)}
          onToggleStatus={(item) => toggleSimpleMasterStatus("payment-methods", item)}
          onDelete={(item) => deleteSimpleMaster("payment-methods", item)}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name"]}
          createEmptyDraft={() => ({ name: "", code: "", isOnline: false, isActive: true })}
          columns={[
            { key: "name", header: "Method Name", render: (r) => <strong>{r.name}</strong> },
          ]}
          fields={[
            { key: "name", label: "Method Name", type: "text", required: true, placeholder: "e.g. UPI" },
          ]}
        />
      )}

      {activeTab === "tenure" && (
        <SimpleLookupMasterPage<Tenure>
          title="Tenures"
          singularLabel="Tenure"
          items={state.tenures}
          onChange={(tenures) => setState((prev) => ({ ...prev, tenures }))}
          onSave={(draft, editing) => saveSimpleMaster("tenure", draft, editing)}
          onToggleStatus={(item) => toggleSimpleMasterStatus("tenure", item)}
          onDelete={(item) => deleteSimpleMaster("tenure", item)}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name"]}
          createEmptyDraft={() => ({ name: "", months: 1, isActive: true })}
          columns={[
            { key: "name", header: "Tenure Name", render: (r) => <strong>{r.name}</strong> },
            { key: "months", header: "Duration (Months)", render: (r) => r.months },
          ]}
          fields={[
            { key: "name", label: "Tenure Name", type: "text", required: true, placeholder: "e.g. Quarterly" },
            { key: "months", label: "Months", type: "number", required: true },
          ]}
        />
      )}

      {activeTab === "food-types" && (
        <SimpleLookupMasterPage<FoodType>
          title="Food Types"
          singularLabel="Food Type"
          items={state.foodTypes}
          onChange={(foodTypes) => setState((prev) => ({ ...prev, foodTypes }))}
          onSave={(draft, editing) => saveSimpleMaster("food-types", draft, editing)}
          onToggleStatus={(item) => toggleSimpleMasterStatus("food-types", item)}
          onDelete={(item) => deleteSimpleMaster("food-types", item)}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name"]}
          createEmptyDraft={() => ({ name: "", code: "", isActive: true })}
          columns={[
            { key: "name", header: "Food Type", render: (r) => <strong>{r.name}</strong> },
          ]}
          fields={[
            { key: "name", label: "Food Type Name", type: "text", required: true, placeholder: "e.g. Jain" },
          ]}
        />
      )}

      {activeTab === "service-categories" && (
        <SimpleLookupMasterPage<ServiceCategory>
          title="Service Categories"
          singularLabel="Service Category"
          items={state.serviceCategories}
          onChange={(serviceCategories) => setState((prev) => ({ ...prev, serviceCategories }))}
          onSave={(draft, editing) => saveSimpleMaster("service-categories", draft, editing)}
          onToggleStatus={(item) => toggleSimpleMasterStatus("service-categories", item)}
          onDelete={(item) => deleteSimpleMaster("service-categories", item)}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name", "slug", "description"]}
          createEmptyDraft={() => ({ name: "", slug: "", description: "", isActive: true })}
          columns={[
            { key: "name", header: "Category", render: (r) => <strong>{r.name}</strong> },
            { key: "slug", header: "Slug", render: (r) => r.slug },
            { key: "description", header: "Description", render: (r) => r.description || "—" },
          ]}
          fields={[
            { key: "name", label: "Category Name", type: "text", required: true },
            { key: "slug", label: "Slug", type: "text", required: true, placeholder: "e.g. entry-rides" },
            { key: "description", label: "Description", type: "textarea" },
          ]}
        />
      )}

      {activeTab === "geography" && (
        <GeographyMasterPage
          countries={state.countries}
          states={state.states}
          cities={state.cities}
          pincodes={state.pincodes}
          onCountriesChange={(countries) => syncModuleList("countries", "countries", countries)}
          onStatesChange={(states) => syncModuleList("states", "states", states)}
          onCitiesChange={(cities) => syncModuleList("cities", "cities", cities)}
          onPincodesChange={(pincodes) => syncModuleList("pincodes", "pincodes", pincodes)}
        />
      )}

      {activeTab === "plans" && (
        <SubscriptionPlansPage
          plans={state.plans}
          billingCycles={state.tenures}
          onChange={(plans) => syncModuleList("plans", "plans", plans)}
        />
      )}

      {activeTab === "roles" && (
        <RolesMasterPage
          roles={state.roles}
          departments={state.departments}
          onChange={(roles) => syncModuleList("roles", "roles", roles)}
        />
      )}

      {activeTab === "departments" && (
        <SimpleLookupMasterPage<Department>
          title="Departments"
          singularLabel="Department"
          items={state.departments}
          onChange={(departments) => setState((prev) => ({ ...prev, departments }))}
          onSave={(draft, editing) => saveSimpleMaster("departments", draft, editing)}
          onToggleStatus={(item) => toggleSimpleMasterStatus("departments", item)}
          onDelete={(item) => deleteSimpleMaster("departments", item)}
          loading={resortTypesLoading}
          error={resortTypesError}
          searchKeys={["name", "description"]}
          createEmptyDraft={() => ({ name: "", code: "", description: "", isActive: true })}
          columns={[
            { key: "name", header: "Department", render: (r) => <strong>{r.name}</strong> },
            { key: "description", header: "Description", render: (r) => r.description || "—" },
          ]}
          fields={[
            { key: "name", label: "Department Name", type: "text", required: true },
            { key: "description", label: "Description", type: "textarea" },
          ]}
        />
      )}

      {activeTab === "guest-pricing" && <GuestPricingPage />}

      {activeTab === "tax-mapping" && (
        <TaxMappingPage
          taxMappings={state.taxMappings}
          countries={state.countries}
          onChange={(taxMappings) => syncModuleList("tax-mappings", "taxMappings", taxMappings)}
        />
      )}
    </div>
  );
}
