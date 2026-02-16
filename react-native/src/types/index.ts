// ============================================================
// Data Model Types - Per spec.md Data Model section
// ============================================================

export type AccountType = 'cash' | 'debit-checking' | 'savings' | 'credit-card';
export type AccountStatus = 'active' | 'closed';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number; // two decimal places, stored as cents internally
  creditLimit: number; // only for credit-card, stored as cents
  status: AccountStatus;
  createdAt: string; // ISO date
}

export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  amount: number; // stored as cents (integer) for precision
  date: string; // YYYY-MM-DD
  type: TransactionType;
  note: string;
  merchant: string;
  sourceAccountId: string | null; // for expenses and transfers (from)
  destinationAccountId: string | null; // for income and transfers (to)
  lineItems: TransactionLineItem[];
  recurringRuleId: string | null; // if created by a recurring rule
  createdAt: string; // ISO datetime for ordering
}

export interface TransactionLineItem {
  id: string;
  amount: number; // stored as cents
  categoryId: string;
}

export type CategoryType = 'expense' | 'income';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string; // icon name from vector-icons
  color: string; // hex color
  keywords: string[]; // for shorthand parser matching
  sortOrder: number;
  isDefault: boolean;
}

export interface BudgetRule {
  id: string;
  categoryId: string;
  monthlyLimit: number; // stored as cents
  month: string; // YYYY-MM format
}

export type RecurringFrequency = 'weekly' | 'bi-weekly' | 'monthly';
export type RecurringRuleStatus = 'active' | 'paused';
export type RecurringRuleType = 'expense' | 'income';

export interface RecurringRule {
  id: string;
  type: RecurringRuleType;
  amount: number; // stored as cents
  accountId: string; // source for expense, destination for income
  categoryId: string;
  merchant: string;
  frequency: RecurringFrequency;
  dayOfRecurrence: number; // 1-31 for monthly, 1-7 for weekly (1=Monday)
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // YYYY-MM-DD or null for indefinite
  status: RecurringRuleStatus;
  lastProcessedDate: string | null; // YYYY-MM-DD
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY' | 'CHF' | 'CNY' | 'INR' | 'MXN' | 'BRL' | 'KRW' | 'SEK' | 'NOK' | 'DKK' | 'NZD' | 'SGD' | 'HKD' | 'TWD' | 'THB' | 'PHP' | 'IDR' | 'MYR' | 'COP' | 'ARS' | 'CLP' | 'PEN' | 'PLN' | 'CZK' | 'HUF' | 'RON' | 'TRY' | 'ZAR' | 'ILS' | 'AED' | 'SAR' | 'EGP' | 'NGN' | 'KES';

export interface AppSettings {
  currency: CurrencyCode | null;
  setupCompleted: boolean;
  lastLaunchDate: string | null; // YYYY-MM-DD
}

// ============================================================
// Navigation Types
// ============================================================

export type RootStackParamList = {
  Setup: undefined;
  MainTabs: undefined;
  AccountDetail: { accountId: string };
  AccountForm: { accountId?: string };
  CategoryForm: { categoryId?: string; type?: CategoryType };
  CategoryReassign: { categoryId: string };
  TransactionDetail: { transactionId: string };
  TransactionForm: { transactionId?: string; type?: TransactionType; prefill?: Partial<TransactionFormData> };
  RecurringRuleForm: { ruleId?: string; type?: RecurringRuleType };
  RecurringRulesList: undefined;
  BudgetForm: { categoryId?: string };
  ShorthandConfirm: { parsed: ShorthandParseResult };
  SplitEntry: { transactionAmount: number; existingLineItems?: TransactionLineItem[]; onComplete: (items: TransactionLineItem[]) => void };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Transactions: { accountId?: string; categoryId?: string };
  Add: { sharedText?: string };
  Budgets: undefined;
  Analytics: undefined;
};

// ============================================================
// Form / Parser Types
// ============================================================

export interface TransactionFormData {
  amount: number; // in cents
  date: string;
  type: TransactionType;
  note: string;
  merchant: string;
  sourceAccountId: string | null;
  destinationAccountId: string | null;
  lineItems: TransactionLineItem[];
}

export interface ShorthandParseResult {
  amount: number; // in cents
  categoryId: string | null;
  categoryName: string | null;
  merchant: string;
  accountId: string | null;
  accountName: string | null;
  note: string;
  confidence: 'high' | 'medium' | 'low';
}

// ============================================================
// Analytics Types
// ============================================================

export type TimePeriod = 'this-month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-12-months' | 'custom';

export interface DateRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  amount: number; // cents
  percentage: number;
}

export interface MonthlyComparison {
  month: string; // YYYY-MM
  income: number; // cents
  expenses: number; // cents
  net: number; // cents
}

export interface SpendingTrendPoint {
  period: string;
  amount: number; // cents
}

// ============================================================
// Budget Display Types
// ============================================================

export type BudgetStatus = 'normal' | 'warning' | 'over-budget';

export interface BudgetDisplay {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  spent: number; // cents
  limit: number; // cents
  remaining: number; // cents
  percentage: number;
  status: BudgetStatus;
}

// ============================================================
// Recurring Rule Notification
// ============================================================

export interface RecurringCreationResult {
  ruleId: string;
  ruleName: string;
  amount: number;
  date: string;
  type: RecurringRuleType;
}
