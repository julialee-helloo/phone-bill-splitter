import type { BillSplit, Member } from '../types/billing';

interface SplitInput {
  members: Member[];
  billTotal: number;
  effectiveIncludedDataGb: number;
  overageTotal: number;
  memberUsageGb: Record<string, number>;
  memberSpecialCharges: Record<string, number>;
}

interface SplitResult {
  splits: BillSplit[];
  perPersonAllowanceGb: number;
  sharedNonOverage: number;
}

const round2 = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const reconcileRounded = (rawValues: number[], targetTotal: number): number[] => {
  if (rawValues.length === 0) return [];

  const rounded = rawValues.map((value) => round2(value));
  const target = round2(targetTotal);
  const current = round2(rounded.reduce((sum, value) => sum + value, 0));
  const diffCents = Math.round((target - current) * 100);
  if (diffCents === 0) return rounded;

  const residuals = rawValues
    .map((raw, index) => ({ index, residual: raw - rounded[index] }))
    .sort((a, b) => (diffCents > 0 ? b.residual - a.residual : a.residual - b.residual));

  const step = diffCents > 0 ? 0.01 : -0.01;
  const loops = Math.abs(diffCents);
  for (let i = 0; i < loops; i += 1) {
    const idx = residuals[i % residuals.length].index;
    rounded[idx] = round2(rounded[idx] + step);
  }

  return rounded;
};

export const calculateSplit = ({
  members,
  billTotal,
  effectiveIncludedDataGb,
  overageTotal,
  memberUsageGb,
  memberSpecialCharges,
}: SplitInput): SplitResult => {
  const memberCount = members.length || 1;
  const perPersonAllowanceGb = effectiveIncludedDataGb / memberCount;

  const specialByMember = members.map((member) => round2(memberSpecialCharges[member.id] || 0));
  const totalSpecial = round2(specialByMember.reduce((sum, value) => sum + value, 0));
  const normalizedOverageTotal = round2(Math.max(0, overageTotal));

  let sharedNonOverage = round2(billTotal - normalizedOverageTotal - totalSpecial);
  if (sharedNonOverage < 0) sharedNonOverage = 0;

  const rawShared = members.map(() => sharedNonOverage / memberCount);
  const sharedByMember = reconcileRounded(rawShared, sharedNonOverage);

  const excessByMember = members.map((member) =>
    Math.max(0, (memberUsageGb[member.id] || 0) - perPersonAllowanceGb)
  );
  const totalExcess = excessByMember.reduce((sum, value) => sum + value, 0);

  const rawOverage = members.map((_, index) => {
    if (totalExcess <= 0 || normalizedOverageTotal <= 0) return 0;
    return (excessByMember[index] / totalExcess) * normalizedOverageTotal;
  });
  const overageByMember = reconcileRounded(rawOverage, normalizedOverageTotal);

  const rawTotals = members.map((_, index) => {
    return specialByMember[index] + sharedByMember[index] + overageByMember[index];
  });
  const finalTotals = reconcileRounded(rawTotals, billTotal);

  const splits: BillSplit[] = members.map((member, index) => ({
    memberId: member.id,
    memberName: member.name,
    lineSpecialCharges: specialByMember[index],
    sharedBaselineAmount: sharedByMember[index],
    overageAmount: overageByMember[index],
    totalAmount: finalTotals[index],
    paid: false,
  }));

  return {
    splits,
    perPersonAllowanceGb,
    sharedNonOverage,
  };
};
