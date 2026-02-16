export function today(): string {
  const d = new Date();
  return formatDate(d);
}

export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthFromDate(dateStr: string): string {
  return dateStr.substring(0, 7);
}

export function formatDisplayDate(dateStr: string): string {
  const d = parseDate(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

export function getLastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

export function addMonths(dateStr: string, months: number): string {
  const d = parseDate(dateStr);
  d.setMonth(d.getMonth() + months);
  return formatDate(d);
}

export function isBeforeOrEqual(a: string, b: string): boolean {
  return a <= b;
}

export function isBefore(a: string, b: string): boolean {
  return a < b;
}

export function isAfter(a: string, b: string): boolean {
  return a > b;
}

export function getStartOfMonth(month: string): string {
  return `${month}-01`;
}

export function getEndOfMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const lastDay = getLastDayOfMonth(year, m);
  return `${month}-${String(lastDay).padStart(2, '0')}`;
}

export function getMonthsInRange(startMonth: string, endMonth: string): string[] {
  const months: string[] = [];
  let current = startMonth;
  while (current <= endMonth) {
    months.push(current);
    const [year, month] = current.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    current = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
  }
  return months;
}

export function getNMonthsAgo(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getWeekStart(dateStr: string): string {
  const d = parseDate(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return formatDate(d);
}

export function resolveRecurrenceDate(
  dayOfRecurrence: number,
  year: number,
  month: number,
): string {
  const lastDay = getLastDayOfMonth(year, month);
  const actualDay = Math.min(dayOfRecurrence, lastDay);
  return `${year}-${String(month).padStart(2, '0')}-${String(actualDay).padStart(2, '0')}`;
}
