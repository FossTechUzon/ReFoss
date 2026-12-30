export type MasterTabId =
  | "resort-types"
  | "payment-methods"
  | "tenure"
  | "food-types"
  | "service-categories"
  | "geography"
  | "plans"
  | "roles"
  | "departments"
  | "guest-pricing"
  | "tax-mapping";

export type BillingCycle = "Monthly" | "Quarterly" | "Yearly";

export interface MasterBase {
  id: string;
  isActive: boolean;
}

export interface ResortType extends MasterBase {
  name: string;
  code: string;
  description: string;
}

export interface PaymentMethod extends MasterBase {
  name: string;
  code: string;
  isOnline: boolean;
}

export interface Tenure extends MasterBase {
  name: string;
  months: number;
}

export interface FoodType extends MasterBase {
  name: string;
  code: string;
}

export interface ServiceCategory extends MasterBase {
  name: string;
  slug: string;
  description: string;
}

export interface Country extends MasterBase {
  name: string;
  isoCode: string;
  phoneCode: string;
  currencyCode: string;
  timezone: string;
}

export interface StateRegion extends MasterBase {
  countryId: string;
  name: string;
  code: string;
}

export interface City extends MasterBase {
  stateId: string;
  name: string;
}

export interface Pincode extends MasterBase {
  cityId: string;
  code: string;
  areaName: string;
}

export interface SubscriptionPlan extends MasterBase {
  name: string;
  description: string;
  billingCycle: BillingCycle;
  indiaPrice: number;
  foreignPrice: number;
  maxBranches: number;
  maxUsers: number;
}

export interface Department extends MasterBase {
  name: string;
  code: string;
  description: string;
}

export interface RoleMaster extends MasterBase {
  name: string;
  designation: string;
  departmentId: string;
  description: string;
}

export interface CountryTaxMapping extends MasterBase {
  countryId: string;
  taxName: string;
  taxRatePercent: number;
}

export interface MastersState {
  resortTypes: ResortType[];
  paymentMethods: PaymentMethod[];
  tenures: Tenure[];
  foodTypes: FoodType[];
  serviceCategories: ServiceCategory[];
  countries: Country[];
  states: StateRegion[];
  cities: City[];
  pincodes: Pincode[];
  plans: SubscriptionPlan[];
  departments: Department[];
  roles: RoleMaster[];
  taxMappings: CountryTaxMapping[];
}
