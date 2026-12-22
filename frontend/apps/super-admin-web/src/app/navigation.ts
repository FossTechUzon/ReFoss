import type { MasterTabId } from "../features/masters/types";

export type SuperAdminSectionId =
  | "dashboard"
  | "masters"
  | "services"
  | "products"
  | "clients"
  | "branches"
  | "settings";

export interface MasterNavItem {
  id: MasterTabId;
  label: string;
}

export const MASTER_SUB_NAV: MasterNavItem[] = [
  { id: "resort-types", label: "Resort Types" },
  { id: "payment-methods", label: "Payment Methods" },
  { id: "tenure", label: "Tenure" },
  { id: "food-types", label: "Food Types" },
  { id: "service-categories", label: "Service Categories" },
  { id: "geography", label: "Geography & Pincode" },
  { id: "plans", label: "Subscription Plans" },
  { id: "roles", label: "Roles & Designations" },
  { id: "departments", label: "Departments" },
  { id: "tax-mapping", label: "Tax Mapping" },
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

export function getPagePath(sectionId: SuperAdminSectionId, masterTabId?: MasterTabId): string {
  if (sectionId === "masters") {
    const sub = MASTER_SUB_NAV.find((item) => item.id === (masterTabId ?? "resort-types")) ?? MASTER_SUB_NAV[0];
    return `/masters/${slugifyLabel(sub.label)}`;
  }
  const navItem = SUPER_ADMIN_NAV.find((item) => item.id === sectionId);
  return `/${slugifyLabel(navItem?.label ?? sectionId)}`;
}

export function parsePagePath(pathname: string): {
  sectionId: SuperAdminSectionId;
  masterTabId: MasterTabId;
} {
  const clean = pathname.replace(/\/+$/, "").toLowerCase();
  if (!clean || clean === "/") {
    return { sectionId: "dashboard", masterTabId: "resort-types" };
  }

  if (clean === "/masters" || clean.startsWith("/masters/")) {
    const subSlug = clean.replace(/^\/masters\/?/, "");
    const matchedSub = MASTER_SUB_NAV.find((item) => slugifyLabel(item.label) === subSlug);
    return {
      sectionId: "masters",
      masterTabId: matchedSub?.id ?? "resort-types",
    };
  }

  const sectionSlug = clean.replace(/^\//, "");
  const matchedSection = SUPER_ADMIN_NAV.find((item) => slugifyLabel(item.label) === sectionSlug);
  return {
    sectionId: matchedSection?.id ?? "dashboard",
    masterTabId: "resort-types",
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
      "Tenure",
      "Food Types",
      "Service Categories",
      "Pincode / Country / State / City",
      "Subscription Plans",
      "Roles & Designations",
      "Departments",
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
    id: "settings",
    label: "Settings",
    // description: "Audit logs, company profile, and platform configuration.",
    subItems: ["Audit Logs", "Company Profile"],
  },
];
