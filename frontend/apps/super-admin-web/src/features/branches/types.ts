export type BranchStatus = "Active" | "Inactive";

export interface BranchRecord {
  id: string;
  branchName: string;
  resortName: string;
  branchManager: string;
  contactNumber: string;
  email: string;
  postalCode: string;
  city: string;
  address: string;
  planName: string;
  status: BranchStatus;
  isActive: boolean;
}
