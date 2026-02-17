import { v4 as uuidv4 } from 'uuid';
import { Transaction, RecurringRule, Category } from '../models/types';
import { clampDay, parseDateStr, toDateStr, addDays, addWeeks, isAfter, isBefore, isEqual } from '../utils/dates';

export interface RecurringResult {
  created: Array<{ ruleName: string; amount: number; date: string }>;
  message: string;
}

function getNextMonthlyDate(year: number, month: number, dayOfRecurrence: number): { year: number; month: number } {
  let m = month + 1;
  let y = year;
  if (m > 12) { m = 1; y += 1; }
  return { year: y, month: m };
}

function generateMonthlyDates(startStr: string, endStr: string, dayOfRecurrence: number): string[] {
  const start = parseDateStr(startStr);
  const end = parseDateStr(endStr);
  const dates: string[] = [];

  let year = start.getFullYear();
  let month = start.getMonth() + 1; // 1-based

  // Go back to find the first occurrence on or before start
  // Actually start from the month of startStr
  for (let i = 0; i < 1200; i++) { // safety limit ~100 years
    const clampedDay = clampDay(year, month, dayOfRecurrence);
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    const d = parseDateStr(dateStr);

    if (isAfter(d, end)) break;
    if ((isAfter(d, start) || isEqual(d, start)) && (isBefore(d, end) || isEqual(d, end))) {
      dates.push(dateStr);
    }

    const next = getNextMonthlyDate(year, month, dayOfRecurrence);
    year = next.year;
    month = next.month;
  }
  return dates;
}

function generateWeeklyDates(startStr: string, endStr: string, ruleStartStr: string, intervalWeeks: number): string[] {
  const start = parseDateStr(startStr);
  const end = parseDateStr(endStr);
  const ruleStart = parseDateStr(ruleStartStr);
  const dates: string[] = [];

  // Find the first occurrence on or after startStr, aligned to ruleStart + N*intervalWeeks
  let cursor = ruleStart;
  // Move cursor forward until it's >= start
  while (isBefore(cursor, start)) {
    cursor = addWeeks(cursor, intervalWeeks);
  }

  for (let i = 0; i < 5200; i++) { // safety
    if (isAfter(cursor, end)) break;
    if ((isAfter(cursor, start) || isEqual(cursor, start)) && (isBefore(cursor, end) || isEqual(cursor, end))) {
      dates.push(toDateStr(cursor));
    }
    cursor = addWeeks(cursor, intervalWeeks);
  }
  return dates;
}

export async function processRecurringRules(
  rules: RecurringRule[],
  categories: Category[],
  todayStr: string,
  createTransaction: (data: Omit<Transaction, 'id'>) => Promise<Transaction>,
  updateRule: (id: string, partial: Partial<RecurringRule>) => Promise<RecurringRule>,
): Promise<RecurringResult> {
  const result: RecurringResult = { created: [], message: '' };

  for (const rule of rules) {
    if (rule.status !== 'active') continue;
    if (rule.endDate && rule.endDate < todayStr) continue;

    // Determine start point
    let effectiveStart: string;
    if (rule.lastProcessedDate) {
      effectiveStart = toDateStr(addDays(parseDateStr(rule.lastProcessedDate), 1));
    } else {
      effectiveStart = rule.startDate;
    }

    // If effective start is after today, skip
    if (effectiveStart > todayStr) continue;

    // Clamp end to today or rule.endDate
    const effectiveEnd = rule.endDate && rule.endDate < todayStr ? rule.endDate : todayStr;

    let dates: string[];
    if (rule.frequency === 'monthly') {
      dates = generateMonthlyDates(effectiveStart, effectiveEnd, rule.dayOfRecurrence);
    } else if (rule.frequency === 'weekly') {
      dates = generateWeeklyDates(effectiveStart, effectiveEnd, rule.startDate, 1);
    } else {
      // bi-weekly
      dates = generateWeeklyDates(effectiveStart, effectiveEnd, rule.startDate, 2);
    }

    const catName = categories.find(c => c.id === rule.categoryId)?.name ?? 'Unknown';
    let lastDate: string | null = null;

    for (const dateStr of dates) {
      const txData: Omit<Transaction, 'id'> = {
        amount: rule.amount,
        date: dateStr,
        type: rule.type,
        note: '',
        merchant: rule.merchant,
        accountId: rule.type === 'expense' ? rule.accountId : '',
        toAccountId: rule.type === 'income' ? rule.accountId : null,
        lineItems: [{ id: uuidv4(), amount: rule.amount, categoryId: rule.categoryId }],
        recurringRuleId: rule.id,
      };

      await createTransaction(txData);
      result.created.push({ ruleName: `${catName}${rule.merchant ? ' - ' + rule.merchant : ''}`, amount: rule.amount, date: dateStr });
      lastDate = dateStr;
    }

    if (lastDate) {
      await updateRule(rule.id, { lastProcessedDate: lastDate });
    }
  }

  if (result.created.length > 0) {
    const details = result.created.map(c => `${c.ruleName} on ${c.date}`).join(', ');
    result.message = `Created ${result.created.length} recurring transaction${result.created.length > 1 ? 's' : ''}: ${details}`;
  }

  return result;
}
