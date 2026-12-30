import type { MasterTabId } from "../features/masters/types";

export type SuperAdminSectionId =
  | "dashboard"
  | "masters"
  | "services"
  | "products"
  | "clients"
  | "branches"
  | "bookings"
  | "plans"
  | "customer"
  | "settings";

export interface MasterNavItem {
  id: MasterTabId;
  label: string;
}

export const MASTER_SUB_NAV: MasterNavItem[] = [
  { id: "resort-types", label: "Resort Types" },
  { id: "payment-methods", label: "Payment Methods" },
  { id: "tenure", label: "Billing Cycle" },
  { id: "food-types", label: "Food Types" },
  { id: "service-categories", label: "Service Categories" },
  { id: "geography", label: "Locations" },
  { id: "plans", label: "Plans" },
  { id: "departments", label: "Departments" },
  { id: "guest-pricing", label: "Guest Pricing" },
  { id: "roles", label: "Designation" },
  { id: "tax-mapping", label: "Tax Mapping" },
];

export type SettingsTabId = "users" | "audit-logs" | "company-profile";

export interface SettingsNavItem {
  id: SettingsTabId;
  label: string;
}

export const SETTINGS_SUB_NAV: SettingsNavItem[] = [
  { id: "users", label: "Users" },
  { id: "audit-logs", label: "Audit Logs" },
  { id: "company-profile", label: "Company Profile" },
];

export type CustomerTabId = "reoss-landing" | "booking";

export interface CustomerNavItem {
  id: CustomerTabId;
  label: string;
}

export const CUSTOMER_SUB_NAV: CustomerNavItem[] = [
  { id: "reoss-landing", label: "Reoss" },
  { id: "booking", label: "Booking Page" },
];

export interface NavItem {
  id: SuperAdminSectionId;
  label: string;
  description?: string;
  subItems?: string[];
}

export function slugifyLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getPagePath(
  sectionId: SuperAdminSectionId,
  masterTabId?: MasterTabId,
  settingsTabId?: SettingsTabId,
  customerTabId?: CustomerTabId
): string {
  if (sectionId === "masters") {
    const sub = MASTER_SUB_NAV.find((item) => item.id === (masterTabId ?? "resort-types")) ?? MASTER_SUB_NAV[0];
    return `/masters/${slugifyLabel(sub.label)}`;
  }
  if (sectionId === "settings") {
    const sub = SETTINGS_SUB_NAV.find((item) => item.id === (settingsTabId ?? "audit-logs")) ?? SETTINGS_SUB_NAV[0];
    return `/settings/${slugifyLabel(sub.label)}`;
  }
  if (sectionId === "customer") {
    const sub = CUSTOMER_SUB_NAV.find((item) => item.id === (customerTabId ?? "reoss-landing")) ?? CUSTOMER_SUB_NAV[0];
    return `/customer/${slugifyLabel(sub.label)}`;
  }
  const navItem = SUPER_ADMIN_NAV.find((item) => item.id === sectionId);
  return `/${slugifyLabel(navItem?.label ?? sectionId)}`;
}

export function parsePagePath(pathname: string): {
  sectionId: SuperAdminSectionId;
  masterTabId: MasterTabId;
  settingsTabId: SettingsTabId;
  customerTabId: CustomerTabId;
} {
  const clean = pathname.replace(/\/+$/, "").toLowerCase();
  if (!clean || clean === "/") {
    return { sectionId: "dashboard", masterTabId: "resort-types", settingsTabId: "audit-logs", customerTabId: "reoss-landing" };
  }

  if (clean === "/masters" || clean.startsWith("/masters/")) {
    const subSlug = clean.replace(/^\/masters\/?/, "");
    const matchedSub = MASTER_SUB_NAV.find((item) => slugifyLabel(item.label) === subSlug);
    return {
      sectionId: "masters",
      masterTabId: matchedSub?.id ?? "resort-types",
      settingsTabId: "audit-logs",
      customerTabId: "reoss-landing",
    };
  }

  if (clean === "/settings" || clean.startsWith("/settings/")) {
    const subSlug = clean.replace(/^\/settings\/?/, "");
    const matchedSub = SETTINGS_SUB_NAV.find((item) => slugifyLabel(item.label) === subSlug);
    return {
      sectionId: "settings",
      masterTabId: "resort-types",
      settingsTabId: matchedSub?.id ?? "audit-logs",
      customerTabId: "reoss-landing",
    };
  }

  if (clean === "/customer" || clean.startsWith("/customer/")) {
    const subSlug = clean.replace(/^\/customer\/?/, "");
    const matchedSub = CUSTOMER_SUB_NAV.find((item) => slugifyLabel(item.label) === subSlug);
    return {
      sectionId: "customer",
      masterTabId: "resort-types",
      settingsTabId: "audit-logs",
      customerTabId: matchedSub?.id ?? "reoss-landing",
    };
  }

  const sectionSlug = clean.replace(/^\//, "");
  const matchedSection = SUPER_ADMIN_NAV.find((item) => slugifyLabel(item.label) === sectionSlug);
  return {
    sectionId: matchedSection?.id ?? "dashboard",
    masterTabId: "resort-types",
    settingsTabId: "audit-logs",
    customerTabId: "reoss-landing",
  };
}

export const SUPER_ADMIN_NAV: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    // description: "Overall SaaS platform overview and activity filters.",
  },
  {
    id: "masters",
    label: "Masters",
    // description: "Core lookup data, plans, geography, roles, and tax mapping.",
    subItems: [
      "Resort Types",
      "Payment Methods",
      "Billing Cycle",
      "Food Types",
      "Service Categories",
      "Locations",
      "Plans",
      "Departments",
      "Designation",
      "Country-Wise Tax Mapping",
    ],
  },
  {
    id: "services",
    label: "Services",
    // description: "Manage platform services, pricing, discounts, and final price.",
  },
  {
    id: "products",
    label: "Products",
    // description: "Manage products, pricing, discounts, and final price.",
  },
  {
    id: "clients",
    label: "Client List",
    // description: "Client onboarding, approvals, contacts, GST/VAT, and account status.",
  },
  {
    id: "branches",
    label: "Branch Management",
    // description: "Resorts, branches, managers, locations, plans, and status.",
  },
  {
    id: "bookings",
    label: "Bookings",
  },
  {
    id: "plans",
    label: "Packages",
  },
  {
    id: "customer",
    label: "Customer",
    subItems: ["Reoss", "Booking Page"],
  },
  {
    id: "settings",
    label: "Settings",
    // description: "Audit logs, company profile, and platform configuration.",
    subItems: ["Audit Logs", "Company Profile"],
  },
];
