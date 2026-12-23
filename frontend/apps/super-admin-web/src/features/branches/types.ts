export type BranchStatus = "Active" | "Inactive";

export interface BranchRecord {
  id: string;
  clientName: string;
  branchName: string;
  resortName: string;
  resortType: string;
  branchManager: string;
  contactNumber: string;
  whatsappNumber: string;
  email: string;
  postalCode: string;
  city: string;
  state?: string;
  country?: string;
  address: string;
  planName: string;
  pricing?: number;
  status: BranchStatus;
  isActive: boolean;
}
