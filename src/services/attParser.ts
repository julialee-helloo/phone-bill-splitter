import * as pdfjsLib from 'pdfjs-dist';
import type { ParsedBill, ParsedLineItem } from '../types/billing';

// Worker from public folder — use .js (matches working phone-bill-splitter)
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

interface ExtractedPdfText {
  lines: string[];
  rawText: string;
  flatText: string;
}

const round2 = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const parseMoney = (value: string): number => {
  return Number(value.replace(/[$,]/g, '').trim());
};

const normalizeName = (value: string): string => {
  return value.replace(/\s+/g, ' ').trim().toUpperCase();
};

const titleCaseFirstName = (value: string): string => {
  const first = value.replace(/\s+/g, ' ').trim().split(' ')[0] || value;
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
};

const digitsOnly = (value: string): string => value.replace(/\D/g, '');

const escapeRegExp = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const buildPageLines = (items: Array<{ str: string; transform: number[] }>): string[] => {
  const sorted = items
    .filter((item) => item?.str && item.str.trim())
    .sort((a, b) => {
      const yDiff = b.transform[5] - a.transform[5];
      if (Math.abs(yDiff) > 2) return yDiff;
      return a.transform[4] - b.transform[4];
    });

  const rows: Array<{ y: number; parts: string[] }> = [];
  for (const item of sorted) {
    const y = item.transform[5];
    const last = rows[rows.length - 1];
    if (!last || Math.abs(last.y - y) > 2) {
      rows.push({ y, parts: [item.str] });
    } else {
      last.parts.push(item.str);
    }
  }

  return rows
    .map((row) => row.parts.join(' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
};

const extractTextFromPdf = async (file: File): Promise<ExtractedPdfText> => {
  const bytes = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  const allLines: string[] = [];

  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
    const page = await pdf.getPage(pageNo);
    const text = await page.getTextContent();
    allLines.push(...buildPageLines(text.items as Array<{ str: string; transform: number[] }>));
  }

  const lines = allLines.map((line) => line.trim()).filter(Boolean);
  const rawText = lines.join('\n');
  const flatText = lines.join(' ').replace(/\s+/g, ' ').trim();
  return { lines, rawText, flatText };
};

const parseBillTotal = (flatText: string): number | null => {
  const totalDueMatch = flatText.match(/Total due\s+\$([0-9,]+\.\d{2})/i);
  if (totalDueMatch) return parseMoney(totalDueMatch[1]);
  const wirelessMatch = flatText.match(/Total for Wireless\s+\$([0-9,]+\.\d{2})/i);
  return wirelessMatch ? parseMoney(wirelessMatch[1]) : null;
};

const parseSharedGroupTotal = (flatText: string): number | null => {
  const regex = /Total for Group\s+\d+\s+\$([0-9,]+\.\d{2})/gi;
  let match = regex.exec(flatText);
  let total = 0;
  let count = 0;

  while (match) {
    total += parseMoney(match[1]);
    count += 1;
    match = regex.exec(flatText);
  }

  return count > 0 ? round2(total) : null;
};

/**
 * AT&T bills overage in 1 GB increments: each additional GB (or fraction) adds the full per-GB rate.
 * e.g. 2.99 GB over @ $15/GB = 3 × $15 = $45 (not 2.99 × $15 = $44.85).
 */
const parseOverage = (flatText: string): { overageGb: number; overageRate: number; overageTotal: number } => {
  const explicit = flatText.match(
    /Overage:\s*([0-9]+(?:\.[0-9]+)?)\s*GB\s*at\s*\$([0-9]+(?:\.[0-9]+)?)\s*per\s*GB/i
  );
  if (explicit) {
    const overageGb = Number(explicit[1]);
    const overageRate = Number(explicit[2]);
    const chargedGb = Math.ceil(overageGb);
    return {
      overageGb,
      overageRate,
      overageTotal: round2(chargedGb * overageRate),
    };
  }

  const fallback = flatText.match(/Overage\s+([0-9]+(?:\.[0-9]+)?)/i);
  const overageGb = fallback ? Number(fallback[1]) : 0;
  const overageRate = 15;
  const chargedGb = Math.ceil(overageGb);
  return {
    overageGb,
    overageRate,
    overageTotal: round2(chargedGb * overageRate),
  };
};

const parseIncludedData = (flatText: string): number | null => {
  const included = flatText.match(/Included in plan\s+([0-9]+(?:\.[0-9]+)?)/i);
  if (included) return Number(included[1]);
  const mobileShare = flatText.match(/Mobile Share Value\s+([0-9]+(?:\.[0-9]+)?)GB/i);
  return mobileShare ? Number(mobileShare[1]) : null;
};

const parseRolloverData = (flatText: string): number => {
  const rollover = flatText.match(/Rollover available[^:]*:\s*([0-9]+(?:\.[0-9]+)?)GB/i);
  return rollover ? Number(rollover[1]) : 0;
};

const parseDateString = (flatText: string, pattern: RegExp): string | null => {
  const match = flatText.match(pattern);
  return match ? match[1] : null;
};

const parseBillingPeriod = (flatText: string): string | null => {
  const summary = flatText.match(/Shared usage summary\s*\(([^)]+)\)/i);
  if (summary) return summary[1].trim();
  const activity = flatText.match(/Activity since last bill\s+([A-Za-z]{3,}\s+\d{1,2}\s*-\s*[A-Za-z]{3,}\s+\d{1,2})/i);
  return activity ? activity[1].trim() : null;
};

const parsePhoneNames = (flatText: string): Map<string, string> => {
  const phoneToName = new Map<string, string>();

  const fromSections = /Phone,\s*(\d{3}\.\d{3}\.\d{4})\s+([A-Z][A-Z .'-]+?)\s+Monthly charges/gi;
  let match = fromSections.exec(flatText);
  while (match) {
    phoneToName.set(match[1], match[2].trim());
    match = fromSections.exec(flatText);
  }

  const fromUsageRows =
    /(\d{3}\.\d{3}\.\d{4})\s+([A-Z][A-Z .'-]+?)\s+([0-9]+(?:\.[0-9]+)?)\s+\d+\s+[0-9,]+/g;
  match = fromUsageRows.exec(flatText);
  while (match) {
    if (!phoneToName.has(match[1])) {
      phoneToName.set(match[1], match[2].trim());
    }
    match = fromUsageRows.exec(flatText);
  }

  return phoneToName;
};

const parseLineTotals = (flatText: string): Map<string, number> => {
  const lineTotals = new Map<string, number>();
  const regex = /Total for\s+(\d{3}\.\d{3}\.\d{4})\s+\$([0-9,]+\.\d{2})/g;
  let match = regex.exec(flatText);
  while (match) {
    lineTotals.set(match[1], parseMoney(match[2]));
    match = regex.exec(flatText);
  }
  return lineTotals;
};

const parseUsageByName = (lines: string[], knownFullNames: Set<string>): Map<string, number> => {
  const usage = new Map<string, number>();

  for (const line of lines) {
    const plainMatch = line.match(/^([A-Z][A-Z .'-]+?)\s+([0-9]+(?:\.[0-9]+)?)\s+\d+\s+[0-9,]+$/);
    if (plainMatch) {
      const normalized = normalizeName(plainMatch[1]);
      if (knownFullNames.has(normalized)) {
        usage.set(normalized, Number(plainMatch[2]));
      }
    }

    const phonePrefixedMatch = line.match(
      /^\d{3}\.\d{3}\.\d{4}\s+([A-Z][A-Z .'-]+?)\s+([0-9]+(?:\.[0-9]+)?)\s+\d+\s+[0-9,]+$/
    );
    if (phonePrefixedMatch) {
      const normalized = normalizeName(phonePrefixedMatch[1]);
      if (knownFullNames.has(normalized)) {
        usage.set(normalized, Number(phonePrefixedMatch[2]));
      }
    }
  }

  return usage;
};

/**
 * Extract this phone's section using positions so we never include another line's block.
 * Section runs from "Phone, {phone}" to whichever comes first: next "Phone, XXX" or "Total for {phone} $".
 */
function extractSectionForPhone(rawText: string, phoneNumber: string): string {
  const digits = digitsOnly(phoneNumber);
  if (digits.length !== 10) return '';

  const dotted = `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  const phoneAlt = `(?:${escapeRegExp(dotted)}|${digits})`;

  const startRe = new RegExp(`Phone,\\s*${phoneAlt}`, 'i');
  const startMatch = rawText.match(startRe);
  if (!startMatch) return '';

  const startIdx = rawText.indexOf(startMatch[0]);
  const afterStart = startIdx + startMatch[0].length;

  const nextPhoneRe = /Phone,\s*\d{3}\.?\d{3}\.?\d{4}/gi;
  nextPhoneRe.lastIndex = afterStart;
  const nextPhoneMatch = nextPhoneRe.exec(rawText);
  const nextPhoneIdx = nextPhoneMatch ? nextPhoneMatch.index : rawText.length;

  const totalForRe = new RegExp(`Total\\s+for\\s+${phoneAlt}\\s+\\$`, 'gi');
  totalForRe.lastIndex = afterStart;
  const totalForMatch = totalForRe.exec(rawText);
  const totalForIdx = totalForMatch ? totalForMatch.index : rawText.length;

  const endIdx = Math.min(nextPhoneIdx, totalForIdx);
  return rawText.slice(afterStart, endIdx);
}

const parseSpecialChargesForPhone = (
  rawText: string,
  phoneNumber: string
): { total: number; descriptions: string[] } => {
  const section = extractSectionForPhone(rawText, phoneNumber);
  if (!section) return { total: 0, descriptions: [] };

  const activityMatch = section.match(
    /Activity\s+since\s+last\s+bill([\s\S]*?)(?:Monthly\s+charges|Company\s+fees|Government\s+fees|Total\s+for|$)/i
  );
  if (!activityMatch) return { total: 0, descriptions: [] };

  const activityBlock = activityMatch[1];
  // Match both positive ($X.XX) and negative (-$X.XX) amounts.
  // Credits like "-$3.50" appear in the raw text as "description -$3.50 < note",
  // so we need -? before \$ to capture them correctly.
  const chargeRegex = /(?:\d+\.\s*)?([A-Za-z][A-Za-z0-9 &'()./\-]+?)\s+(-?\$[0-9,]+\.\d{2})/g;
  const seen = new Set<string>();
  const descriptions: string[] = [];
  let total = 0;
  let match = chargeRegex.exec(activityBlock);
  while (match) {
    const description = match[1].replace(/\s+/g, ' ').trim();
    // parseMoney strips "$" and "," so "-$3.50" → -3.50
    const amount = parseMoney(match[2]);
    const normalizedDescription = description.toLowerCase();
    if (
      amount !== 0 &&  // skip $0.00 items (e.g. Roam North America promos)
      normalizedDescription !== 'activity since last bill' &&
      normalizedDescription !== 'monthly charges' &&
      !normalizedDescription.startsWith('total for') &&
      !normalizedDescription.startsWith('page:') &&
      !normalizedDescription.startsWith('issue date:') &&
      !normalizedDescription.startsWith('account number:')
    ) {
      const key = `${description}|${amount}`;
      if (!seen.has(key)) {
        seen.add(key);
        // Include amount in description so the UI "What" column shows the sign/value
        const sign = amount > 0 ? '+' : '';
        descriptions.push(`${description} (${sign}$${Math.abs(amount).toFixed(2)})`);
        total += amount;  // sum includes negatives (credits offset charges)
      }
    }
    match = chargeRegex.exec(activityBlock);
  }

  return {
    total: round2(total),
    descriptions,
  };
};

const parseLines = (extracted: ExtractedPdfText): ParsedLineItem[] => {
  const { lines, rawText, flatText } = extracted;
  const phoneToName = parsePhoneNames(flatText);
  const lineTotals = parseLineTotals(flatText);
  const knownNames = new Set(Array.from(phoneToName.values()).map((name) => normalizeName(name)));
  const usageByName = parseUsageByName(lines, knownNames);

  const parsedLines: ParsedLineItem[] = [];
  for (const [phoneNumber, lineTotal] of lineTotals.entries()) {
    const parsedName = phoneToName.get(phoneNumber) ?? phoneNumber;
    const normalizedName = normalizeName(parsedName);
    const usageGb = usageByName.get(normalizedName) ?? 0;
    const specials = parseSpecialChargesForPhone(rawText, phoneNumber);

    parsedLines.push({
      parsedName: titleCaseFirstName(parsedName),
      phoneNumber: digitsOnly(phoneNumber),
      dataUsedGb: usageGb,
      lineTotal,
      specialCharges: specials.total,
      specialChargeDescriptions: specials.descriptions,
    });
  }

  return parsedLines;
};

export const parseAttBillFromFile = async (file: File): Promise<ParsedBill> => {
  const extracted = await extractTextFromPdf(file);
  const { flatText } = extracted;

  const billDate =
    parseDateString(flatText, /Issue Date:\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i) ??
    new Date().toISOString();
  const dueDate = parseDateString(
    flatText,
    /AutoPay.*?scheduled for[:\s]+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i
  );
  const billingPeriod = parseBillingPeriod(flatText);
  const billTotal = parseBillTotal(flatText);
  const sharedGroupTotal = parseSharedGroupTotal(flatText);
  const includedDataGb = parseIncludedData(flatText);
  const rolloverDataGb = parseRolloverData(flatText);
  const effectiveIncludedDataGb =
    includedDataGb !== null ? round2(includedDataGb + rolloverDataGb) : null;
  const overage = parseOverage(flatText);
  const lineItems = parseLines(extracted);

  const warnings: string[] = [];
  if (lineItems.length === 0) warnings.push('No line totals were detected in this bill.');
  if (lineItems.length !== 7) warnings.push(`Detected ${lineItems.length} lines. Expected 7.`);
  if (billTotal === null) warnings.push('Bill total could not be found.');
  if (sharedGroupTotal === null) warnings.push('Shared group total could not be found.');
  if (includedDataGb === null) warnings.push('Included data amount could not be found.');
  if (lineItems.some((line) => line.dataUsedGb <= 0)) {
    warnings.push('Some members have missing/zero usage values and may need manual review.');
  }

  return {
    billTotal,
    billDate,
    dueDate,
    billingPeriod,
    includedDataGb,
    rolloverDataGb,
    effectiveIncludedDataGb,
    overageGb: overage.overageGb,
    overageRate: overage.overageRate,
    overageTotal: overage.overageTotal,
    sharedGroupTotal,
    lineItems,
    warnings,
  };
};
