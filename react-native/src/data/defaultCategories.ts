import { Category } from '../types';
import { generateId } from '../utils/id';

export function createDefaultCategories(): Category[] {
  const expenseCategories: Array<{ name: string; icon: string; color: string; keywords: string[] }> = [
    { name: 'Housing', icon: 'home', color: '#4A90D9', keywords: ['housing', 'rent', 'mortgage', 'property'] },
    { name: 'Groceries', icon: 'cart', color: '#50C878', keywords: ['groceries', 'grocery', 'groc', 'food'] },
    { name: 'Transport', icon: 'car', color: '#FF8C00', keywords: ['transport', 'gas', 'uber', 'lyft', 'transit', 'taxi', 'bus'] },
    { name: 'Dining Out', icon: 'restaurant', color: '#FF6B6B', keywords: ['dining', 'restaurant', 'coffee', 'cafe', 'eat', 'lunch', 'dinner', 'breakfast'] },
    { name: 'Entertainment', icon: 'film', color: '#9B59B6', keywords: ['entertainment', 'movies', 'concert', 'hobby', 'fun', 'game'] },
    { name: 'Health', icon: 'heart', color: '#E74C3C', keywords: ['health', 'medical', 'pharmacy', 'fitness', 'gym', 'doctor'] },
    { name: 'Utilities', icon: 'flash', color: '#F39C12', keywords: ['utilities', 'electricity', 'water', 'internet', 'phone', 'electric', 'wifi'] },
    { name: 'Shopping', icon: 'bag', color: '#E91E63', keywords: ['shopping', 'clothing', 'clothes', 'electronics', 'retail'] },
    { name: 'Education', icon: 'school', color: '#3F51B5', keywords: ['education', 'tuition', 'books', 'course', 'school', 'class'] },
    { name: 'Subscriptions', icon: 'refresh', color: '#00BCD4', keywords: ['subscriptions', 'subscription', 'streaming', 'membership', 'netflix', 'spotify'] },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6', keywords: ['other', 'misc', 'miscellaneous'] },
  ];

  const incomeCategories: Array<{ name: string; icon: string; color: string; keywords: string[] }> = [
    { name: 'Salary', icon: 'briefcase', color: '#27AE60', keywords: ['salary', 'paycheck', 'wages'] },
    { name: 'Freelance', icon: 'laptop', color: '#2ECC71', keywords: ['freelance', 'contract', 'gig'] },
    { name: 'Gift', icon: 'gift', color: '#E91E63', keywords: ['gift'] },
    { name: 'Refund', icon: 'return-down-back', color: '#3498DB', keywords: ['refund', 'return', 'reimbursement'] },
    { name: 'Investment', icon: 'trending-up', color: '#8E44AD', keywords: ['investment', 'dividend', 'interest', 'capital'] },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6', keywords: ['other'] },
  ];

  const categories: Category[] = [];

  expenseCategories.forEach((cat, index) => {
    categories.push({
      id: generateId(),
      name: cat.name,
      type: 'expense',
      icon: cat.icon,
      color: cat.color,
      keywords: cat.keywords,
      sortOrder: index,
      isDefault: true,
    });
  });

  incomeCategories.forEach((cat, index) => {
    categories.push({
      id: generateId(),
      name: cat.name,
      type: 'income',
      icon: cat.icon,
      color: cat.color,
      keywords: cat.keywords,
      sortOrder: index,
      isDefault: true,
    });
  });

  return categories;
}
