import type { BillingCycle } from "../masters/types";

export type ClientAccountStatus = "Active" | "Inactive" | "Suspended";

export interface ClientRecord {
  id: string;
  companyName: string;
  brandName: string;
  taxNumber: string;
  contactPersons: string[];
  emails: string[];
  mobileNumbers: string[];
  countryId: string;
  stateId: string;
  cityId: string;
  planId: string;
  billingCycle: BillingCycle;
  tenureMonths: number;
  startDate: string;
  endDate: string;
  status: ClientAccountStatus;
  timezone: string;
  currency: string;
  transactionId: string;
  invoiceNumber: string;
  paymentDate: string;
  website: string;
  logoUrl: string;
  username: string;
  password: string;
  isActive: boolean;
}
