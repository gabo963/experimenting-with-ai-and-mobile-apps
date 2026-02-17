// ============================================================
// Data Model — mirrors spec.md entities exactly
// ============================================================

/** Account types as defined in the spec */
export type AccountType = 'cash' | 'debit-checking' | 'savings' | 'credit-card';

export type AccountStatus = 'active' | 'closed';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  /** Two-decimal integer representation (cents) to avoid floating-point errors */
  balance: number;
  /** Credit cards only – stored as cents */
  creditLimit: number | null;
  status: AccountStatus;
  createdAt: string; // ISO date
}

// ------------------------------------------------------------
export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  amount: number; // cents
  date: string; // YYYY-MM-DD
  type: TransactionType;
  note: string;
  merchant: string;
  /** Expense source or Transfer from-account */
  accountId: string;
  /** Income destination or Transfer to-account */
  toAccountId: string | null;
  lineItems: TransactionLineItem[];
  /** ID of the recurring rule that created this, if any */
  recurringRuleId: string | null;
}

export interface TransactionLineItem {
  id: string;
  amount: number; // cents
  categoryId: string;
}

// ------------------------------------------------------------
export type CategoryType = 'expense' | 'income';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  /** Keywords used for shorthand matching (lowercased) */
  keywords: string[];
  sortOrder: number;
}

// ------------------------------------------------------------
export interface BudgetRule {
  id: string;
  categoryId: string;
  /** Monthly limit in cents */
  monthlyLimit: number;
  /** YYYY-MM */
  month: string;
}

// ------------------------------------------------------------
export type RecurrenceFrequency = 'weekly' | 'bi-weekly' | 'monthly';
export type RecurringRuleStatus = 'active' | 'paused';

export interface RecurringRule {
  id: string;
  amount: number; // cents
  accountId: string;
  categoryId: string;
  merchant: string;
  type: TransactionType; // expense or income only
  frequency: RecurrenceFrequency;
  dayOfRecurrence: number; // 1-31 monthly, 1-7 weekly (1=Mon)
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  status: RecurringRuleStatus;
  lastProcessedDate: string | null; // YYYY-MM-DD
}

// ------------------------------------------------------------
export type CurrencyCode =
  | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY' | 'CHF'
  | 'CNY' | 'INR' | 'MXN' | 'BRL' | 'KRW' | 'SEK' | 'NOK'
  | 'DKK' | 'NZD' | 'SGD' | 'HKD' | 'COP' | 'ARS' | 'CLP'
  | 'PEN' | 'PHP' | 'THB' | 'TWD' | 'ZAR' | 'TRY' | 'PLN';

export interface AppSettings {
  currency: CurrencyCode;
  setupComplete: boolean;
}

// ---- Notification for recurring catch-up ----
export interface RecurringNotification {
  id: string;
  message: string;
  createdAt: string;
  dismissed: boolean;
}
