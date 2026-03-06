import type { BillRecord, BillStatus, Member, MemberDebtSummary, MonthlyBillGroup } from '../types/billing';

/** Derive status from splits (all paid / some paid / none paid). */
export function getBillStatus(bill: BillRecord): BillStatus {
  const paidCount = bill.splits.filter((s) => s.paid).length;
  if (paidCount === 0) return 'unpaid';
  if (paidCount === bill.splits.length) return 'paid';
  return 'partially_paid';
}

/** All bills sorted by month descending. */
export function getAllBillsSorted(bills: BillRecord[]): BillRecord[] {
  return [...bills].sort((a, b) => b.billingMonth.localeCompare(a.billingMonth));
}

/** Bills with unpaid or partially paid status (for Outstanding page). */
export function getOutstandingBills(bills: BillRecord[]): BillRecord[] {
  return getAllBillsSorted(bills).filter((b) => {
    const s = getBillStatus(b);
    return s === 'unpaid' || s === 'partially_paid';
  });
}

/** Bills that are fully paid (for Paid page). */
export function getPaidBills(bills: BillRecord[]): BillRecord[] {
  return getAllBillsSorted(bills).filter((b) => getBillStatus(b) === 'paid');
}

const round2 = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

export const groupBillsByMonth = (bills: BillRecord[]): MonthlyBillGroup[] => {
  const grouped = new Map<string, BillRecord[]>();

  for (const bill of bills) {
    const existing = grouped.get(bill.billingMonth);
    if (existing) {
      existing.push(bill);
    } else {
      grouped.set(bill.billingMonth, [bill]);
    }
  }

  return Array.from(grouped.entries())
    .map(([billingMonth, monthBills]) => {
      const sortedBills = [...monthBills].sort((a, b) => b.billDate.localeCompare(a.billDate));
      const totalAmount = round2(sortedBills.reduce((sum, bill) => sum + bill.billTotal, 0));
      const unpaidAmount = round2(
        sortedBills.reduce((sum, bill) => {
          const billUnpaid = bill.splits
            .filter((split) => !split.paid)
            .reduce((splitSum, split) => splitSum + split.totalAmount, 0);
          return sum + billUnpaid;
        }, 0)
      );
      const unpaidBillCount = sortedBills.filter((bill) => !bill.splits.every((split) => split.paid))
        .length;

      return {
        billingMonth,
        bills: sortedBills,
        totalAmount,
        unpaidAmount,
        unpaidBillCount,
      };
    })
    .sort((a, b) => b.billingMonth.localeCompare(a.billingMonth));
};

export const getMemberDebtSummaries = (
  members: Member[],
  bills: BillRecord[]
): MemberDebtSummary[] => {
  const summaries = members.map((member) => {
    const items = bills
      .map((bill) => {
        const split = bill.splits.find((candidate) => candidate.memberId === member.id);
        if (!split) return null;
        return {
          billId: bill.id,
          billingPeriod: bill.billingPeriod,
          billingMonth: bill.billingMonth,
          amount: split.totalAmount,
          paid: split.paid,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const totalOwed = round2(items.reduce((sum, item) => sum + item.amount, 0));
    const totalPaid = round2(items.filter((item) => item.paid).reduce((sum, item) => sum + item.amount, 0));
    const balance = round2(totalOwed - totalPaid);
    const unpaidMonths = items.filter((item) => !item.paid).length;

    return {
      memberId: member.id,
      memberName: member.name,
      totalOwed,
      totalPaid,
      balance,
      unpaidMonths,
      items,
    };
  });

  return summaries.sort((a, b) => b.balance - a.balance);
};
