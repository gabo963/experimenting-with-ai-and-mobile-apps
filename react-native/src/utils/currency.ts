import { CurrencyCode } from '../types';

interface CurrencyConfig {
  symbol: string;
  symbolPosition: 'before' | 'after';
  decimalPlaces: number;
  decimalSeparator: string;
  thousandsSeparator: string;
}

const CURRENCY_CONFIGS: Record<CurrencyCode, CurrencyConfig> = {
  USD: { symbol: '$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  EUR: { symbol: '\u20AC', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  GBP: { symbol: '\u00A3', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  CAD: { symbol: 'CA$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  AUD: { symbol: 'A$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  JPY: { symbol: '\u00A5', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  CHF: { symbol: 'CHF', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: '\'' },
  CNY: { symbol: '\u00A5', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  INR: { symbol: '\u20B9', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  MXN: { symbol: 'MX$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  BRL: { symbol: 'R$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  KRW: { symbol: '\u20A9', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  SEK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  NOK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  DKK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  NZD: { symbol: 'NZ$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  SGD: { symbol: 'S$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  HKD: { symbol: 'HK$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  TWD: { symbol: 'NT$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  THB: { symbol: '\u0E3F', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  PHP: { symbol: '\u20B1', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  IDR: { symbol: 'Rp', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  MYR: { symbol: 'RM', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  COP: { symbol: 'COL$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  ARS: { symbol: 'AR$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  CLP: { symbol: 'CL$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  PEN: { symbol: 'S/', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  PLN: { symbol: 'z\u0142', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  CZK: { symbol: 'K\u010D', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  HUF: { symbol: 'Ft', symbolPosition: 'after', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: ' ' },
  RON: { symbol: 'lei', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  TRY: { symbol: '\u20BA', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  ZAR: { symbol: 'R', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  ILS: { symbol: '\u20AA', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  AED: { symbol: 'AED', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  SAR: { symbol: 'SAR', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  EGP: { symbol: 'E\u00A3', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  NGN: { symbol: '\u20A6', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  KES: { symbol: 'KSh', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
};

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCY_CONFIGS[code];
}

export function getCurrencyList(): Array<{ code: CurrencyCode; label: string }> {
  return (Object.keys(CURRENCY_CONFIGS) as CurrencyCode[]).map(code => ({
    code,
    label: `${code} - ${CURRENCY_CONFIGS[code].symbol}`,
  }));
}

export function toCents(amount: number, currencyCode: CurrencyCode): number {
  const config = CURRENCY_CONFIGS[currencyCode];
  if (config.decimalPlaces === 0) {
    return Math.round(amount);
  }
  return Math.round(amount * Math.pow(10, config.decimalPlaces));
}

export function fromCents(cents: number, currencyCode: CurrencyCode): number {
  const config = CURRENCY_CONFIGS[currencyCode];
  if (config.decimalPlaces === 0) {
    return cents;
  }
  return cents / Math.pow(10, config.decimalPlaces);
}

function formatNumberWithSeparators(
  num: number,
  decimalPlaces: number,
  decimalSep: string,
  thousandsSep: string,
): string {
  const fixed = Math.abs(num).toFixed(decimalPlaces);
  const parts = fixed.split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSep);
  if (decimalPlaces === 0) {
    return intPart;
  }
  return intPart + decimalSep + parts[1];
}

export function formatCurrency(cents: number, currencyCode: CurrencyCode): string {
  const config = CURRENCY_CONFIGS[currencyCode];
  const value = fromCents(cents, currencyCode);
  const isNegative = value < 0;
  const formatted = formatNumberWithSeparators(
    value,
    config.decimalPlaces,
    config.decimalSeparator,
    config.thousandsSeparator,
  );
  const prefix = isNegative ? '-' : '';
  if (config.symbolPosition === 'before') {
    return `${prefix}${config.symbol}${formatted}`;
  }
  return `${prefix}${formatted} ${config.symbol}`;
}

export function parseCurrencyInput(input: string): number | null {
  const cleaned = input.replace(/[^0-9.,\-]/g, '');
  const normalized = cleaned.replace(/,/g, '.');
  const parts = normalized.split('.');
  if (parts.length > 2) {
    const decimal = parts.pop()!;
    const integer = parts.join('');
    const result = parseFloat(`${integer}.${decimal}`);
    return isNaN(result) ? null : result;
  }
  const result = parseFloat(normalized);
  return isNaN(result) ? null : result;
}
