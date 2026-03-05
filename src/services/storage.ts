import { DEFAULT_MEMBERS } from '../data/defaultMembers';
import type { BillRecord, Member } from '../types/billing';

const STORAGE_KEYS = {
  MEMBERS: 'phone_bill_splitter_members_v1',
  BILLS: 'phone_bill_splitter_bills_v2',
  BILLS_V1: 'phone_bill_splitter_bills_v1',
};

export const loadMembers = (): Member[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(DEFAULT_MEMBERS));
      return DEFAULT_MEMBERS;
    }
    const parsed = JSON.parse(raw) as Member[];
    return parsed.length > 0 ? parsed : DEFAULT_MEMBERS;
  } catch {
    return DEFAULT_MEMBERS;
  }
};

export const saveMembers = (members: Member[]): void => {
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
};

function deriveBillStatus(bill: BillRecord): BillRecord['status'] {
  const paidCount = bill.splits.filter((s) => s.paid).length;
  if (paidCount === 0) return 'unpaid';
  if (paidCount === bill.splits.length) return 'paid';
  return 'partially_paid';
}

function migrateBillStatus(bill: BillRecord): BillRecord {
  const status = deriveBillStatus(bill);
  return { ...bill, status };
}

export const loadBills = (): BillRecord[] => {
  try {
    let raw = localStorage.getItem(STORAGE_KEYS.BILLS);
    if (!raw) raw = localStorage.getItem(STORAGE_KEYS.BILLS_V1);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BillRecord[];
    const migrated = parsed.map(migrateBillStatus);
    const needsSave = migrated.some((m, i) => m.status !== parsed[i].status);
    if (needsSave) saveBills(migrated);
    return migrated;
  } catch {
    return [];
  }
};

export const saveBills = (bills: BillRecord[]): void => {
  localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
};
