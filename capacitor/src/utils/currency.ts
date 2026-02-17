import { CurrencyCode } from '../models/types';

interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  symbolBefore: boolean;
  thousandsSep: string;
  decimalSep: string;
  decimals: number;
}

const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  EUR: { code: 'EUR', symbol: '\u20AC', name: 'Euro', symbolBefore: false, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  GBP: { code: 'GBP', symbol: '\u00A3', name: 'British Pound', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  JPY: { code: 'JPY', symbol: '\u00A5', name: 'Japanese Yen', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 0 },
  CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', symbolBefore: true, thousandsSep: "'", decimalSep: '.', decimals: 2 },
  CNY: { code: 'CNY', symbol: '\u00A5', name: 'Chinese Yuan', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  INR: { code: 'INR', symbol: '\u20B9', name: 'Indian Rupee', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  MXN: { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', symbolBefore: true, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  KRW: { code: 'KRW', symbol: '\u20A9', name: 'South Korean Won', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 0 },
  SEK: { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', symbolBefore: false, thousandsSep: ' ', decimalSep: ',', decimals: 2 },
  NOK: { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', symbolBefore: false, thousandsSep: ' ', decimalSep: ',', decimals: 2 },
  DKK: { code: 'DKK', symbol: 'kr', name: 'Danish Krone', symbolBefore: false, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  NZD: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  HKD: { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  COP: { code: 'COP', symbol: 'COL$', name: 'Colombian Peso', symbolBefore: true, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  ARS: { code: 'ARS', symbol: 'AR$', name: 'Argentine Peso', symbolBefore: true, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  CLP: { code: 'CLP', symbol: 'CL$', name: 'Chilean Peso', symbolBefore: true, thousandsSep: '.', decimalSep: ',', decimals: 0 },
  PEN: { code: 'PEN', symbol: 'S/', name: 'Peruvian Sol', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  PHP: { code: 'PHP', symbol: '\u20B1', name: 'Philippine Peso', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  THB: { code: 'THB', symbol: '\u0E3F', name: 'Thai Baht', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  TWD: { code: 'TWD', symbol: 'NT$', name: 'New Taiwan Dollar', symbolBefore: true, thousandsSep: ',', decimalSep: '.', decimals: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand', symbolBefore: true, thousandsSep: ' ', decimalSep: '.', decimals: 2 },
  TRY: { code: 'TRY', symbol: '\u20BA', name: 'Turkish Lira', symbolBefore: true, thousandsSep: '.', decimalSep: ',', decimals: 2 },
  PLN: { code: 'PLN', symbol: 'z\u0142', name: 'Polish Zloty', symbolBefore: false, thousandsSep: ' ', decimalSep: ',', decimals: 2 },
};

export function getCurrencyList(): CurrencyInfo[] {
  return Object.values(CURRENCIES);
}

export function getCurrencyInfo(code: CurrencyCode): CurrencyInfo {
  return CURRENCIES[code];
}

/**
 * Convert cents integer to display string with currency formatting.
 * Amounts stored as cents (integer) to avoid floating-point issues.
 */
export function formatMoney(cents: number, code: CurrencyCode): string {
  const info = CURRENCIES[code];
  const isNeg = cents < 0;
  const absCents = Math.abs(cents);

  let mainPart: string;
  if (info.decimals === 0) {
    // JPY, KRW, CLP — no decimals
    mainPart = formatWithThousands(Math.round(absCents / 100).toString(), info.thousandsSep);
  } else {
    const whole = Math.floor(absCents / 100);
    const frac = (absCents % 100).toString().padStart(2, '0');
    mainPart = formatWithThousands(whole.toString(), info.thousandsSep) + info.decimalSep + frac;
  }

  const sign = isNeg ? '-' : '';
  if (info.symbolBefore) {
    return sign + info.symbol + mainPart;
  }
  return sign + mainPart + ' ' + info.symbol;
}

function formatWithThousands(numStr: string, sep: string): string {
  const parts: string[] = [];
  let i = numStr.length;
  while (i > 0) {
    const start = Math.max(0, i - 3);
    parts.unshift(numStr.slice(start, i));
    i = start;
  }
  return parts.join(sep);
}

/**
 * Parse a user-entered amount string to cents (integer).
 * Handles various decimal separators.
 * Returns NaN if invalid.
 */
export function parseMoney(input: string, code: CurrencyCode): number {
  const info = CURRENCIES[code];
  // Strip currency symbols and whitespace
  let cleaned = input.replace(/[^0-9.,\-]/g, '').trim();
  if (!cleaned) return NaN;

  // Normalize: replace thousands separator, then decimal separator
  if (info.decimalSep === ',') {
    // e.g. EUR: 1.234,56 → remove '.', replace ',' with '.'
    cleaned = cleaned.replace(new RegExp('\\' + info.thousandsSep, 'g'), '');
    cleaned = cleaned.replace(',', '.');
  } else {
    // e.g. USD: 1,234.56 → remove ','
    cleaned = cleaned.replace(new RegExp('\\' + info.thousandsSep, 'g'), '');
  }

  const num = parseFloat(cleaned);
  if (isNaN(num)) return NaN;
  if (info.decimals === 0) {
    return Math.round(num * 100); // still store as "cents" for uniformity
  }
  return Math.round(num * 100);
}

/** Max amount in cents: 999,999,999.99 */
export const MAX_AMOUNT_CENTS = 99999999999;
