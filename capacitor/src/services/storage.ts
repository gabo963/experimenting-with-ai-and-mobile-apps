import { Preferences } from '@capacitor/preferences';

export const STORAGE_KEYS = {
  SETTINGS: 'app_settings',
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions',
  CATEGORIES: 'categories',
  BUDGET_RULES: 'budget_rules',
  RECURRING_RULES: 'recurring_rules',
  NOTIFICATIONS: 'notifications',
} as const;

export async function getData<T>(key: string): Promise<T | null> {
  const { value } = await Preferences.get({ key });
  if (value === null) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export async function setData<T>(key: string, value: T): Promise<void> {
  await Preferences.set({ key, value: JSON.stringify(value) });
}

export async function removeData(key: string): Promise<void> {
  await Preferences.remove({ key });
}
