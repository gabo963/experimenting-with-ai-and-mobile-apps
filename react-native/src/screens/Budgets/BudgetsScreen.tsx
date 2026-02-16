import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, BudgetStatus } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatMonthDisplay(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}

function getStatusColor(status: BudgetStatus): string {
  switch (status) {
    case 'over-budget': return '#FF3B30';
    case 'warning': return '#FF9500';
    default: return '#34C759';
  }
}

function getStatus(percentage: number): BudgetStatus {
  if (percentage >= 100) return 'over-budget';
  if (percentage >= 80) return 'warning';
  return 'normal';
}

interface BudgetedItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
  limit: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
  ruleId: string;
}

interface UnbudgetedItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
}

export default function BudgetsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);
  const budgetRules = useStore((s) => s.budgetRules);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();

  const { budgeted, unbudgeted, totalBudgeted, totalSpent } = useMemo(() => {
    const budgetedItems: BudgetedItem[] = [];
    const unbudgetedItems: UnbudgetedItem[] = [];
    let sumBudgeted = 0;
    let sumSpent = 0;

    for (const cat of expenseCategories) {
      const budget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      const spent = useStore.getState().getSpentForCategory(cat.id, currentMonth);

      if (budget) {
        const remaining = budget.monthlyLimit - spent;
        const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
        budgetedItems.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
          limit: budget.monthlyLimit,
          remaining,
          percentage,
          status: getStatus(percentage),
          ruleId: budget.id,
        });
        sumBudgeted += budget.monthlyLimit;
        sumSpent += spent;
      } else if (spent > 0) {
        unbudgetedItems.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
        });
      }
    }

    budgetedItems.sort((a, b) => {
      const aOver = a.status === 'over-budget' ? 1 : 0;
      const bOver = b.status === 'over-budget' ? 1 : 0;
      if (aOver !== bOver) return bOver - aOver;
      return b.percentage - a.percentage;
    });

    unbudgetedItems.sort((a, b) => b.spent - a.spent);

    return {
      budgeted: budgetedItems,
      unbudgeted: unbudgetedItems,
      totalBudgeted: sumBudgeted,
      totalSpent: sumSpent,
    };
  }, [expenseCategories, budgetRules, currentMonth]);

  const overallPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
  const overallStatus = getStatus(overallPercentage);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Budgets</Text>
          <Text style={styles.monthLabel}>{formatMonthDisplay(currentMonth)}</Text>
        </View>

        {budgeted.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Spent</Text>
                <Text style={styles.summaryValue}>
                  {currency ? formatCurrency(totalSpent, currency) : '--'}
                </Text>
              </View>
              <View style={styles.summaryRight}>
                <Text style={styles.summaryLabel}>Budgeted</Text>
                <Text style={styles.summaryValue}>
                  {currency ? formatCurrency(totalBudgeted, currency) : '--'}
                </Text>
              </View>
            </View>
            <View style={styles.summaryBarTrack}>
              <View
                style={[
                  styles.summaryBarFill,
                  {
                    width: `${Math.min(overallPercentage, 100)}%`,
                    backgroundColor: getStatusColor(overallStatus),
                  },
                ]}
              />
            </View>
            <Text style={[styles.summaryPercent, { color: getStatusColor(overallStatus) }]}>
              {Math.round(overallPercentage)}% used
            </Text>
          </View>
        )}

        {budgeted.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Budgeted Categories</Text>
              <Text style={styles.sectionCount}>{budgeted.length}</Text>
            </View>
            {budgeted.map((item) => {
              const barColor = getStatusColor(item.status);
              const barWidth = Math.min(item.percentage, 100);
              const isOver = item.status === 'over-budget';
              const overAmount = isOver ? item.spent - item.limit : 0;

              return (
                <TouchableOpacity
                  key={item.categoryId}
                  style={styles.budgetCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('BudgetForm', { categoryId: item.categoryId })}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardLeft}>
                      <View style={[styles.iconBubble, { backgroundColor: `${item.categoryColor}18` }]}>
                        <Icon name={item.categoryIcon} size={18} color={item.categoryColor} />
                      </View>
                      <Text style={styles.cardCategoryName}>{item.categoryName}</Text>
                    </View>
                    <Text style={[styles.cardPercentage, { color: barColor }]}>
                      {Math.round(item.percentage)}%
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[styles.progressFill, { width: `${barWidth}%`, backgroundColor: barColor }]}
                    />
                  </View>

                  <View style={styles.cardBottom}>
                    <Text style={styles.cardSpentText}>
                      {currency ? formatCurrency(item.spent, currency) : '--'}
                      <Text style={styles.cardLimitText}>
                        {' / '}{currency ? formatCurrency(item.limit, currency) : '--'}
                      </Text>
                    </Text>
                    {isOver ? (
                      <Text style={[styles.cardRemainingText, { color: '#FF3B30' }]}>
                        Over by {currency ? formatCurrency(overAmount, currency) : '--'}
                      </Text>
                    ) : (
                      <Text style={styles.cardRemainingText}>
                        {currency ? formatCurrency(item.remaining, currency) : '--'} remaining
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {unbudgeted.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Unbudgeted Spending</Text>
              <Text style={styles.sectionCount}>{unbudgeted.length}</Text>
            </View>
            {unbudgeted.map((item) => (
              <View key={item.categoryId} style={styles.unbudgetedCard}>
                <View style={styles.unbudgetedLeft}>
                  <View style={[styles.iconBubble, { backgroundColor: `${item.categoryColor}18` }]}>
                    <Icon name={item.categoryIcon} size={18} color={item.categoryColor} />
                  </View>
                  <View style={styles.unbudgetedInfo}>
                    <Text style={styles.cardCategoryName}>{item.categoryName}</Text>
                    <Text style={styles.unbudgetedSpent}>
                      {currency ? formatCurrency(item.spent, currency) : '--'} spent
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.setBudgetButton}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('BudgetForm', { categoryId: item.categoryId })}
                >
                  <Text style={styles.setBudgetText}>Set Budget</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {budgeted.length === 0 && unbudgeted.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Icon name="pie-chart-outline" size={40} color="#C7C7CC" />
            </View>
            <Text style={styles.emptyTitle}>No budgets yet</Text>
            <Text style={styles.emptySubtitle}>
              Set monthly limits for your expense categories to track spending
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('BudgetForm', {})}
      >
        <Icon name="add" size={22} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add Budget</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#8E8E93',
    marginTop: 2,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  summaryBarTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  summaryBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  summaryPercent: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  budgetCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardCategoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  cardPercentage: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSpentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  cardLimitText: {
    fontWeight: '400',
    color: '#8E8E93',
  },
  cardRemainingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  unbudgetedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  unbudgetedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  unbudgetedInfo: {
    flex: 1,
  },
  unbudgetedSpent: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  setBudgetButton: {
    backgroundColor: '#007AFF12',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    marginLeft: 12,
  },
  setBudgetText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
