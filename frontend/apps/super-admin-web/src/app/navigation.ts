import type { MasterTabId } from "../features/masters/types";

export type SuperAdminSectionId =
  | "dashboard"
  | "masters"
  | "services"
  | "products"
  | "clients"
  | "branches"
  | "subscriptions"
  | "reports"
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
    id: "subscriptions",
    label: "Resort Subscriptions",
    // description: "Plans, renewals, discounts, taxes, payments, and invoices.",
  },
  {
    id: "reports",
    label: "Reports",
    // description: "Revenue, bookings, clients, and subscription analytics.",
  },
  {
    id: "settings",
    label: "Settings",
    // description: "Audit logs, company profile, and platform configuration.",
    subItems: ["Audit Logs", "Company Profile"],
  },
];
