import { format, parse, startOfMonth, endOfMonth, subMonths, addDays, addWeeks, isAfter, isBefore, isEqual, getDaysInMonth } from 'date-fns';

export function today(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function currentMonth(): string {
  return format(new Date(), 'yyyy-MM');
}

export function formatDateDisplay(dateStr: string): string {
  const d = parse(dateStr, 'yyyy-MM-dd', new Date());
  return format(d, 'EEE, MMM d');
}

export function formatMonthDisplay(monthStr: string): string {
  const d = parse(monthStr + '-01', 'yyyy-MM-dd', new Date());
  return format(d, 'MMMM yyyy');
}

export function getMonthStart(monthStr: string): string {
  const d = parse(monthStr + '-01', 'yyyy-MM-dd', new Date());
  return format(startOfMonth(d), 'yyyy-MM-dd');
}

export function getMonthEnd(monthStr: string): string {
  const d = parse(monthStr + '-01', 'yyyy-MM-dd', new Date());
  return format(endOfMonth(d), 'yyyy-MM-dd');
}

export function getMonthFromDate(dateStr: string): string {
  return dateStr.substring(0, 7);
}

export function getPreviousMonths(count: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    months.push(format(subMonths(now, i), 'yyyy-MM'));
  }
  return months;
}

export function isDateInRange(dateStr: string, startStr: string, endStr: string): boolean {
  const d = parse(dateStr, 'yyyy-MM-dd', new Date());
  const s = parse(startStr, 'yyyy-MM-dd', new Date());
  const e = parse(endStr, 'yyyy-MM-dd', new Date());
  return (isAfter(d, s) || isEqual(d, s)) && (isBefore(d, e) || isEqual(d, e));
}

export function isDateOnOrBefore(dateStr: string, refStr: string): boolean {
  const d = parse(dateStr, 'yyyy-MM-dd', new Date());
  const r = parse(refStr, 'yyyy-MM-dd', new Date());
  return isBefore(d, r) || isEqual(d, r);
}

export function isDateOnOrAfter(dateStr: string, refStr: string): boolean {
  const d = parse(dateStr, 'yyyy-MM-dd', new Date());
  const r = parse(refStr, 'yyyy-MM-dd', new Date());
  return isAfter(d, r) || isEqual(d, r);
}

/**
 * Clamp a day-of-month to the actual days in a given year-month.
 * e.g., day=31 in a 30-day month → 30; day=29 in Feb non-leap → 28
 */
export function clampDay(year: number, month: number, day: number): number {
  const maxDays = getDaysInMonth(new Date(year, month - 1));
  return Math.min(day, maxDays);
}

export function parseDateStr(s: string): Date {
  return parse(s, 'yyyy-MM-dd', new Date());
}

export function toDateStr(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export { addDays, addWeeks, subMonths, format, isAfter, isBefore, isEqual };
