import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { formatDisplayDate, getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  cash: 'Cash',
  'debit-checking': 'Checking',
  savings: 'Savings',
  'credit-card': 'Credit Card',
};

const ACCOUNT_TYPE_ICONS: Record<string, string> = {
  cash: 'cash-outline',
  'debit-checking': 'card-outline',
  savings: 'wallet-outline',
  'credit-card': 'card-outline',
};

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);

  const netWorth = useMemo(() => {
    return allAccounts
      .filter((a) => a.status === 'active')
      .reduce((total, account) => {
        if (account.type === 'credit-card') {
          return total - account.balance;
        }
        return total + account.balance;
      }, 0);
  }, [allAccounts]);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const recentTransactions = useMemo(
    () => [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    [transactions],
  );

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();

  const budgetAlerts = useMemo(() => {
    const alerts: Array<{
      categoryId: string;
      categoryName: string;
      categoryIcon: string;
      categoryColor: string;
      spent: number;
      limit: number;
      percentage: number;
    }> = [];

    for (const cat of expenseCategories) {
      const budget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      if (!budget) continue;
      const spent = useStore.getState().getSpentForCategory(cat.id, currentMonth);
      const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
      if (percentage >= 80) {
        alerts.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
          limit: budget.monthlyLimit,
          percentage,
        });
      }
    }

    return alerts.sort((a, b) => b.percentage - a.percentage);
  }, [expenseCategories, currentMonth]);

  const navigateToTab = (tab: keyof MainTabParamList) => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate(tab);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Overview</Text>
        </View>

        <View style={styles.netWorthCard}>
          <View style={styles.netWorthLabelRow}>
            <Icon name="analytics-outline" size={16} color="rgba(255,255,255,0.7)" />
            <Text style={styles.netWorthLabel}>Net Worth</Text>
          </View>
          <Text style={styles.netWorthValue}>
            {currency ? formatCurrency(netWorth, currency) : '--'}
          </Text>
          <View style={styles.netWorthAccentLine} />
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Accounts</Text>
            <Text style={styles.sectionCount}>{accounts.length}</Text>
          </View>
          {accounts.map((account) => (
            <TouchableOpacity
              key={account.id}
              style={styles.accountCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('AccountDetail', { accountId: account.id })}
            >
              <View style={styles.accountLeft}>
                <View style={[
                  styles.accountIconContainer,
                  account.type === 'credit-card' && styles.accountIconCredit,
                ]}>
                  <Icon
                    name={ACCOUNT_TYPE_ICONS[account.type] || 'wallet-outline'}
                    size={18}
                    color={account.type === 'credit-card' ? '#FF3B30' : '#007AFF'}
                  />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.name}</Text>
                  <Text style={styles.accountType}>{ACCOUNT_TYPE_LABELS[account.type] || account.type}</Text>
                </View>
              </View>
              <View style={styles.accountRight}>
                {account.type === 'credit-card' ? (
                  <>
                    <Text style={[styles.accountBalance, { color: '#FF3B30' }]}>
                      {currency ? formatCurrency(-account.balance, currency) : '--'}
                    </Text>
                    <Text style={styles.creditDetail}>
                      {currency
                        ? `${formatCurrency(account.creditLimit - account.balance, currency)} available`
                        : '--'}
                    </Text>
                  </>
                ) : (
                  <Text style={[
                    styles.accountBalance,
                    { color: account.balance >= 0 ? '#1C1C1E' : '#FF3B30' },
                  ]}>
                    {currency ? formatCurrency(account.balance, currency) : '--'}
                  </Text>
                )}
              </View>
              <Icon name="chevron-forward" size={16} color="#C7C7CC" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Budget Alerts</Text>
            {budgetAlerts.length > 0 && (
              <View style={styles.alertBadge}>
                <Text style={styles.alertBadgeText}>{budgetAlerts.length}</Text>
              </View>
            )}
          </View>
          {budgetAlerts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="checkmark-circle-outline" size={32} color="#34C759" />
              <Text style={styles.emptyText}>No budget alerts</Text>
              <Text style={styles.emptySubtext}>All categories within budget</Text>
            </View>
          ) : (
            budgetAlerts.map((alert) => {
              const isOver = alert.percentage >= 100;
              const barColor = isOver ? '#FF3B30' : '#FF9500';
              const barWidth = Math.min(alert.percentage, 100);

              return (
                <TouchableOpacity
                  key={alert.categoryId}
                  style={styles.budgetAlertCard}
                  activeOpacity={0.7}
                  onPress={() => navigateToTab('Budgets')}
                >
                  <View style={styles.budgetAlertTop}>
                    <View style={styles.budgetAlertLeft}>
                      <View style={[styles.categoryDot, { backgroundColor: alert.categoryColor }]}>
                        <Icon name={alert.categoryIcon} size={12} color="#FFFFFF" />
                      </View>
                      <Text style={styles.budgetCategoryName}>{alert.categoryName}</Text>
                    </View>
                    <View style={styles.budgetAlertRight}>
                      <Text style={[styles.budgetPercentage, { color: barColor }]}>
                        {Math.round(alert.percentage)}%
                      </Text>
                    </View>
                  </View>
                  <View style={styles.progressBarBackground}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${barWidth}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                  <View style={styles.budgetAlertBottom}>
                    <Text style={styles.budgetSpent}>
                      {currency ? formatCurrency(alert.spent, currency) : '--'}
                    </Text>
                    <Text style={styles.budgetLimit}>
                      of {currency ? formatCurrency(alert.limit, currency) : '--'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
          </View>
          {recentTransactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="receipt-outline" size={32} color="#C7C7CC" />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>Tap + to add your first one</Text>
            </View>
          ) : (
            recentTransactions.map((tx) => {
              const lineItem = tx.lineItems[0];
              const category = lineItem
                ? useStore.getState().getCategoryById(lineItem.categoryId)
                : undefined;
              const accountId = tx.sourceAccountId || tx.destinationAccountId;
              const account = accountId
                ? useStore.getState().getAccountById(accountId)
                : undefined;

              const isExpense = tx.type === 'expense';
              const isIncome = tx.type === 'income';
              const amountColor = isExpense ? '#FF3B30' : isIncome ? '#34C759' : '#007AFF';
              const amountPrefix = isExpense ? '-' : isIncome ? '+' : '';
              const displayAmount = currency
                ? `${amountPrefix}${formatCurrency(tx.amount, currency)}`
                : '--';

              return (
                <TouchableOpacity
                  key={tx.id}
                  style={styles.transactionCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
                >
                  <View style={[
                    styles.transactionIcon,
                    { backgroundColor: category ? `${category.color}18` : '#F2F2F7' },
                  ]}>
                    <Icon
                      name={category?.icon || 'swap-horizontal-outline'}
                      size={18}
                      color={category?.color || '#8E8E93'}
                    />
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionMerchant} numberOfLines={1}>
                      {tx.merchant || tx.note || category?.name || 'Transaction'}
                    </Text>
                    <Text style={styles.transactionMeta}>
                      {formatDisplayDate(tx.date)}
                      {account ? ` \u00B7 ${account.name}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.transactionAmount, { color: amountColor }]}>
                    {displayAmount}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigateToTab('Add')}
      >
        <Icon name="add" size={28} color="#FFFFFF" />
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
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  netWorthCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  netWorthLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  netWorthLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  netWorthValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  netWorthAccentLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#007AFF',
  },
  sectionContainer: {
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
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 0,
  },
  accountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#007AFF12',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountIconCredit: {
    backgroundColor: '#FF3B3012',
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  accountType: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 1,
  },
  accountRight: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  accountBalance: {
    fontSize: 15,
    fontWeight: '600',
  },
  creditDetail: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 1,
  },
  alertBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  alertBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  budgetAlertCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  budgetAlertTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  budgetAlertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  budgetCategoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  budgetAlertRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetPercentage: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetAlertBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetSpent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  budgetLimit: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginTop: 10,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionMerchant: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  transactionMeta: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSpacer: {
    height: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});
