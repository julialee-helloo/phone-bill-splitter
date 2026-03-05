import { calculateSplit } from './calculateSplit';
import { normalizePhoneDigits } from './formatters';
import type { BillRecord, Member, ParsedBill } from '../types/billing';

const round2 = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const parseDateValue = (value: string | null): string => {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
};

const firstNameKey = (value: string): string => {
  return value.trim().toLowerCase().split(' ')[0] ?? value.trim().toLowerCase();
};

export const buildDefaultLineMapping = (
  parsedBill: ParsedBill,
  members: Member[]
): Record<number, string> => {
  const mapping: Record<number, string> = {};
  const usedMemberIds = new Set<string>();

  for (let i = 0; i < parsedBill.lineItems.length; i += 1) {
    const line = parsedBill.lineItems[i];
    const matchedByPhone = members.find(
      (member) =>
        normalizePhoneDigits(member.phoneNumber) &&
        normalizePhoneDigits(member.phoneNumber) === normalizePhoneDigits(line.phoneNumber)
    );
    if (matchedByPhone && !usedMemberIds.has(matchedByPhone.id)) {
      mapping[i] = matchedByPhone.id;
      usedMemberIds.add(matchedByPhone.id);
    }
  }

  for (let i = 0; i < parsedBill.lineItems.length; i += 1) {
    if (mapping[i]) continue;
    const line = parsedBill.lineItems[i];
    const key = firstNameKey(line.parsedName);
    const matchedByName = members.find(
      (member) => firstNameKey(member.name) === key && !usedMemberIds.has(member.id)
    );
    if (matchedByName) {
      mapping[i] = matchedByName.id;
      usedMemberIds.add(matchedByName.id);
    }
  }

  for (let i = 0; i < parsedBill.lineItems.length; i += 1) {
    if (mapping[i]) continue;
    const fallback = members.find((member) => !usedMemberIds.has(member.id));
    if (fallback) {
      mapping[i] = fallback.id;
      usedMemberIds.add(fallback.id);
    }
  }

  return mapping;
};

export const buildBillRecordFromParsed = (params: {
  parsedBill: ParsedBill;
  fileName: string;
  members: Member[];
  mapping: Record<number, string>;
}): BillRecord => {
  const { parsedBill, fileName, members, mapping } = params;
  const nowIso = new Date().toISOString();
  const billDate = parseDateValue(parsedBill.billDate);
  const dueDate = parseDateValue(parsedBill.dueDate);
  const billingMonth = billDate.slice(0, 7);
  const billingPeriod =
    parsedBill.billingPeriod ??
    new Date(billDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const memberUsageGb: Record<string, number> = {};
  const memberSpecialCharges: Record<string, number> = {};
  const memberSpecialChargeDescriptions: Record<string, string[]> = {};
  const memberPhone: Record<string, string> = {};
  const memberLineTotal: Record<string, number> = {};

  for (const member of members) {
    memberUsageGb[member.id] = 0;
    memberSpecialCharges[member.id] = 0;
    memberSpecialChargeDescriptions[member.id] = [];
    memberPhone[member.id] = normalizePhoneDigits(member.phoneNumber);
    memberLineTotal[member.id] = 0;
  }

  parsedBill.lineItems.forEach((line, index) => {
    const memberId = mapping[index];
    if (!memberId) return;
    memberUsageGb[memberId] = round2(memberUsageGb[memberId] + line.dataUsedGb);
    memberSpecialCharges[memberId] = round2(memberSpecialCharges[memberId] + line.specialCharges);
    if (line.specialChargeDescriptions?.length) {
      memberSpecialChargeDescriptions[memberId].push(...line.specialChargeDescriptions);
    }
    if (!memberPhone[memberId]) memberPhone[memberId] = normalizePhoneDigits(line.phoneNumber);
    memberLineTotal[memberId] = round2(memberLineTotal[memberId] + line.lineTotal);
  });

  const lineTotalsSum = round2(parsedBill.lineItems.reduce((sum, line) => sum + line.lineTotal, 0));
  const fallbackBillTotal =
    parsedBill.sharedGroupTotal !== null
      ? round2(parsedBill.sharedGroupTotal + lineTotalsSum)
      : lineTotalsSum;
  const billTotal = round2(parsedBill.billTotal ?? fallbackBillTotal);

  const sharedGroupTotal =
    parsedBill.sharedGroupTotal !== null
      ? round2(parsedBill.sharedGroupTotal)
      : round2(Math.max(0, billTotal - lineTotalsSum));

  const includedDataGb = parsedBill.includedDataGb ?? 35;
  const effectiveIncludedDataGb = parsedBill.effectiveIncludedDataGb ?? includedDataGb;

  const { splits, perPersonAllowanceGb, sharedNonOverage } = calculateSplit({
    members,
    billTotal,
    effectiveIncludedDataGb,
    overageTotal: parsedBill.overageTotal,
    memberUsageGb,
    memberSpecialCharges,
  });

  const memberUsages = members.map((member) => {
    const dataUsedGb = memberUsageGb[member.id] || 0;
    const excessGb = Math.max(0, dataUsedGb - perPersonAllowanceGb);
    return {
      memberId: member.id,
      phoneNumber: memberPhone[member.id] || '',
      dataUsedGb: round2(dataUsedGb),
      excessGb: round2(excessGb),
      lineTotal: round2(memberLineTotal[member.id] || 0),
    };
  });

  return {
    id: crypto.randomUUID(),
    fileName,
    createdAt: nowIso,
    updatedAt: nowIso,
    billDate,
    dueDate,
    billingPeriod,
    billingMonth,
    billTotal,
    sharedGroupTotal,
    sharedNonOverage,
    includedDataGb,
    rolloverDataGb: parsedBill.rolloverDataGb,
    effectiveIncludedDataGb,
    perPersonAllowanceGb,
    overageGb: parsedBill.overageGb,
    overageRate: parsedBill.overageRate,
    overageTotal: parsedBill.overageTotal,
    parserWarnings: parsedBill.warnings,
    memberUsages,
    splits,
    status: 'unpaid',
    memberSpecialChargeDescriptions,
  };
};
