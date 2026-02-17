import { v4 as uuidv4 } from 'uuid';
import { getData, setData, STORAGE_KEYS } from './storage';
import { getDefaultCategories } from '../utils/defaults';
import {
  Account, AppSettings, BudgetRule, Category,
  RecurringNotification, RecurringRule, Transaction, TransactionLineItem,
} from '../models/types';

const K = STORAGE_KEYS;

// ── helpers ────────────────────────────────────────────────
async function accounts(): Promise<Account[]> { return (await getData<Account[]>(K.ACCOUNTS)) ?? []; }
async function transactions(): Promise<Transaction[]> { return (await getData<Transaction[]>(K.TRANSACTIONS)) ?? []; }
async function categories(): Promise<Category[]> { return (await getData<Category[]>(K.CATEGORIES)) ?? []; }
async function budgetRules(): Promise<BudgetRule[]> { return (await getData<BudgetRule[]>(K.BUDGET_RULES)) ?? []; }
async function recurringRules(): Promise<RecurringRule[]> { return (await getData<RecurringRule[]>(K.RECURRING_RULES)) ?? []; }
async function notifications(): Promise<RecurringNotification[]> { return (await getData<RecurringNotification[]>(K.NOTIFICATIONS)) ?? []; }

function applyBalanceDelta(list: Account[], id: string, delta: number): Account[] {
  return list.map(a => a.id === id ? { ...a, balance: a.balance + delta } : a);
}

function reverseBalanceEffect(accts: Account[], tx: Transaction): Account[] {
  let updated = accts;
  if (tx.type === 'expense') {
    updated = applyBalanceDelta(updated, tx.accountId, tx.amount);
  } else if (tx.type === 'income' && tx.toAccountId) {
    updated = applyBalanceDelta(updated, tx.toAccountId, -tx.amount);
  } else if (tx.type === 'transfer' && tx.toAccountId) {
    updated = applyBalanceDelta(updated, tx.accountId, tx.amount);
    updated = applyBalanceDelta(updated, tx.toAccountId, -tx.amount);
  }
  return updated;
}

function applyBalanceEffect(accts: Account[], tx: Transaction): Account[] {
  let updated = accts;
  if (tx.type === 'expense') {
    updated = applyBalanceDelta(updated, tx.accountId, -tx.amount);
  } else if (tx.type === 'income' && tx.toAccountId) {
    updated = applyBalanceDelta(updated, tx.toAccountId, tx.amount);
  } else if (tx.type === 'transfer' && tx.toAccountId) {
    updated = applyBalanceDelta(updated, tx.accountId, -tx.amount);
    updated = applyBalanceDelta(updated, tx.toAccountId, tx.amount);
  }
  return updated;
}

// ── exported db ────────────────────────────────────────────
export const db = {
  // ── Settings ──
  async getSettings(): Promise<AppSettings | null> { return getData<AppSettings>(K.SETTINGS); },
  async saveSettings(s: AppSettings): Promise<void> { await setData(K.SETTINGS, s); },

  // ── Accounts ──
  async getAccounts(): Promise<Account[]> { return accounts(); },
  async getActiveAccounts(): Promise<Account[]> { return (await accounts()).filter(a => a.status === 'active'); },
  async getAccount(id: string): Promise<Account | null> { return (await accounts()).find(a => a.id === id) ?? null; },

  async createAccount(data: { name: string; type: Account['type']; balance: number; creditLimit: number | null }): Promise<Account> {
    const list = await accounts();
    const acct: Account = {
      id: uuidv4(), name: data.name, type: data.type,
      balance: data.balance, creditLimit: data.creditLimit,
      status: 'active', createdAt: new Date().toISOString(),
    };
    list.push(acct);
    await setData(K.ACCOUNTS, list);
    return acct;
  },

  async updateAccount(id: string, partial: Partial<Pick<Account, 'name' | 'creditLimit'>>): Promise<Account> {
    const list = await accounts();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Account not found');
    list[idx] = { ...list[idx], ...partial };
    await setData(K.ACCOUNTS, list);
    return list[idx];
  },

  async closeAccount(id: string): Promise<void> {
    const list = await accounts();
    const activeCount = list.filter(a => a.status === 'active').length;
    if (activeCount <= 1) throw new Error('Cannot close the only active account');
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Account not found');
    list[idx] = { ...list[idx], status: 'closed' };
    await setData(K.ACCOUNTS, list);
  },

  async updateAccountBalance(id: string, deltaCents: number): Promise<void> {
    const list = await accounts();
    await setData(K.ACCOUNTS, applyBalanceDelta(list, id, deltaCents));
  },

  // ── Transactions ──
  async getTransactions(): Promise<Transaction[]> { return transactions(); },
  async getTransaction(id: string): Promise<Transaction | null> { return (await transactions()).find(t => t.id === id) ?? null; },

  async createTransaction(data: Omit<Transaction, 'id'>): Promise<Transaction> {
    const tx: Transaction = { ...data, id: uuidv4() };
    const [txList, acctList] = await Promise.all([transactions(), accounts()]);
    txList.push(tx);
    const updatedAccts = applyBalanceEffect(acctList, tx);
    await Promise.all([setData(K.TRANSACTIONS, txList), setData(K.ACCOUNTS, updatedAccts)]);
    return tx;
  },

  async updateTransaction(id: string, data: Partial<Omit<Transaction, 'id'>>): Promise<Transaction> {
    const [txList, acctList] = await Promise.all([transactions(), accounts()]);
    const idx = txList.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Transaction not found');
    const old = txList[idx];
    let updated = reverseBalanceEffect(acctList, old);
    const newTx: Transaction = { ...old, ...data };
    updated = applyBalanceEffect(updated, newTx);
    txList[idx] = newTx;
    await Promise.all([setData(K.TRANSACTIONS, txList), setData(K.ACCOUNTS, updated)]);
    return newTx;
  },

  async deleteTransaction(id: string): Promise<void> {
    const [txList, acctList] = await Promise.all([transactions(), accounts()]);
    const idx = txList.findIndex(t => t.id === id);
    if (idx === -1) return;
    const old = txList[idx];
    const updated = reverseBalanceEffect(acctList, old);
    txList.splice(idx, 1);
    await Promise.all([setData(K.TRANSACTIONS, txList), setData(K.ACCOUNTS, updated)]);
  },

  async getTransactionsByAccount(accountId: string): Promise<Transaction[]> {
    return (await transactions()).filter(t => t.accountId === accountId || t.toAccountId === accountId);
  },

  async getTransactionsByDateRange(start: string, end: string): Promise<Transaction[]> {
    return (await transactions()).filter(t => t.date >= start && t.date <= end);
  },

  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    return (await transactions()).filter(t => t.lineItems.some(li => li.categoryId === categoryId));
  },

  async getMerchantHistory(): Promise<string[]> {
    const txs = await transactions();
    const set = new Set<string>();
    for (const t of txs) { if (t.merchant) set.add(t.merchant); }
    return Array.from(set);
  },

  // ── Categories ──
  async getCategories(): Promise<Category[]> { return (await categories()).sort((a, b) => a.sortOrder - b.sortOrder); },
  async getExpenseCategories(): Promise<Category[]> { return (await this.getCategories()).filter(c => c.type === 'expense'); },
  async getIncomeCategories(): Promise<Category[]> { return (await this.getCategories()).filter(c => c.type === 'income'); },

  async createCategory(data: Omit<Category, 'id'>): Promise<Category> {
    const list = await categories();
    const cat: Category = { ...data, id: uuidv4() };
    list.push(cat);
    await setData(K.CATEGORIES, list);
    return cat;
  },

  async updateCategory(id: string, partial: Partial<Omit<Category, 'id'>>): Promise<Category> {
    const list = await categories();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Category not found');
    list[idx] = { ...list[idx], ...partial };
    await setData(K.CATEGORIES, list);
    return list[idx];
  },

  async deleteCategory(id: string): Promise<void> {
    const list = await categories();
    await setData(K.CATEGORIES, list.filter(c => c.id !== id));
    // Also clean up budgets for this category
    const br = await budgetRules();
    await setData(K.BUDGET_RULES, br.filter(b => b.categoryId !== id));
  },

  async reassignCategory(fromId: string, toId: string): Promise<void> {
    const txList = await transactions();
    for (const tx of txList) {
      for (const li of tx.lineItems) {
        if (li.categoryId === fromId) li.categoryId = toId;
      }
    }
    await setData(K.TRANSACTIONS, txList);
  },

  async getCategoryTransactionCount(id: string): Promise<number> {
    return (await transactions()).filter(t => t.lineItems.some(li => li.categoryId === id)).length;
  },

  async reorderCategories(orderedIds: string[]): Promise<void> {
    const list = await categories();
    const map = new Map(list.map(c => [c.id, c]));
    orderedIds.forEach((id, i) => {
      const c = map.get(id);
      if (c) c.sortOrder = i;
    });
    await setData(K.CATEGORIES, list);
  },

  async initDefaultCategories(): Promise<void> {
    const list = await categories();
    if (list.length > 0) return;
    await setData(K.CATEGORIES, getDefaultCategories());
  },

  // ── Budget Rules ──
  async getBudgetRules(): Promise<BudgetRule[]> { return budgetRules(); },

  async getBudgetForCategoryMonth(categoryId: string, month: string): Promise<BudgetRule | null> {
    return (await budgetRules()).find(b => b.categoryId === categoryId && b.month === month) ?? null;
  },

  async setBudget(categoryId: string, month: string, limitCents: number): Promise<BudgetRule> {
    const list = await budgetRules();
    const idx = list.findIndex(b => b.categoryId === categoryId && b.month === month);
    if (idx >= 0) {
      list[idx] = { ...list[idx], monthlyLimit: limitCents };
      await setData(K.BUDGET_RULES, list);
      return list[idx];
    }
    const rule: BudgetRule = { id: uuidv4(), categoryId, monthlyLimit: limitCents, month };
    list.push(rule);
    await setData(K.BUDGET_RULES, list);
    return rule;
  },

  async deleteBudget(id: string): Promise<void> {
    const list = await budgetRules();
    await setData(K.BUDGET_RULES, list.filter(b => b.id !== id));
  },

  async getSpentInCategoryForMonth(categoryId: string, month: string): Promise<number> {
    const txs = await transactions();
    let total = 0;
    for (const tx of txs) {
      if (tx.type !== 'expense') continue;
      if (tx.date.substring(0, 7) !== month) continue;
      for (const li of tx.lineItems) {
        if (li.categoryId === categoryId) total += li.amount;
      }
    }
    return total;
  },

  // ── Recurring Rules ──
  async getRecurringRules(): Promise<RecurringRule[]> { return recurringRules(); },
  async getActiveRecurringRules(): Promise<RecurringRule[]> { return (await recurringRules()).filter(r => r.status === 'active'); },

  async createRecurringRule(data: Omit<RecurringRule, 'id' | 'lastProcessedDate'>): Promise<RecurringRule> {
    const list = await recurringRules();
    const rule: RecurringRule = { ...data, id: uuidv4(), lastProcessedDate: null };
    list.push(rule);
    await setData(K.RECURRING_RULES, list);
    return rule;
  },

  async updateRecurringRule(id: string, partial: Partial<Omit<RecurringRule, 'id'>>): Promise<RecurringRule> {
    const list = await recurringRules();
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Recurring rule not found');
    list[idx] = { ...list[idx], ...partial };
    await setData(K.RECURRING_RULES, list);
    return list[idx];
  },

  async deleteRecurringRule(id: string): Promise<void> {
    const list = await recurringRules();
    await setData(K.RECURRING_RULES, list.filter(r => r.id !== id));
  },

  // ── Notifications ──
  async getNotifications(): Promise<RecurringNotification[]> { return notifications(); },

  async addNotification(message: string): Promise<void> {
    const list = await notifications();
    list.unshift({ id: uuidv4(), message, createdAt: new Date().toISOString(), dismissed: false });
    await setData(K.NOTIFICATIONS, list);
  },

  async dismissNotification(id: string): Promise<void> {
    const list = await notifications();
    const n = list.find(x => x.id === id);
    if (n) n.dismissed = true;
    await setData(K.NOTIFICATIONS, list);
  },
};
