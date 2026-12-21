import { useState } from "react";
import { INITIAL_MASTERS_STATE } from "./data/initialMastersData";
import { GeographyMasterPage } from "./pages/GeographyMasterPage";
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

export function MastersPage({ activeTab }: MastersPageProps) {
  const [state, setState] = useState<MastersState>(INITIAL_MASTERS_STATE);

  return (
    <div>

      {activeTab === "resort-types" && (
        <SimpleLookupMasterPage<ResortType>
          title="Resort Types"
          singularLabel="Resort Type"
          items={state.resortTypes}
          onChange={(resortTypes) => setState((prev) => ({ ...prev, resortTypes }))}
          searchKeys={["name", "code", "description"]}
          createEmptyDraft={() => ({ name: "", code: "", description: "", isActive: true })}
          columns={[
            { key: "name", header: "Name", render: (r) => <strong>{r.name}</strong> },
            { key: "code", header: "Code", render: (r) => r.code },
            { key: "description", header: "Description", render: (r) => r.description || "—" },
          ]}
          fields={[
            { key: "name", label: "Resort Type Name", type: "text", required: true, placeholder: "e.g. Water Park" },
            { key: "code", label: "Code", type: "text", required: true, placeholder: "e.g. WP" },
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
          searchKeys={["name", "code"]}
          createEmptyDraft={() => ({ name: "", code: "", isOnline: false, isActive: true })}
          columns={[
            { key: "name", header: "Method Name", render: (r) => <strong>{r.name}</strong> },
            { key: "code", header: "Code", render: (r) => r.code },
            { key: "isOnline", header: "Channel", render: (r) => (r.isOnline ? "Online" : "Offline") },
          ]}
          fields={[
            { key: "name", label: "Method Name", type: "text", required: true, placeholder: "e.g. UPI" },
            { key: "code", label: "Code", type: "text", required: true, placeholder: "e.g. UPI" },
            { key: "isOnline", label: "Online Payment Channel", type: "checkbox" },
          ]}
        />
      )}

      {activeTab === "tenure" && (
        <SimpleLookupMasterPage<Tenure>
          title="Tenures"
          singularLabel="Tenure"
          items={state.tenures}
          onChange={(tenures) => setState((prev) => ({ ...prev, tenures }))}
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
          searchKeys={["name", "code"]}
          createEmptyDraft={() => ({ name: "", code: "", isActive: true })}
          columns={[
            { key: "name", header: "Food Type", render: (r) => <strong>{r.name}</strong> },
            { key: "code", header: "Code", render: (r) => r.code },
          ]}
          fields={[
            { key: "name", label: "Food Type Name", type: "text", required: true, placeholder: "e.g. Jain" },
            { key: "code", label: "Code", type: "text", required: true, placeholder: "e.g. JAIN" },
          ]}
        />
      )}

      {activeTab === "service-categories" && (
        <SimpleLookupMasterPage<ServiceCategory>
          title="Service Categories"
          singularLabel="Service Category"
          items={state.serviceCategories}
          onChange={(serviceCategories) => setState((prev) => ({ ...prev, serviceCategories }))}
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
          onCountriesChange={(countries) => setState((prev) => ({ ...prev, countries }))}
          onStatesChange={(states) => setState((prev) => ({ ...prev, states }))}
          onCitiesChange={(cities) => setState((prev) => ({ ...prev, cities }))}
          onPincodesChange={(pincodes) => setState((prev) => ({ ...prev, pincodes }))}
        />
      )}

      {activeTab === "plans" && (
        <SubscriptionPlansPage
          plans={state.plans}
          onChange={(plans) => setState((prev) => ({ ...prev, plans }))}
        />
      )}

      {activeTab === "roles" && (
        <RolesMasterPage
          roles={state.roles}
          departments={state.departments}
          onChange={(roles) => setState((prev) => ({ ...prev, roles }))}
        />
      )}

      {activeTab === "departments" && (
        <SimpleLookupMasterPage<Department>
          title="Departments"
          singularLabel="Department"
          items={state.departments}
          onChange={(departments) => setState((prev) => ({ ...prev, departments }))}
          searchKeys={["name", "code", "description"]}
          createEmptyDraft={() => ({ name: "", code: "", description: "", isActive: true })}
          columns={[
            { key: "name", header: "Department", render: (r) => <strong>{r.name}</strong> },
            { key: "code", header: "Code", render: (r) => r.code },
            { key: "description", header: "Description", render: (r) => r.description || "—" },
          ]}
          fields={[
            { key: "name", label: "Department Name", type: "text", required: true },
            { key: "code", label: "Code", type: "text", required: true },
            { key: "description", label: "Description", type: "textarea" },
          ]}
        />
      )}

      {activeTab === "tax-mapping" && (
        <TaxMappingPage
          taxMappings={state.taxMappings}
          countries={state.countries}
          onChange={(taxMappings) => setState((prev) => ({ ...prev, taxMappings }))}
        />
      )}
    </div>
  );
}
