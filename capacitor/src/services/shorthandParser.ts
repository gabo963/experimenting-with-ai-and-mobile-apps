import type { Account, Category } from '../models/types';

export interface ParsedExpense {
  amount: number | null;
  categoryId: string | null;
  merchant: string;
  accountId: string | null;
  note: string;
  confidence: 'full' | 'partial' | 'needs-category';
}

interface AmountExtraction {
  amount: number | null;
  remainder: string;
}

interface CategoryMatch {
  categoryId: string;
  matchedText: string;
}

interface NamedMatch {
  id: string;
  matchedText: string;
}

const AMOUNT_PATTERN = /(?:^|\s)([$€£]?\d+(?:[.,]\d{1,2})?)(?=\s|$)/i;

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function removeOnceCaseInsensitive(source: string, snippet: string): string {
  const normalizedSnippet = normalizeText(snippet);
  if (!normalizedSnippet) {
    return source.trim();
  }

  const regex = new RegExp(`\\b${escapeRegExp(normalizedSnippet)}\\b`, 'i');
  const normalizedSource = source.replace(/\s+/g, ' ').trim();
  const removed = normalizedSource.replace(regex, ' ').replace(/\s+/g, ' ').trim();
  return removed;
}

function parseCurrencyToCents(value: string): number | null {
  const withoutSymbol = value.replace(/[$€£]/g, '').trim();
  if (!withoutSymbol) {
    return null;
  }

  let normalized = withoutSymbol;
  if (normalized.includes(',') && normalized.includes('.')) {
    normalized = normalized.replace(/,/g, '');
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.');
  }

  const amountFloat = Number(normalized);
  if (Number.isNaN(amountFloat)) {
    return null;
  }

  return Math.round(amountFloat * 100);
}

function extractAmount(input: string): AmountExtraction {
  const match = AMOUNT_PATTERN.exec(input);
  if (!match) {
    return { amount: null, remainder: normalizeText(input) };
  }

  const amount = parseCurrencyToCents(match[1]);
  const startIndex = match.index + match[0].indexOf(match[1]);
  const endIndex = startIndex + match[1].length;
  const before = input.slice(0, startIndex);
  const after = input.slice(endIndex);
  const remainder = `${before} ${after}`.replace(/\s+/g, ' ').trim();

  return {
    amount,
    remainder: normalizeText(remainder),
  };
}

function scoreTermMatch(candidate: string, term: string): number {
  if (!candidate || !term) {
    return 0;
  }

  if (candidate === term) {
    return 400;
  }

  if (candidate.includes(` ${term} `) || candidate.startsWith(`${term} `) || candidate.endsWith(` ${term}`)) {
    return 320;
  }

  if (term.startsWith(candidate) && candidate.length >= 2) {
    return 280;
  }

  if (candidate.startsWith(term) && term.length >= 2) {
    return 260;
  }

  if (term.includes(candidate) && candidate.length >= 2) {
    return 230;
  }

  if (candidate.includes(term) && term.length >= 2) {
    return 220;
  }

  return 0;
}

function findCategoryMatch(input: string, categories: Category[]): CategoryMatch | null {
  const candidate = normalizeText(input);
  if (!candidate) {
    return null;
  }

  let best: { category: Category; matchedText: string; score: number } | null = null;

  for (const category of categories) {
    const terms = Array.from(new Set([category.name, ...category.keywords].map(normalizeText))).filter(Boolean);
    for (const term of terms) {
      const score = scoreTermMatch(candidate, term);
      if (score === 0) {
        continue;
      }

      if (!best || score > best.score || (score === best.score && category.name.localeCompare(best.category.name) < 0)) {
        best = { category, matchedText: term, score };
      }
    }
  }

  if (!best) {
    return null;
  }

  return {
    categoryId: best.category.id,
    matchedText: best.matchedText,
  };
}

function findAccountMatch(input: string, accounts: Account[]): NamedMatch | null {
  const candidate = normalizeText(input);
  if (!candidate) {
    return null;
  }

  let best: { account: Account; score: number } | null = null;

  for (const account of accounts) {
    const accountName = normalizeText(account.name);
    const score = scoreTermMatch(candidate, accountName);
    if (score === 0) {
      continue;
    }

    if (!best || score > best.score || (score === best.score && account.name.localeCompare(best.account.name) < 0)) {
      best = { account, score };
    }
  }

  if (!best) {
    return null;
  }

  return {
    id: best.account.id,
    matchedText: best.account.name,
  };
}

function findMerchantInHistory(input: string, merchantHistory: string[]): string | null {
  const candidate = normalizeText(input);
  if (!candidate) {
    return null;
  }

  let best: { merchant: string; score: number } | null = null;

  for (const merchant of merchantHistory) {
    const merchantName = normalizeText(merchant);
    const score = scoreTermMatch(candidate, merchantName);
    if (score === 0) {
      continue;
    }

    if (!best || score > best.score || (score === best.score && merchant.length > best.merchant.length)) {
      best = { merchant, score };
    }
  }

  return best ? best.merchant : null;
}

function splitByKeyword(input: string, keyword: 'at' | 'from'): { before: string; after: string } | null {
  const pattern = new RegExp(`\\s${keyword}\\s`, 'i');
  const match = pattern.exec(input);
  if (!match) {
    return null;
  }

  const before = input.slice(0, match.index).trim();
  const after = input.slice(match.index + match[0].length).trim();
  return { before, after };
}

export function parseShorthand(
  input: string,
  categories: Category[],
  accounts: Account[],
  merchantHistory: string[]
): ParsedExpense {
  const raw = input.trim();
  if (!raw) {
    return {
      amount: null,
      categoryId: null,
      merchant: '',
      accountId: null,
      note: '',
      confidence: 'partial',
    };
  }

  const fromSplit = splitByKeyword(raw, 'from');
  const mainPart = fromSplit ? fromSplit.before : raw;
  const accountPart = fromSplit ? fromSplit.after : '';

  const accountMatch = accountPart ? findAccountMatch(accountPart, accounts) : null;
  const accountId = accountMatch ? accountMatch.id : null;

  const atSplit = splitByKeyword(mainPart, 'at');
  const parseTarget = atSplit ? atSplit.before : mainPart;
  const merchantPhrase = atSplit ? atSplit.after : '';

  const amountExtraction = extractAmount(parseTarget);
  const amount = amountExtraction.amount;

  const categoryMatch = findCategoryMatch(amountExtraction.remainder, categories);
  const categoryId = categoryMatch ? categoryMatch.categoryId : null;

  const merchantFromAt = merchantPhrase ? (findMerchantInHistory(merchantPhrase, merchantHistory) ?? merchantPhrase.trim()) : '';
  const merchantFromHistory = !merchantFromAt && amountExtraction.remainder
    ? findMerchantInHistory(amountExtraction.remainder, merchantHistory)
    : null;
  const merchant = merchantFromAt || merchantFromHistory || '';

  let noteWorking = amountExtraction.remainder;
  if (categoryMatch) {
    noteWorking = removeOnceCaseInsensitive(noteWorking, categoryMatch.matchedText);
  }
  if (merchantFromHistory) {
    noteWorking = removeOnceCaseInsensitive(noteWorking, merchantFromHistory);
  }

  const noteParts: string[] = [];
  if (noteWorking) {
    noteParts.push(noteWorking);
  }
  if (accountPart && !accountMatch) {
    noteParts.push(accountPart);
  }
  const note = noteParts.join(' ').trim();

  const merchantMatchedFromHistory = Boolean(merchantFromHistory) || (Boolean(merchantFromAt) && Boolean(findMerchantInHistory(merchantPhrase, merchantHistory)));

  let confidence: ParsedExpense['confidence'] = 'partial';
  if (amount !== null && categoryId !== null) {
    confidence = 'full';
  } else if (amount !== null && merchantMatchedFromHistory) {
    confidence = 'needs-category';
  } else if (amount !== null) {
    confidence = 'partial';
  }

  return {
    amount,
    categoryId,
    merchant,
    accountId,
    note,
    confidence,
  };
}
