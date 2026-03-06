import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loadBills, loadMembers, saveBills, saveMembers } from '../services/storage';
import type { BillRecord, BillStatus, Member } from '../types/billing';

interface AppStateValue {
  members: Member[];
  bills: BillRecord[];
  setMembers: (next: Member[] | ((prev: Member[]) => Member[])) => void;
  upsertBills: (next: BillRecord[] | ((prev: BillRecord[]) => BillRecord[])) => void;
  onSaveMembers: (next: Member[]) => void;
  onSaveBill: (bill: BillRecord) => void;
  onDeleteBill: (billId: string) => void;
  onMarkMonthPaid: (billId: string) => void;
  onToggleSplitPaid: (billId: string, memberId: string, paid: boolean, markedPaidBy?: string) => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [members, setMembersState] = useState<Member[]>(() => loadMembers());
  const [bills, setBillsState] = useState<BillRecord[]>(() => loadBills());

  const upsertBills = useCallback((next: BillRecord[] | ((prev: BillRecord[]) => BillRecord[])) => {
    setBillsState((prev) => {
      const nextList = typeof next === 'function' ? next(prev) : next;
      saveBills(nextList);
      return nextList;
    });
  }, []);

  const onSaveMembers = useCallback((next: Member[]) => {
    setMembersState(next);
    saveMembers(next);
  }, []);

  const onSaveBill = useCallback(
    (bill: BillRecord) => {
      upsertBills((prev) => [bill, ...prev]);
    },
    [upsertBills]
  );

  const onDeleteBill = useCallback(
    (billId: string) => {
      upsertBills((prev) => {
        const target = prev.find((b) => b.id === billId);
        if (!target) return prev;
        if (!window.confirm(`Delete ${target.billingPeriod}? This cannot be undone.`)) return prev;
        return prev.filter((b) => b.id !== billId);
      });
    },
    [upsertBills]
  );

  const onMarkMonthPaid = useCallback(
    (billId: string) => {
      upsertBills((prev) =>
        prev.map((bill) => {
          if (bill.id !== billId) return bill;
          return {
            ...bill,
            status: 'paid' as BillStatus,
            updatedAt: new Date().toISOString(),
            splits: bill.splits.map((split) => ({
              ...split,
              paid: true,
              paidDate: new Date().toISOString(),
              markedPaidAt: new Date().toISOString(),
            })),
          };
        })
      );
    },
    [upsertBills]
  );

  const onToggleSplitPaid = useCallback(
    (billId: string, memberId: string, paid: boolean, markedPaidBy?: string) => {
      upsertBills((prev) =>
        prev.map((bill) => {
          if (bill.id !== billId) return bill;
          const allPaidAfter = bill.splits
            .map((s) => (s.memberId === memberId ? paid : s.paid))
            .every(Boolean);
          return {
            ...bill,
            ...(allPaidAfter ? { status: 'paid' as BillStatus } : {}),
            updatedAt: new Date().toISOString(),
            splits: bill.splits.map((split) =>
              split.memberId === memberId
                ? {
                    ...split,
                    paid,
                    paidDate: paid ? new Date().toISOString() : undefined,
                    markedPaidAt: paid ? new Date().toISOString() : undefined,
                    markedPaidBy: paid ? markedPaidBy : undefined,
                  }
                : split
            ),
          };
        })
      );
    },
    [upsertBills]
  );

  const value = useMemo(
    () => ({
      members,
      bills,
      setMembers: setMembersState,
      upsertBills,
      onSaveMembers,
      onSaveBill,
      onDeleteBill,
      onMarkMonthPaid,
      onToggleSplitPaid,
    }),
    [
      members,
      bills,
      onSaveMembers,
      onSaveBill,
      onDeleteBill,
      onMarkMonthPaid,
      onToggleSplitPaid,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
