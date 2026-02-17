import { Category } from '../models/types';

// Use stable IDs so they don't change on every import
export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: 'default-housing', name: 'Housing', type: 'expense', color: '#8B5E3C', icon: 'home', keywords: ['housing', 'rent', 'mortgage', 'home', 'property tax'], sortOrder: 0 },
  { id: 'default-groceries', name: 'Groceries', type: 'expense', color: '#2E8B57', icon: 'cart', keywords: ['groceries', 'grocery', 'groc', 'food shopping', 'market'], sortOrder: 1 },
  { id: 'default-transport', name: 'Transport', type: 'expense', color: '#1F6AA5', icon: 'car', keywords: ['transport', 'transit', 'uber', 'lyft', 'gas', 'fuel', 'car'], sortOrder: 2 },
  { id: 'default-dining', name: 'Dining Out', type: 'expense', color: '#C1662A', icon: 'restaurant', keywords: ['dining', 'restaurant', 'takeout', 'coffee', 'cafe', 'dining out'], sortOrder: 3 },
  { id: 'default-entertainment', name: 'Entertainment', type: 'expense', color: '#7B3FA1', icon: 'film', keywords: ['entertainment', 'movies', 'concerts', 'hobbies', 'games', 'fun'], sortOrder: 4 },
  { id: 'default-health', name: 'Health', type: 'expense', color: '#D64550', icon: 'fitness', keywords: ['health', 'medical', 'pharmacy', 'doctor', 'fitness', 'gym'], sortOrder: 5 },
  { id: 'default-utilities', name: 'Utilities', type: 'expense', color: '#2A9D8F', icon: 'flash', keywords: ['utilities', 'electric', 'electricity', 'water', 'internet', 'phone'], sortOrder: 6 },
  { id: 'default-shopping', name: 'Shopping', type: 'expense', color: '#AA4E8A', icon: 'bag', keywords: ['shopping', 'clothes', 'clothing', 'electronics', 'retail'], sortOrder: 7 },
  { id: 'default-education', name: 'Education', type: 'expense', color: '#4C6EDB', icon: 'school', keywords: ['education', 'tuition', 'books', 'courses', 'school'], sortOrder: 8 },
  { id: 'default-subscriptions', name: 'Subscriptions', type: 'expense', color: '#6C757D', icon: 'card', keywords: ['subscriptions', 'subscription', 'streaming', 'membership'], sortOrder: 9 },
  { id: 'default-other-expense', name: 'Other', type: 'expense', color: '#495057', icon: 'ellipsis-horizontal', keywords: ['other', 'misc', 'miscellaneous'], sortOrder: 10 },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'default-salary', name: 'Salary', type: 'income', color: '#157347', icon: 'cash', keywords: ['salary', 'paycheck', 'pay', 'wage'], sortOrder: 0 },
  { id: 'default-freelance', name: 'Freelance', type: 'income', color: '#0C63E7', icon: 'briefcase', keywords: ['freelance', 'contract', 'gig', 'client'], sortOrder: 1 },
  { id: 'default-gift', name: 'Gift', type: 'income', color: '#B02A37', icon: 'gift', keywords: ['gift', 'present'], sortOrder: 2 },
  { id: 'default-refund', name: 'Refund', type: 'income', color: '#055160', icon: 'refresh', keywords: ['refund', 'reimbursement', 'return'], sortOrder: 3 },
  { id: 'default-investment', name: 'Investment', type: 'income', color: '#664D03', icon: 'trending-up', keywords: ['investment', 'dividend', 'interest', 'capital gains'], sortOrder: 4 },
  { id: 'default-other-income', name: 'Other (Income)', type: 'income', color: '#343A40', icon: 'help-circle', keywords: ['other income', 'misc income'], sortOrder: 5 },
];

export function getDefaultCategories(): Category[] {
  return [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];
}
