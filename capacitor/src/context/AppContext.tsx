import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  AppSettings, Account, Transaction, Category, BudgetRule, RecurringRule, RecurringNotification,
} from '../models/types';
import { db } from '../services/database';
import { processRecurringRules } from '../services/recurringEngine';
import { today } from '../utils/dates';

export interface AppState {
  settings: AppSettings | null;
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  budgetRules: BudgetRule[];
  recurringRules: RecurringRule[];
  notifications: RecurringNotification[];
  loading: boolean;
}

interface AppContextType extends AppState {
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType>({
  settings: null, accounts: [], transactions: [], categories: [],
  budgetRules: [], recurringRules: [], notifications: [], loading: true,
  refreshData: async () => {},
});

export function useAppContext(): AppContextType {
  return useContext(AppContext);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    settings: null, accounts: [], transactions: [], categories: [],
    budgetRules: [], recurringRules: [], notifications: [], loading: true,
  });

  const loadData = useCallback(async () => {
    const [settings, accts, txs, cats, brs, rrs, notifs] = await Promise.all([
      db.getSettings(), db.getAccounts(), db.getTransactions(),
      db.getCategories(), db.getBudgetRules(), db.getRecurringRules(), db.getNotifications(),
    ]);
    setState({ settings, accounts: accts, transactions: txs, categories: cats,
      budgetRules: brs, recurringRules: rrs, notifications: notifs, loading: false });
    return { settings, rrs, cats };
  }, []);

  const refreshData = useCallback(async () => {
    await loadData();
  }, [loadData]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await db.initDefaultCategories();
      const { settings, rrs, cats } = await loadData();
      if (!mounted) return;
      // Process recurring rules on launch
      if (settings?.setupComplete) {
        const activeRules = rrs.filter(r => r.status === 'active');
        if (activeRules.length > 0) {
          const result = await processRecurringRules(
            activeRules, cats, today(),
            (data) => db.createTransaction(data),
            (id, partial) => db.updateRecurringRule(id, partial),
          );
          if (result.message) {
            await db.addNotification(result.message);
            if (mounted) await loadData();
          }
        }
      }
    })();
    return () => { mounted = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AppContext.Provider value={{ ...state, refreshData }}>
      {children}
    </AppContext.Provider>
  );
}
