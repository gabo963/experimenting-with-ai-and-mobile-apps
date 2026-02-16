import { create } from 'zustand';
import { loadPersistedState, persistState } from './storage';
import {
  Account,
  Transaction,
  TransactionLineItem,
  Category,
  BudgetRule,
  RecurringRule,
  AppSettings,
  CurrencyCode,
  AccountType,
  TransactionType,
  RecurringRuleType,
  RecurringFrequency,
  RecurringCreationResult,
} from '../types';
import { generateId } from '../utils/id';
import { today, getCurrentMonth, getMonthFromDate, resolveRecurrenceDate, formatDate, isBeforeOrEqual, isBefore, isAfter, addDays, getLastDayOfMonth } from '../utils/dates';
import { createDefaultCategories } from '../data/defaultCategories';

interface StoreState {
  settings: AppSettings;
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  budgetRules: BudgetRule[];
  recurringRules: RecurringRule[];

  // Settings
  setCurrency: (currency: CurrencyCode) => void;
  completeSetup: () => void;

  // Accounts
  createAccount: (name: string, type: AccountType, openingBalance: number, creditLimit?: number) => Account;
  updateAccount: (id: string, updates: Partial<Pick<Account, 'name' | 'creditLimit'>>) => void;
  closeAccount: (id: string) => boolean;
  getActiveAccounts: () => Account[];
  getAccountById: (id: string) => Account | undefined;

  // Categories
  initializeDefaultCategories: () => void;
  createCategory: (name: string, type: 'expense' | 'income', icon: string, color: string, keywords?: string[]) => Category;
  updateCategory: (id: string, updates: Partial<Pick<Category, 'name' | 'icon' | 'color' | 'keywords'>>) => void;
  deleteCategory: (id: string, reassignToId?: string) => boolean;
  reorderCategories: (orderedIds: string[]) => void;
  getCategoriesByType: (type: 'expense' | 'income') => Category[];
  getCategoryById: (id: string) => Category | undefined;
  getTransactionCountForCategory: (categoryId: string) => number;

  // Transactions
  createTransaction: (data: {
    amount: number;
    date: string;
    type: TransactionType;
    note?: string;
    merchant?: string;
    sourceAccountId?: string | null;
    destinationAccountId?: string | null;
    lineItems: Array<{ amount: number; categoryId: string }>;
    recurringRuleId?: string | null;
  }) => Transaction;
  updateTransaction: (id: string, data: {
    amount: number;
    date: string;
    type: TransactionType;
    note?: string;
    merchant?: string;
    sourceAccountId?: string | null;
    destinationAccountId?: string | null;
    lineItems: Array<{ amount: number; categoryId: string }>;
  }) => void;
  deleteTransaction: (id: string) => void;
  getTransactionById: (id: string) => Transaction | undefined;
  getRecentTransactions: (limit: number) => Transaction[];
  getTransactionsForAccount: (accountId: string) => Transaction[];
  getTransactionsForDateRange: (start: string, end: string) => Transaction[];
  getMerchantHistory: () => string[];

  // Budget Rules
  setBudgetRule: (categoryId: string, monthlyLimit: number, month?: string) => BudgetRule;
  deleteBudgetRule: (id: string) => void;
  getBudgetForCategory: (categoryId: string, month?: string) => BudgetRule | undefined;
  getSpentForCategory: (categoryId: string, month: string) => number;

  // Recurring Rules
  createRecurringRule: (data: {
    type: RecurringRuleType;
    amount: number;
    accountId: string;
    categoryId: string;
    merchant?: string;
    frequency: RecurringFrequency;
    dayOfRecurrence: number;
    startDate: string;
    endDate?: string | null;
  }) => RecurringRule;
  updateRecurringRule: (id: string, updates: Partial<Omit<RecurringRule, 'id' | 'lastProcessedDate'>>) => void;
  toggleRecurringRule: (id: string) => void;
  deleteRecurringRule: (id: string) => void;
  processRecurringRules: () => RecurringCreationResult[];

  // Net Worth
  getNetWorth: () => number;
}

const persisted = loadPersistedState();

const initialData = {
  settings: {
    currency: null as CurrencyCode | null,
    setupCompleted: false,
    lastLaunchDate: null as string | null,
  },
  accounts: [] as Account[],
  transactions: [] as Transaction[],
  categories: [] as Category[],
  budgetRules: [] as BudgetRule[],
  recurringRules: [] as RecurringRule[],
  ...(persisted as Partial<StoreState> | null),
};

export const useStore = create<StoreState>()(
  (set, get) => ({
    settings: initialData.settings as AppSettings,
    accounts: initialData.accounts,
    transactions: initialData.transactions,
    categories: initialData.categories,
    budgetRules: initialData.budgetRules,
    recurringRules: initialData.recurringRules,

      // ---- Settings ----
      setCurrency: (currency) => set((state) => ({
        settings: { ...state.settings, currency },
      })),

      completeSetup: () => set((state) => ({
        settings: { ...state.settings, setupCompleted: true, lastLaunchDate: today() },
      })),

      // ---- Accounts ----
      createAccount: (name, type, openingBalance, creditLimit = 0) => {
        const account: Account = {
          id: generateId(),
          name,
          type,
          balance: openingBalance,
          creditLimit: type === 'credit-card' ? creditLimit : 0,
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ accounts: [...state.accounts, account] }));
        return account;
      },

      updateAccount: (id, updates) => set((state) => ({
        accounts: state.accounts.map((a) =>
          a.id === id ? { ...a, ...updates } : a
        ),
      })),

      closeAccount: (id) => {
        const state = get();
        const activeCount = state.accounts.filter((a) => a.status === 'active').length;
        if (activeCount <= 1) { return false; }
        set((s) => ({
          accounts: s.accounts.map((a) =>
            a.id === id ? { ...a, status: 'closed' as const } : a
          ),
        }));
        return true;
      },

      getActiveAccounts: () => get().accounts.filter((a) => a.status === 'active'),

      getAccountById: (id) => get().accounts.find((a) => a.id === id),

      // ---- Categories ----
      initializeDefaultCategories: () => {
        const state = get();
        if (state.categories.length === 0) {
          set({ categories: createDefaultCategories() });
        }
      },

      createCategory: (name, type, icon, color, keywords = []) => {
        const state = get();
        const sameType = state.categories.filter((c) => c.type === type);
        const category: Category = {
          id: generateId(),
          name,
          type,
          icon,
          color,
          keywords: keywords.length > 0 ? keywords : [name.toLowerCase()],
          sortOrder: sameType.length,
          isDefault: false,
        };
        set((s) => ({ categories: [...s.categories, category] }));
        return category;
      },

      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),

      deleteCategory: (id, reassignToId) => {
        const state = get();
        const txCount = state.getTransactionCountForCategory(id);

        if (txCount > 0 && !reassignToId) { return false; }

        if (txCount > 0 && reassignToId) {
          set((s) => ({
            transactions: s.transactions.map((tx) => ({
              ...tx,
              lineItems: tx.lineItems.map((li) =>
                li.categoryId === id ? { ...li, categoryId: reassignToId } : li
              ),
            })),
          }));
        }

        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          budgetRules: s.budgetRules.filter((b) => b.categoryId !== id),
        }));
        return true;
      },

      reorderCategories: (orderedIds) => set((state) => ({
        categories: state.categories.map((c) => {
          const index = orderedIds.indexOf(c.id);
          return index >= 0 ? { ...c, sortOrder: index } : c;
        }),
      })),

      getCategoriesByType: (type) => {
        return get().categories
          .filter((c) => c.type === type)
          .sort((a, b) => a.sortOrder - b.sortOrder);
      },

      getCategoryById: (id) => get().categories.find((c) => c.id === id),

      getTransactionCountForCategory: (categoryId) => {
        return get().transactions.reduce((count, tx) => {
          const hasCategory = tx.lineItems.some((li) => li.categoryId === categoryId);
          return hasCategory ? count + 1 : count;
        }, 0);
      },

      // ---- Transactions ----
      createTransaction: (data) => {
        const transaction: Transaction = {
          id: generateId(),
          amount: data.amount,
          date: data.date,
          type: data.type,
          note: data.note || '',
          merchant: data.merchant || '',
          sourceAccountId: data.sourceAccountId || null,
          destinationAccountId: data.destinationAccountId || null,
          lineItems: data.lineItems.map((li) => ({
            id: generateId(),
            amount: li.amount,
            categoryId: li.categoryId,
          })),
          recurringRuleId: data.recurringRuleId || null,
          createdAt: new Date().toISOString(),
        };

        set((state) => {
          const newAccounts = state.accounts.map((account) => {
            if (data.type === 'expense' && account.id === data.sourceAccountId) {
              return { ...account, balance: account.balance - data.amount };
            }
            if (data.type === 'income' && account.id === data.destinationAccountId) {
              return { ...account, balance: account.balance + data.amount };
            }
            if (data.type === 'transfer') {
              if (account.id === data.sourceAccountId) {
                return { ...account, balance: account.balance - data.amount };
              }
              if (account.id === data.destinationAccountId) {
                return { ...account, balance: account.balance + data.amount };
              }
            }
            return account;
          });

          return {
            transactions: [...state.transactions, transaction],
            accounts: newAccounts,
          };
        });

        return transaction;
      },

      updateTransaction: (id, data) => {
        const state = get();
        const oldTx = state.transactions.find((t) => t.id === id);
        if (!oldTx) { return; }

        set((s) => {
          let newAccounts = [...s.accounts];

          const reverseBalance = (accounts: Account[], tx: Transaction): Account[] => {
            return accounts.map((account) => {
              if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (tx.type === 'income' && account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
              if (tx.type === 'transfer') {
                if (account.id === tx.sourceAccountId) {
                  return { ...account, balance: account.balance + tx.amount };
                }
                if (account.id === tx.destinationAccountId) {
                  return { ...account, balance: account.balance - tx.amount };
                }
              }
              return account;
            });
          };

          const applyBalance = (accounts: Account[], tx: typeof data): Account[] => {
            return accounts.map((account) => {
              if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
              if (tx.type === 'income' && account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (tx.type === 'transfer') {
                if (account.id === tx.sourceAccountId) {
                  return { ...account, balance: account.balance - tx.amount };
                }
                if (account.id === tx.destinationAccountId) {
                  return { ...account, balance: account.balance + tx.amount };
                }
              }
              return account;
            });
          };

          newAccounts = reverseBalance(newAccounts, oldTx);
          newAccounts = applyBalance(newAccounts, data);

          const updatedTx: Transaction = {
            ...oldTx,
            amount: data.amount,
            date: data.date,
            type: data.type,
            note: data.note || '',
            merchant: data.merchant || '',
            sourceAccountId: data.sourceAccountId || null,
            destinationAccountId: data.destinationAccountId || null,
            lineItems: data.lineItems.map((li) => ({
              id: generateId(),
              amount: li.amount,
              categoryId: li.categoryId,
            })),
          };

          return {
            transactions: s.transactions.map((t) => t.id === id ? updatedTx : t),
            accounts: newAccounts,
          };
        });
      },

      deleteTransaction: (id) => {
        const state = get();
        const tx = state.transactions.find((t) => t.id === id);
        if (!tx) { return; }

        set((s) => {
          const newAccounts = s.accounts.map((account) => {
            if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
              return { ...account, balance: account.balance + tx.amount };
            }
            if (tx.type === 'income' && account.id === tx.destinationAccountId) {
              return { ...account, balance: account.balance - tx.amount };
            }
            if (tx.type === 'transfer') {
              if (account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
            }
            return account;
          });

          return {
            transactions: s.transactions.filter((t) => t.id !== id),
            accounts: newAccounts,
          };
        });
      },

      getTransactionById: (id) => get().transactions.find((t) => t.id === id),

      getRecentTransactions: (limit) => {
        return [...get().transactions]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, limit);
      },

      getTransactionsForAccount: (accountId) => {
        return get().transactions.filter(
          (t) => t.sourceAccountId === accountId || t.destinationAccountId === accountId
        ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
      },

      getTransactionsForDateRange: (start, end) => {
        return get().transactions.filter(
          (t) => t.date >= start && t.date <= end
        ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
      },

      getMerchantHistory: () => {
        const merchants = new Set<string>();
        get().transactions.forEach((t) => {
          if (t.merchant) { merchants.add(t.merchant); }
        });
        return Array.from(merchants).sort();
      },

      // ---- Budget Rules ----
      setBudgetRule: (categoryId, monthlyLimit, month) => {
        const targetMonth = month || getCurrentMonth();
        const state = get();
        const existing = state.budgetRules.find(
          (b) => b.categoryId === categoryId && b.month === targetMonth
        );

        if (existing) {
          const updated = { ...existing, monthlyLimit };
          set((s) => ({
            budgetRules: s.budgetRules.map((b) => b.id === existing.id ? updated : b),
          }));
          return updated;
        }

        const rule: BudgetRule = {
          id: generateId(),
          categoryId,
          monthlyLimit,
          month: targetMonth,
        };
        set((s) => ({ budgetRules: [...s.budgetRules, rule] }));
        return rule;
      },

      deleteBudgetRule: (id) => set((s) => ({
        budgetRules: s.budgetRules.filter((b) => b.id !== id),
      })),

      getBudgetForCategory: (categoryId, month) => {
        const targetMonth = month || getCurrentMonth();
        return get().budgetRules.find(
          (b) => b.categoryId === categoryId && b.month === targetMonth
        );
      },

      getSpentForCategory: (categoryId, month) => {
        const start = `${month}-01`;
        const [year, m] = month.split('-').map(Number);
        const lastDay = getLastDayOfMonth(year, m);
        const end = `${month}-${String(lastDay).padStart(2, '0')}`;

        return get().transactions
          .filter((t) => t.type === 'expense' && t.date >= start && t.date <= end)
          .reduce((total, tx) => {
            return total + tx.lineItems
              .filter((li) => li.categoryId === categoryId)
              .reduce((sum, li) => sum + li.amount, 0);
          }, 0);
      },

      // ---- Recurring Rules ----
      createRecurringRule: (data) => {
        const rule: RecurringRule = {
          id: generateId(),
          type: data.type,
          amount: data.amount,
          accountId: data.accountId,
          categoryId: data.categoryId,
          merchant: data.merchant || '',
          frequency: data.frequency,
          dayOfRecurrence: data.dayOfRecurrence,
          startDate: data.startDate,
          endDate: data.endDate || null,
          status: 'active',
          lastProcessedDate: null,
        };
        set((s) => ({ recurringRules: [...s.recurringRules, rule] }));
        return rule;
      },

      updateRecurringRule: (id, updates) => set((s) => ({
        recurringRules: s.recurringRules.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      })),

      toggleRecurringRule: (id) => set((s) => ({
        recurringRules: s.recurringRules.map((r) => {
          if (r.id !== id) { return r; }
          if (r.status === 'active') {
            return { ...r, status: 'paused' as const };
          }
          return { ...r, status: 'active' as const, lastProcessedDate: today() };
        }),
      })),

      deleteRecurringRule: (id) => set((s) => ({
        recurringRules: s.recurringRules.filter((r) => r.id !== id),
      })),

      processRecurringRules: () => {
        const state = get();
        const results: RecurringCreationResult[] = [];
        const todayStr = today();

        const activeRules = state.recurringRules.filter((r) => r.status === 'active');

        for (const rule of activeRules) {
          if (rule.endDate && isAfter(todayStr, rule.endDate)) { continue; }

          const datesToCreate = getRecurrenceDates(rule, todayStr);

          for (const dateStr of datesToCreate) {
            if (rule.endDate && isAfter(dateStr, rule.endDate)) { continue; }
            if (isBefore(dateStr, rule.startDate)) { continue; }

            const category = state.getCategoryById(rule.categoryId);
            const txData = {
              amount: rule.amount,
              date: dateStr,
              type: rule.type as TransactionType,
              merchant: rule.merchant,
              sourceAccountId: rule.type === 'expense' ? rule.accountId : null,
              destinationAccountId: rule.type === 'income' ? rule.accountId : null,
              lineItems: [{ amount: rule.amount, categoryId: rule.categoryId }],
              recurringRuleId: rule.id,
            };

            state.createTransaction(txData);

            results.push({
              ruleId: rule.id,
              ruleName: rule.merchant || category?.name || 'Recurring',
              amount: rule.amount,
              date: dateStr,
              type: rule.type,
            });
          }

          if (datesToCreate.length > 0) {
            const lastDate = datesToCreate[datesToCreate.length - 1];
            set((s) => ({
              recurringRules: s.recurringRules.map((r) =>
                r.id === rule.id ? { ...r, lastProcessedDate: lastDate } : r
              ),
            }));
          }
        }

        set((s) => ({
          settings: { ...s.settings, lastLaunchDate: todayStr },
        }));

        return results;
      },

      // ---- Net Worth ----
      getNetWorth: () => {
        return get().accounts
          .filter((a) => a.status === 'active')
          .reduce((total, account) => {
            if (account.type === 'credit-card') {
              return total - account.balance;
            }
            return total + account.balance;
          }, 0);
      },
  })
);

useStore.subscribe((state) => {
  persistState(state as unknown as Record<string, unknown>);
});

function getRecurrenceDates(rule: RecurringRule, todayStr: string): string[] {
  const dates: string[] = [];
  const startAfter = rule.lastProcessedDate || addDays(rule.startDate, -1);

  if (rule.frequency === 'monthly') {
    const startDate = rule.lastProcessedDate
      ? new Date(rule.lastProcessedDate)
      : new Date(rule.startDate);

    let year = startDate.getFullYear();
    let month = startDate.getMonth() + 1;

    if (rule.lastProcessedDate) {
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }

    const todayDate = new Date(todayStr);
    const endYear = todayDate.getFullYear();
    const endMonth = todayDate.getMonth() + 1;

    while (year < endYear || (year === endYear && month <= endMonth)) {
      const dateStr = resolveRecurrenceDate(rule.dayOfRecurrence, year, month);
      if (isAfter(dateStr, startAfter) && isBeforeOrEqual(dateStr, todayStr)) {
        dates.push(dateStr);
      }
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
  } else if (rule.frequency === 'weekly' || rule.frequency === 'bi-weekly') {
    const interval = rule.frequency === 'weekly' ? 7 : 14;
    const startDateObj = new Date(rule.startDate);

    const dayOfWeek = rule.dayOfRecurrence;
    const jsDay = dayOfWeek === 7 ? 0 : dayOfWeek;
    const currentDay = startDateObj.getDay();
    const diff = jsDay - currentDay;
    let firstOccurrence = new Date(startDateObj);
    firstOccurrence.setDate(firstOccurrence.getDate() + diff);
    if (firstOccurrence < startDateObj) {
      firstOccurrence.setDate(firstOccurrence.getDate() + 7);
    }

    let current = firstOccurrence;
    const todayDate = new Date(todayStr);

    while (current <= todayDate) {
      const dateStr = formatDate(current);
      if (isAfter(dateStr, startAfter) && isBeforeOrEqual(dateStr, todayStr)) {
        dates.push(dateStr);
      }
      current = new Date(current);
      current.setDate(current.getDate() + interval);
    }
  }

  return dates;
}
