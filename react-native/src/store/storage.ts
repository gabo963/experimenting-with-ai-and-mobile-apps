import { MMKV } from 'react-native-mmkv';

const STORE_KEY = 'money-app-store';

const DATA_KEYS = [
  'settings',
  'accounts',
  'transactions',
  'categories',
  'budgetRules',
  'recurringRules',
] as const;

let _mmkv: MMKV | null = null;

function getMMKV(): MMKV | null {
  if (!_mmkv) {
    try {
      _mmkv = new MMKV({ id: 'money-app' });
    } catch {
      return null;
    }
  }
  return _mmkv;
}

export function loadPersistedState(): Record<string, unknown> | null {
  const mmkv = getMMKV();
  if (!mmkv) return null;
  const raw = mmkv.getString(STORE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistState(state: Record<string, unknown>): void {
  const mmkv = getMMKV();
  if (!mmkv) return;
  const data: Record<string, unknown> = {};
  for (const key of DATA_KEYS) {
    if (key in state) {
      data[key] = state[key];
    }
  }
  mmkv.set(STORE_KEY, JSON.stringify(data));
}
