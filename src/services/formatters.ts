export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

/** For primary amounts: includes "USD" suffix per fintech clarity guidelines. */
export const formatCurrencyWithSuffix = (amount: number): string => {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} USD`;
};

export const formatGb = (value: number): string => `${value.toFixed(2)} GB`;

export const normalizePhoneDigits = (value: string): string => value.replace(/\D/g, '');

export const prettyPhone = (value: string): string => {
  const digits = normalizePhoneDigits(value);
  if (digits.length !== 10) return value;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
};

export const monthLabelFromKey = (billingMonth: string): string => {
  const [year, month] = billingMonth.split('-');
  if (!year || !month) return billingMonth;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

/** Extracts the gist of a special charge description for display. Preserves amount, strips dates and boilerplate. */
export function summarizeChargeDescription(raw: string): string {
  const amountMatch = raw.match(/(\([+\-]?\$[0-9,]+\.\d{2}\))\s*$/);
  const amountPart = amountMatch ? amountMatch[1] : '';
  let rest = raw.replace(/\s*\([+\-]?\$[0-9,]+\.\d{2}\)\s*$/, '').trim();

  // Strip date ranges: "Apr 28 - May 18", "May 19 - May 27"
  rest = rest.replace(/\w{3}\s+\d{1,2}\s*-\s*\w{3}\s+\d{1,2}/g, '');

  // Strip "w/" or "with" when followed by dates or at end
  rest = rest.replace(/\s*w\/\s*/gi, ' ').replace(/\s+with\s+$/gi, '');

  // Shorten common AT&T boilerplate
  rest = rest.replace(/Access for Smartphone 4G LTE/gi, 'Smartphone');
  rest = rest.replace(/Credit for Access for Smartphone/gi, 'Credit: Smartphone');
  rest = rest.replace(/Credit for\s+/gi, 'Credit: ');
  rest = rest.replace(/Access for\s+/gi, '');

  rest = rest.replace(/\s+/g, ' ').trim();
  if (!rest && amountPart) {
    const beforeAmount = raw.replace(/\s*\([+\-]?\$[0-9,]+\.\d{2}\)\s*$/, '').trim();
    return (beforeAmount.slice(0, 40) + (beforeAmount.length > 40 ? '…' : '')) + ' ' + amountPart;
  }
  const result = rest + (amountPart ? ' ' + amountPart : '');
  return result.length > 60 ? result.slice(0, 57) + '…' : result;
}
