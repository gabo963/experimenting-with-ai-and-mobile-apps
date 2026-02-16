import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Modal, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { getCurrentMonth, getStartOfMonth, getEndOfMonth, getNMonthsAgo, getMonthFromDate, getMonthsInRange, formatDisplayDate } from '../../utils/dates';
import { CurrencyCode, Transaction, Category, Account } from '../../types';

type AnalyticsTab = 'category' | 'income-expense' | 'trends' | 'account';
type TimePeriodKey = 'this-month' | 'last-month' | 'last-3' | 'last-6' | 'last-12';

const TABS: { key: AnalyticsTab; label: string; icon: string }[] = [
  { key: 'category', label: 'Categories', icon: 'grid-outline' },
  { key: 'income-expense', label: 'Inc vs Exp', icon: 'swap-vertical-outline' },
  { key: 'trends', label: 'Trends', icon: 'trending-up-outline' },
  { key: 'account', label: 'Accounts', icon: 'wallet-outline' },
];

const TIME_PERIODS: { key: TimePeriodKey; label: string; months: number }[] = [
  { key: 'this-month', label: 'This Month', months: 0 },
  { key: 'last-month', label: 'Last Month', months: 1 },
  { key: 'last-3', label: '3 Months', months: 3 },
  { key: 'last-6', label: '6 Months', months: 6 },
  { key: 'last-12', label: '12 Months', months: 12 },
];

function formatMonthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[m - 1]} ${year}`;
}

function formatMonthShort(month: string): string {
  const [, m] = month.split('-').map(Number);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return monthNames[m - 1];
}

function getDateRangeForPeriod(periodKey: TimePeriodKey): { start: string; end: string } {
  const currentMonth = getCurrentMonth();
  if (periodKey === 'this-month') {
    return { start: getStartOfMonth(currentMonth), end: getEndOfMonth(currentMonth) };
  }
  if (periodKey === 'last-month') {
    const lastMonth = getNMonthsAgo(1);
    return { start: getStartOfMonth(lastMonth), end: getEndOfMonth(lastMonth) };
  }
  const monthsBack = periodKey === 'last-3' ? 2 : periodKey === 'last-6' ? 5 : 11;
  const startMonth = getNMonthsAgo(monthsBack);
  return { start: getStartOfMonth(startMonth), end: getEndOfMonth(currentMonth) };
}

export default function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('category');
  const [timePeriod, setTimePeriod] = useState<TimePeriodKey>('this-month');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountPickerVisible, setAccountPickerVisible] = useState(false);

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);
  const allAccounts = useStore((s) => s.accounts);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const activeAccounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              activeOpacity={0.7}
              onPress={() => setActiveTab(tab.key)}
            >
              <Icon
                name={tab.icon}
                size={16}
                color={isActive ? '#FFFFFF' : '#8E8E93'}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'category' && (
          <SpendingByCategory
            transactions={transactions}
            categories={expenseCategories}
            currency={currency}
            timePeriod={timePeriod}
            onTimePeriodChange={setTimePeriod}
          />
        )}
        {activeTab === 'income-expense' && (
          <IncomeVsExpenses
            transactions={transactions}
            currency={currency}
          />
        )}
        {activeTab === 'trends' && (
          <SpendingTrends
            transactions={transactions}
            currency={currency}
          />
        )}
        {activeTab === 'account' && (
          <PerAccountBreakdown
            transactions={transactions}
            accounts={allAccounts}
            activeAccounts={activeAccounts}
            currency={currency}
            selectedAccountId={selectedAccountId}
            onSelectAccount={setSelectedAccountId}
            pickerVisible={accountPickerVisible}
            onTogglePicker={setAccountPickerVisible}
          />
        )}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TimePeriodSelector({
  selected,
  onChange,
}: {
  selected: TimePeriodKey;
  onChange: (key: TimePeriodKey) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.periodRow}
    >
      {TIME_PERIODS.map((period) => {
        const isActive = selected === period.key;
        return (
          <TouchableOpacity
            key={period.key}
            style={[styles.periodPill, isActive && styles.periodPillActive]}
            activeOpacity={0.7}
            onPress={() => onChange(period.key)}
          >
            <Text style={[styles.periodText, isActive && styles.periodTextActive]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function HorizontalBar({
  label,
  amount,
  maxAmount,
  color,
  currency: curr,
  percentage,
  icon,
}: {
  label: string;
  amount: number;
  maxAmount: number;
  color: string;
  currency: CurrencyCode;
  percentage?: number;
  icon?: string;
}) {
  const widthPct = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
  return (
    <View style={styles.barRow}>
      <View style={styles.barLabelRow}>
        {icon && (
          <View style={[styles.barIcon, { backgroundColor: `${color}18` }]}>
            <Icon name={icon} size={14} color={color} />
          </View>
        )}
        <Text style={styles.barLabel} numberOfLines={1}>{label}</Text>
        {percentage !== undefined && (
          <Text style={styles.barPercent}>{percentage.toFixed(1)}%</Text>
        )}
      </View>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${Math.max(widthPct, 2)}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.barAmount}>{formatCurrency(amount, curr)}</Text>
    </View>
  );
}

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIconWrap}>
        <Icon name={icon} size={36} color="#C7C7CC" />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

function SpendingByCategory({
  transactions,
  categories,
  currency: curr,
  timePeriod,
  onTimePeriodChange,
}: {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyCode;
  timePeriod: TimePeriodKey;
  onTimePeriodChange: (key: TimePeriodKey) => void;
}) {
  const data = useMemo(() => {
    const { start, end } = getDateRangeForPeriod(timePeriod);
    const filtered = transactions.filter(
      (tx) => tx.type === 'expense' && tx.date >= start && tx.date <= end
    );

    const categoryTotals: Record<string, number> = {};
    for (const tx of filtered) {
      for (const li of tx.lineItems) {
        categoryTotals[li.categoryId] = (categoryTotals[li.categoryId] || 0) + li.amount;
      }
    }

    const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

    const items = Object.entries(categoryTotals)
      .map(([categoryId, amount]) => {
        const cat = useStore.getState().getCategoryById(categoryId);
        return {
          categoryId,
          name: cat?.name || 'Unknown',
          color: cat?.color || '#8E8E93',
          icon: cat?.icon || 'help-circle-outline',
          amount,
          percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return { items, totalSpent };
  }, [transactions, timePeriod]);

  const maxAmount = data.items.length > 0 ? data.items[0].amount : 0;

  return (
    <View>
      <TimePeriodSelector selected={timePeriod} onChange={onTimePeriodChange} />

      <View style={styles.summaryCard}>
        <View style={styles.summaryIconRow}>
          <View style={styles.summaryIconCircle}>
            <Icon name="pie-chart-outline" size={18} color="#007AFF" />
          </View>
          <Text style={styles.summaryLabel}>Total Spending</Text>
        </View>
        <Text style={styles.summaryValue}>
          {curr ? formatCurrency(data.totalSpent, curr) : '--'}
        </Text>
        <View style={styles.summaryAccent} />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>By Category</Text>
        {data.items.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="No expenses"
            subtitle="No expense transactions found for this period"
          />
        ) : (
          data.items.map((item) => (
            <HorizontalBar
              key={item.categoryId}
              label={item.name}
              amount={item.amount}
              maxAmount={maxAmount}
              color={item.color}
              currency={curr}
              percentage={item.percentage}
              icon={item.icon}
            />
          ))
        )}
      </View>
    </View>
  );
}

function IncomeVsExpenses({
  transactions,
  currency: curr,
}: {
  transactions: Transaction[];
  currency: CurrencyCode;
}) {
  const data = useMemo(() => {
    const currentMonth = getCurrentMonth();
    const startMonth = getNMonthsAgo(11);
    const months = getMonthsInRange(startMonth, currentMonth);

    return months.map((month) => {
      const start = getStartOfMonth(month);
      const end = getEndOfMonth(month);
      const monthTxs = transactions.filter(
        (tx) => tx.type !== 'transfer' && tx.date >= start && tx.date <= end
      );

      let income = 0;
      let expenses = 0;
      for (const tx of monthTxs) {
        if (tx.type === 'income') income += tx.amount;
        if (tx.type === 'expense') expenses += tx.amount;
      }

      return { month, income, expenses, net: income - expenses };
    });
  }, [transactions]);

  const maxVal = Math.max(...data.map((d) => Math.max(d.income, d.expenses)), 1);
  const totalIncome = data.reduce((s, d) => s + d.income, 0);
  const totalExpenses = data.reduce((s, d) => s + d.expenses, 0);
  const totalNet = totalIncome - totalExpenses;

  return (
    <View>
      <View style={styles.summaryRow}>
        <View style={[styles.miniSummary, { borderLeftColor: '#34C759' }]}>
          <Text style={styles.miniLabel}>Total Income</Text>
          <Text style={[styles.miniValue, { color: '#34C759' }]}>
            {curr ? formatCurrency(totalIncome, curr) : '--'}
          </Text>
        </View>
        <View style={[styles.miniSummary, { borderLeftColor: '#FF3B30' }]}>
          <Text style={styles.miniLabel}>Total Expenses</Text>
          <Text style={[styles.miniValue, { color: '#FF3B30' }]}>
            {curr ? formatCurrency(totalExpenses, curr) : '--'}
          </Text>
        </View>
      </View>

      <View style={styles.netBanner}>
        <Icon
          name={totalNet >= 0 ? 'trending-up' : 'trending-down'}
          size={20}
          color={totalNet >= 0 ? '#34C759' : '#FF3B30'}
        />
        <Text style={styles.netBannerLabel}>Net (12 months)</Text>
        <Text style={[styles.netBannerValue, { color: totalNet >= 0 ? '#34C759' : '#FF3B30' }]}>
          {curr ? formatCurrency(Math.abs(totalNet), curr) : '--'}
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Monthly Breakdown</Text>
        {data.length === 0 ? (
          <EmptyState
            icon="bar-chart-outline"
            title="No data"
            subtitle="No transactions found in the last 12 months"
          />
        ) : (
          data.map((item) => {
            const incWidth = maxVal > 0 ? (item.income / maxVal) * 100 : 0;
            const expWidth = maxVal > 0 ? (item.expenses / maxVal) * 100 : 0;
            return (
              <View key={item.month} style={styles.monthRow}>
                <Text style={styles.monthLabel}>{formatMonthShort(item.month)}</Text>
                <View style={styles.monthBars}>
                  <View style={styles.dualBarWrap}>
                    <View style={styles.barTrackSmall}>
                      <View
                        style={[
                          styles.barFillSmall,
                          { width: `${Math.max(incWidth, 1)}%`, backgroundColor: '#34C759' },
                        ]}
                      />
                    </View>
                    <View style={styles.barTrackSmall}>
                      <View
                        style={[
                          styles.barFillSmall,
                          { width: `${Math.max(expWidth, 1)}%`, backgroundColor: '#FF3B30' },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.monthAmounts}>
                    <Text style={styles.monthAmountGreen}>
                      {curr ? formatCurrency(item.income, curr) : '--'}
                    </Text>
                    <Text style={styles.monthAmountRed}>
                      {curr ? formatCurrency(item.expenses, curr) : '--'}
                    </Text>
                  </View>
                </View>
                <View style={styles.monthNetWrap}>
                  <Text
                    style={[
                      styles.monthNet,
                      { color: item.net >= 0 ? '#34C759' : '#FF3B30' },
                    ]}
                  >
                    {item.net >= 0 ? '+' : ''}{curr ? formatCurrency(item.net, curr) : '--'}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

function SpendingTrends({
  transactions,
  currency: curr,
}: {
  transactions: Transaction[];
  currency: CurrencyCode;
}) {
  const data = useMemo(() => {
    const currentMonth = getCurrentMonth();
    const startMonth = getNMonthsAgo(11);
    const months = getMonthsInRange(startMonth, currentMonth);

    return months.map((month) => {
      const start = getStartOfMonth(month);
      const end = getEndOfMonth(month);
      let total = 0;
      for (const tx of transactions) {
        if (tx.type === 'expense' && tx.date >= start && tx.date <= end) {
          total += tx.amount;
        }
      }
      return { month, amount: total };
    });
  }, [transactions]);

  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const current = data.length > 0 ? data[data.length - 1] : null;
  const previous = data.length > 1 ? data[data.length - 2] : null;

  let changePercent = 0;
  let changeDirection: 'up' | 'down' | 'stable' = 'stable';
  if (current && previous && previous.amount > 0) {
    changePercent = ((current.amount - previous.amount) / previous.amount) * 100;
    if (changePercent > 5) changeDirection = 'up';
    else if (changePercent < -5) changeDirection = 'down';
  }

  const trendIcon = changeDirection === 'up' ? 'arrow-up' : changeDirection === 'down' ? 'arrow-down' : 'remove';
  const trendColor = changeDirection === 'up' ? '#FF3B30' : changeDirection === 'down' ? '#34C759' : '#8E8E93';
  const trendLabel = changeDirection === 'up' ? 'Spending up' : changeDirection === 'down' ? 'Spending down' : 'Spending stable';

  return (
    <View>
      {current && previous && (
        <View style={styles.trendHeader}>
          <View style={[styles.trendIndicator, { backgroundColor: `${trendColor}14` }]}>
            <Icon name={trendIcon} size={18} color={trendColor} />
          </View>
          <View style={styles.trendInfo}>
            <Text style={[styles.trendDirection, { color: trendColor }]}>
              {trendLabel}
            </Text>
            <Text style={styles.trendDetail}>
              {changeDirection !== 'stable'
                ? `${Math.abs(changePercent).toFixed(1)}% vs last month`
                : 'Within 5% of last month'}
            </Text>
          </View>
        </View>
      )}

      {current && previous && (
        <View style={styles.comparisonRow}>
          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>This Month</Text>
            <Text style={styles.comparisonValue}>
              {curr ? formatCurrency(current.amount, curr) : '--'}
            </Text>
          </View>
          <View style={styles.comparisonDivider} />
          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>Last Month</Text>
            <Text style={styles.comparisonValue}>
              {curr ? formatCurrency(previous.amount, curr) : '--'}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Monthly Spending</Text>
        {data.every((d) => d.amount === 0) ? (
          <EmptyState
            icon="trending-up-outline"
            title="No spending data"
            subtitle="Start tracking expenses to see trends"
          />
        ) : (
          data.map((item, index) => {
            const prevItem = index > 0 ? data[index - 1] : null;
            let itemChange: 'up' | 'down' | 'stable' | null = null;
            if (prevItem && prevItem.amount > 0) {
              const pct = ((item.amount - prevItem.amount) / prevItem.amount) * 100;
              if (pct > 5) itemChange = 'up';
              else if (pct < -5) itemChange = 'down';
              else itemChange = 'stable';
            }
            const widthPct = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;

            return (
              <View key={item.month} style={styles.trendRow}>
                <View style={styles.trendRowLeft}>
                  <Text style={styles.trendMonth}>{formatMonthLabel(item.month)}</Text>
                  {itemChange && (
                    <Icon
                      name={
                        itemChange === 'up'
                          ? 'caret-up'
                          : itemChange === 'down'
                          ? 'caret-down'
                          : 'remove-outline'
                      }
                      size={12}
                      color={
                        itemChange === 'up'
                          ? '#FF3B30'
                          : itemChange === 'down'
                          ? '#34C759'
                          : '#C7C7CC'
                      }
                    />
                  )}
                </View>
                <View style={styles.trendBarArea}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(widthPct, 2)}%`,
                          backgroundColor: item.amount > 0 ? '#FF9500' : '#E5E5EA',
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.trendAmount}>
                  {curr ? formatCurrency(item.amount, curr) : '--'}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

function PerAccountBreakdown({
  transactions,
  accounts,
  activeAccounts,
  currency: curr,
  selectedAccountId,
  onSelectAccount,
  pickerVisible,
  onTogglePicker,
}: {
  transactions: Transaction[];
  accounts: Account[];
  activeAccounts: Account[];
  currency: CurrencyCode;
  selectedAccountId: string | null;
  onSelectAccount: (id: string | null) => void;
  pickerVisible: boolean;
  onTogglePicker: (v: boolean) => void;
}) {
  const selectedAccount = selectedAccountId
    ? accounts.find((a) => a.id === selectedAccountId)
    : null;

  const { accountTxs, inflows, outflows, netChange } = useMemo(() => {
    if (!selectedAccountId) {
      return { accountTxs: [] as Transaction[], inflows: 0, outflows: 0, netChange: 0 };
    }

    const filtered = transactions
      .filter(
        (tx) =>
          tx.sourceAccountId === selectedAccountId ||
          tx.destinationAccountId === selectedAccountId
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

    let inf = 0;
    let outf = 0;
    for (const tx of filtered) {
      if (tx.type === 'income' && tx.destinationAccountId === selectedAccountId) {
        inf += tx.amount;
      } else if (tx.type === 'expense' && tx.sourceAccountId === selectedAccountId) {
        outf += tx.amount;
      } else if (tx.type === 'transfer') {
        if (tx.destinationAccountId === selectedAccountId) inf += tx.amount;
        if (tx.sourceAccountId === selectedAccountId) outf += tx.amount;
      }
    }

    return { accountTxs: filtered, inflows: inf, outflows: outf, netChange: inf - outf };
  }, [transactions, selectedAccountId]);

  return (
    <View>
      <TouchableOpacity
        style={styles.accountSelector}
        activeOpacity={0.7}
        onPress={() => onTogglePicker(true)}
      >
        <View style={styles.accountSelectorLeft}>
          <Icon name="wallet-outline" size={20} color="#007AFF" />
          <Text style={styles.accountSelectorText}>
            {selectedAccount ? selectedAccount.name : 'Select an account'}
          </Text>
        </View>
        <Icon name="chevron-down" size={18} color="#8E8E93" />
      </TouchableOpacity>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => onTogglePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => onTogglePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choose Account</Text>
            <FlatList
              data={activeAccounts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalOption,
                    item.id === selectedAccountId && styles.modalOptionSelected,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelectAccount(item.id);
                    onTogglePicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      item.id === selectedAccountId && styles.modalOptionTextSelected,
                    ]}
                  >
                    {item.name}
                  </Text>
                  {item.id === selectedAccountId && (
                    <Icon name="checkmark" size={18} color="#007AFF" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.modalEmptyText}>No active accounts</Text>
              }
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {!selectedAccountId ? (
        <EmptyState
          icon="analytics-outline"
          title="Select an account"
          subtitle="Choose an account above to see its breakdown"
        />
      ) : (
        <>
          <View style={styles.metricsRow}>
            <View style={[styles.metricCard, { borderTopColor: '#34C759' }]}>
              <Icon name="arrow-down-circle-outline" size={20} color="#34C759" />
              <Text style={styles.metricLabel}>Inflows</Text>
              <Text style={[styles.metricValue, { color: '#34C759' }]}>
                {curr ? formatCurrency(inflows, curr) : '--'}
              </Text>
            </View>
            <View style={[styles.metricCard, { borderTopColor: '#FF3B30' }]}>
              <Icon name="arrow-up-circle-outline" size={20} color="#FF3B30" />
              <Text style={styles.metricLabel}>Outflows</Text>
              <Text style={[styles.metricValue, { color: '#FF3B30' }]}>
                {curr ? formatCurrency(outflows, curr) : '--'}
              </Text>
            </View>
            <View style={[styles.metricCard, { borderTopColor: netChange >= 0 ? '#34C759' : '#FF3B30' }]}>
              <Icon
                name={netChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color={netChange >= 0 ? '#34C759' : '#FF3B30'}
              />
              <Text style={styles.metricLabel}>Net</Text>
              <Text
                style={[
                  styles.metricValue,
                  { color: netChange >= 0 ? '#34C759' : '#FF3B30' },
                ]}
              >
                {curr ? formatCurrency(netChange, curr) : '--'}
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>Transactions</Text>
              <Text style={styles.cardCount}>{accountTxs.length}</Text>
            </View>
            {accountTxs.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title="No transactions"
                subtitle="This account has no transactions yet"
              />
            ) : (
              accountTxs.slice(0, 50).map((tx) => {
                const lineItem = tx.lineItems[0];
                const category = lineItem
                  ? useStore.getState().getCategoryById(lineItem.categoryId)
                  : undefined;
                const isExpense = tx.type === 'expense';
                const isIncome = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                const amountColor = isExpense ? '#FF3B30' : isIncome ? '#34C759' : '#007AFF';

                let prefix = '';
                if (isIncome || (isTransfer && tx.destinationAccountId === selectedAccountId)) {
                  prefix = '+';
                } else {
                  prefix = '-';
                }

                return (
                  <View key={tx.id} style={styles.txRow}>
                    <View
                      style={[
                        styles.txIcon,
                        {
                          backgroundColor: category
                            ? `${category.color}18`
                            : isTransfer
                            ? '#007AFF18'
                            : '#F2F2F7',
                        },
                      ]}
                    >
                      <Icon
                        name={
                          isTransfer
                            ? 'swap-horizontal-outline'
                            : category?.icon || 'help-circle-outline'
                        }
                        size={16}
                        color={isTransfer ? '#007AFF' : category?.color || '#8E8E93'}
                      />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={styles.txMerchant} numberOfLines={1}>
                        {tx.merchant || tx.note || category?.name || 'Transaction'}
                      </Text>
                      <Text style={styles.txDate}>{formatDisplayDate(tx.date)}</Text>
                    </View>
                    <Text style={[styles.txAmount, { color: amountColor }]}>
                      {prefix}{curr ? formatCurrency(tx.amount, curr) : '--'}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#E5E5EA',
    borderRadius: 12,
    padding: 3,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  tabItemActive: {
    backgroundColor: '#1C1C1E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  periodRow: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  periodPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  periodPillActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  periodText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  summaryIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(0,122,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  summaryAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FF9500',
  },
  sectionCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  barRow: {
    marginBottom: 14,
  },
  barLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  barIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  barPercent: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  barTrack: {
    height: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3A3A3C',
    fontVariant: ['tabular-nums'],
  },
  emptyCard: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 12,
    marginBottom: 12,
  },
  miniSummary: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  miniValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  netBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  netBannerLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  netBannerValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  monthRow: {
    marginBottom: 16,
  },
  monthLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  monthBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dualBarWrap: {
    flex: 1,
    gap: 4,
  },
  barTrackSmall: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFillSmall: {
    height: '100%',
    borderRadius: 3,
  },
  monthAmounts: {
    width: 90,
    alignItems: 'flex-end',
  },
  monthAmountGreen: {
    fontSize: 11,
    fontWeight: '600',
    color: '#34C759',
    fontVariant: ['tabular-nums'],
  },
  monthAmountRed: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FF3B30',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  monthNetWrap: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  monthNet: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  trendIndicator: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendInfo: {
    flex: 1,
  },
  trendDirection: {
    fontSize: 16,
    fontWeight: '700',
  },
  trendDetail: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  comparisonRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  comparisonItem: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  comparisonDivider: {
    width: 1,
    backgroundColor: '#F2F2F7',
    marginVertical: 12,
  },
  comparisonLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  comparisonValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    fontVariant: ['tabular-nums'],
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  trendRowLeft: {
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendMonth: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  trendBarArea: {
    flex: 1,
  },
  trendAmount: {
    width: 80,
    fontSize: 13,
    fontWeight: '700',
    color: '#3A3A3C',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  accountSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  accountSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accountSelectorText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    paddingBottom: 40,
    paddingHorizontal: 20,
    maxHeight: '60%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E5EA',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  modalOptionSelected: {
    backgroundColor: '#F2F2F7',
    marginHorizontal: -4,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  modalOptionTextSelected: {
    fontWeight: '600',
    color: '#007AFF',
  },
  modalEmptyText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    paddingVertical: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 6,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txMerchant: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  txDate: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 1,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    fontVariant: ['tabular-nums'],
  },
  bottomSpacer: {
    height: 20,
  },
});
