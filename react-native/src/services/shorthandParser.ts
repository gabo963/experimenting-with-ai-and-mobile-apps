import { Category, Account, ShorthandParseResult } from '../types';

const CURRENCY_SYMBOLS = ['$', '\u20AC', '\u00A3', '\u00A5', '\u20B9', '\u20A9', '\u20BA', '\u20B1', '\u20A6', '\u20AA'];

export function parseShorthand(
  input: string,
  categories: Category[],
  accounts: Account[],
  merchantHistory: string[],
  categoryUsageCount: Record<string, number>,
): ShorthandParseResult {
  const result: ShorthandParseResult = {
    amount: 0,
    categoryId: null,
    categoryName: null,
    merchant: '',
    accountId: null,
    accountName: null,
    note: '',
    confidence: 'low',
  };

  const trimmed = input.trim();
  if (!trimmed) { return result; }

  const { amount, remaining } = extractAmount(trimmed);
  result.amount = amount;

  if (amount === 0) { return result; }

  const parts = remaining.trim();

  const fromMatch = parts.match(/\bfrom\s+(.+)$/i);
  let textWithoutAccount = parts;
  if (fromMatch) {
    const accountName = fromMatch[1].trim();
    const matchedAccount = findAccount(accountName, accounts);
    if (matchedAccount) {
      result.accountId = matchedAccount.id;
      result.accountName = matchedAccount.name;
    }
    textWithoutAccount = parts.replace(/\bfrom\s+.+$/i, '').trim();
  }

  const atMatch = textWithoutAccount.match(/\bat\s+(.+)$/i);
  let textWithoutMerchant = textWithoutAccount;
  if (atMatch) {
    result.merchant = atMatch[1].trim();
    textWithoutMerchant = textWithoutAccount.replace(/\bat\s+.+$/i, '').trim();
  }

  if (textWithoutMerchant) {
    const categoryMatch = findCategory(textWithoutMerchant, categories, categoryUsageCount);
    if (categoryMatch) {
      result.categoryId = categoryMatch.id;
      result.categoryName = categoryMatch.name;
      result.confidence = 'high';
    } else if (!result.merchant) {
      const merchantMatch = findMerchant(textWithoutMerchant, merchantHistory);
      if (merchantMatch) {
        result.merchant = merchantMatch;
        result.confidence = 'medium';
      } else {
        result.merchant = textWithoutMerchant;
        result.confidence = 'low';
      }
    } else {
      result.note = textWithoutMerchant;
      result.confidence = result.merchant ? 'medium' : 'low';
    }
  }

  if (result.categoryId && result.amount > 0) {
    result.confidence = 'high';
  } else if (result.amount > 0) {
    result.confidence = 'medium';
  }

  return result;
}

function extractAmount(input: string): { amount: number; remaining: string } {
  const symbolPattern = CURRENCY_SYMBOLS.map(s => `\\${s}`).join('|');
  const amountRegex = new RegExp(
    `(?:${symbolPattern})?\\s*(\\d+(?:[.,]\\d{1,2})?)\\s*(?:${symbolPattern})?`,
    'i'
  );

  const match = input.match(amountRegex);
  if (!match) { return { amount: 0, remaining: input }; }

  const amountStr = match[1].replace(',', '.');
  const amount = Math.round(parseFloat(amountStr) * 100);
  const remaining = input.replace(match[0], '').trim();

  return { amount, remaining };
}

function findCategory(
  text: string,
  categories: Category[],
  usageCount: Record<string, number>,
): Category | null {
  const lower = text.toLowerCase();

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const exactMatch = expenseCategories.find(c =>
    c.keywords.some(k => k.toLowerCase() === lower)
  );
  if (exactMatch) { return exactMatch; }

  const partialMatches = expenseCategories.filter(c =>
    c.keywords.some(k => k.toLowerCase().startsWith(lower)) ||
    c.name.toLowerCase().startsWith(lower)
  );

  if (partialMatches.length === 0) { return null; }
  if (partialMatches.length === 1) { return partialMatches[0]; }

  partialMatches.sort((a, b) => {
    const aCount = usageCount[a.id] || 0;
    const bCount = usageCount[b.id] || 0;
    if (bCount !== aCount) { return bCount - aCount; }
    return a.name.localeCompare(b.name);
  });

  return partialMatches[0];
}

function findAccount(text: string, accounts: Account[]): Account | null {
  const lower = text.toLowerCase();
  const active = accounts.filter(a => a.status === 'active');

  return active.find(a => a.name.toLowerCase() === lower) ||
    active.find(a => a.name.toLowerCase().startsWith(lower)) ||
    null;
}

function findMerchant(text: string, merchantHistory: string[]): string | null {
  const lower = text.toLowerCase();
  return merchantHistory.find(m => m.toLowerCase() === lower) ||
    merchantHistory.find(m => m.toLowerCase().startsWith(lower)) ||
    null;
}
