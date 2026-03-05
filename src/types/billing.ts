/** Top-level app navigation destinations (for shell only; routes are URL-based). */
export type AppView = 'review' | 'unpaid' | 'history' | 'settings';

/** Bill payment status (derived from splits; no separate "needs review" / "ready to send"). */
export type BillStatus = 'paid' | 'partially_paid' | 'unpaid';

export interface Member {
  id: string;
  name: string;
  phoneNumber: string;
  color: string;
  /** Venmo username for request deep links (e.g. @julia). */
  venmoHandle?: string;
  /** Zelle email or phone for payment. */
  zelleHandle?: string;
}

export interface ParsedLineItem {
  parsedName: string;
  phoneNumber: string;
  dataUsedGb: number;
  lineTotal: number;
  specialCharges: number;
  specialChargeDescriptions: string[];
}

export interface ParsedBill {
  billTotal: number | null;
  billDate: string | null;
  dueDate: string | null;
  billingPeriod: string | null;
  includedDataGb: number | null;
  rolloverDataGb: number;
  effectiveIncludedDataGb: number | null;
  overageGb: number;
  overageRate: number;
  overageTotal: number;
  sharedGroupTotal: number | null;
  lineItems: ParsedLineItem[];
  warnings: string[];
}

export interface MemberUsage {
  memberId: string;
  phoneNumber: string;
  dataUsedGb: number;
  excessGb: number;
  lineTotal: number;
}

export interface BillSplit {
  memberId: string;
  memberName: string;
  lineSpecialCharges: number;
  sharedBaselineAmount: number;
  overageAmount: number;
  totalAmount: number;
  paid: boolean;
  paidDate?: string;
  /** When the payer was marked paid (manual in MVP). */
  markedPaidAt?: string;
  /** Who marked paid (e.g. current user); optional for audit. */
  markedPaidBy?: string;
}

export interface BillRecord {
  id: string;
  fileName: string;
  createdAt: string;
  updatedAt: string;
  billDate: string;
  dueDate: string;
  billingPeriod: string;
  billingMonth: string;
  billTotal: number;
  sharedGroupTotal: number;
  sharedNonOverage: number;
  includedDataGb: number;
  rolloverDataGb: number;
  effectiveIncludedDataGb: number;
  perPersonAllowanceGb: number;
  overageGb: number;
  overageRate: number;
  overageTotal: number;
  parserWarnings: string[];
  memberUsages: MemberUsage[];
  splits: BillSplit[];
  /** Workflow status; defaults to pending_review for new/legacy bills. */
  status?: BillStatus;
  /** Per-member list of special charge line descriptions (e.g. "International roaming", "Device fee") for review. */
  memberSpecialChargeDescriptions?: Record<string, string[]>;
}

export interface MemberDebtSummary {
  memberId: string;
  memberName: string;
  totalOwed: number;
  totalPaid: number;
  balance: number;
  unpaidMonths: number;
  items: Array<{
    billId: string;
    billingPeriod: string;
    billingMonth: string;
    amount: number;
    paid: boolean;
  }>;
}

export interface MonthlyBillGroup {
  billingMonth: string;
  bills: BillRecord[];
  totalAmount: number;
  unpaidAmount: number;
  unpaidBillCount: number;
}
