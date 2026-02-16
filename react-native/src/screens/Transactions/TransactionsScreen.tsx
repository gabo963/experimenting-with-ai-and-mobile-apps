import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { formatDisplayDate, today, getCurrentMonth, getEndOfMonth, getStartOfMonth, getNMonthsAgo } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode, Transaction, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRoute = RouteProp<MainTabParamList, 'Transactions'>;

type DatePreset = 'this-month' | 'last-month' | 'last-3-months' | 'custom';

const DATE_PRESETS: Array<{ key: DatePreset; label: string }> = [
  { key: 'this-month', label: 'This Month' },
  { key: 'last-month', label: 'Last Month' },
  { key: 'last-3-months', label: 'Last 3 Months' },
  { key: 'custom', label: 'Custom' },
];

function getAmountColor(type: string): string {
  if (type === 'expense') return '#E5484D';
  if (type === 'income') return '#30A46C';
  return '#3B82F6';
}

function getAmountPrefix(type: string): string {
  if (type === 'expense') return '-';
  if (type === 'income') return '+';
  return '';
}

export default function TransactionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('this-month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(new Set());
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set(['expense', 'income', 'transfer']));

  const dateRange = useMemo(() => {
    if (datePreset === 'this-month') {
      const m = getCurrentMonth();
      return { start: getStartOfMonth(m), end: getEndOfMonth(m) };
    }
    if (datePreset === 'last-month') {
      const m = getNMonthsAgo(1);
      return { start: getStartOfMonth(m), end: getEndOfMonth(m) };
    }
    if (datePreset === 'last-3-months') {
      const mStart = getNMonthsAgo(2);
      const mEnd = getCurrentMonth();
      return { start: getStartOfMonth(mStart), end: getEndOfMonth(mEnd) };
    }
    return {
      start: customStart || '2000-01-01',
      end: customEnd || '2099-12-31',
    };
  }, [datePreset, customStart, customEnd]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return [...transactions]
      .filter((tx) => {
        if (tx.date < dateRange.start || tx.date > dateRange.end) return false;
        if (!selectedTypes.has(tx.type)) return false;
        if (selectedCategories.size > 0) {
          const hasCat = tx.lineItems.some((li) => selectedCategories.has(li.categoryId));
          if (!hasCat) return false;
        }
        if (selectedAccounts.size > 0) {
          const inAccount =
            (tx.sourceAccountId && selectedAccounts.has(tx.sourceAccountId)) ||
            (tx.destinationAccountId && selectedAccounts.has(tx.destinationAccountId));
          if (!inAccount) return false;
        }
        if (query) {
          const matchesMerchant = tx.merchant.toLowerCase().includes(query);
          const matchesNote = tx.note.toLowerCase().includes(query);
          if (!matchesMerchant && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, dateRange, selectedTypes, selectedCategories, selectedAccounts, searchQuery]);

  const toggleSetItem = useCallback((set: Set<string>, item: string): Set<string> => {
    const next = new Set(set);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    return next;
  }, []);

  const handleDelete = useCallback((tx: Transaction) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => useStore.getState().deleteTransaction(tx.id),
      },
    ]);
  }, []);

  const handleLongPress = useCallback((tx: Transaction) => {
    Alert.alert('Transaction', undefined, [
      {
        text: 'Edit',
        onPress: () => navigation.navigate('TransactionForm', { transactionId: tx.id }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDelete(tx),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [navigation, handleDelete]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategories.size > 0) count++;
    if (selectedAccounts.size > 0) count++;
    if (selectedTypes.size < 3) count++;
    return count;
  }, [selectedCategories, selectedAccounts, selectedTypes]);

  const renderTransaction = useCallback(({ item: tx }: { item: Transaction }) => {
    const cat = tx.lineItems.length > 0 ? useStore.getState().getCategoryById(tx.lineItems[0].categoryId) : undefined;
    const accountId = tx.sourceAccountId || tx.destinationAccountId;
    const account = accountId ? useStore.getState().getAccountById(accountId) : undefined;
    const amountColor = getAmountColor(tx.type);
    const prefix = getAmountPrefix(tx.type);
    const displayText = tx.merchant || tx.note || '';
    const truncated = displayText.length > 28 ? displayText.substring(0, 28) + '...' : displayText;

    return (
      <TouchableOpacity
        style={styles.txCard}
        onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
        onLongPress={() => handleLongPress(tx)}
        activeOpacity={0.7}
        delayLongPress={400}
      >
        <View style={styles.txLeft}>
          {cat ? (
            <View style={[styles.txIconCircle, { backgroundColor: cat.color + '18' }]}>
              <Icon name={cat.icon} size={20} color={cat.color} />
            </View>
          ) : (
            <View style={[styles.txIconCircle, { backgroundColor: '#F0F0F0' }]}>
              <Icon name="swap-horizontal" size={20} color="#8E8E93" />
            </View>
          )}
          <View style={styles.txInfo}>
            <View style={styles.txTopRow}>
              {cat && (
                <View style={styles.txCatRow}>
                  <View style={[styles.txCatDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.txCatName} numberOfLines={1}>{cat.name}</Text>
                </View>
              )}
              {!cat && tx.type === 'transfer' && (
                <Text style={styles.txCatName}>Transfer</Text>
              )}
            </View>
            {truncated ? (
              <Text style={styles.txMerchant} numberOfLines={1}>{truncated}</Text>
            ) : null}
            <View style={styles.txBottomRow}>
              <Text style={styles.txDate}>{formatDisplayDate(tx.date)}</Text>
              {account && (
                <Text style={styles.txAccount}>{account.name}</Text>
              )}
            </View>
          </View>
        </View>
        <Text style={[styles.txAmount, { color: amountColor }]}>
          {prefix}{formatCurrency(tx.amount, currency)}
        </Text>
      </TouchableOpacity>
    );
  }, [currency, navigation, handleLongPress]);

  const renderFilters = () => (
    <View style={styles.filtersPanel}>
      <Text style={styles.filterSectionTitle}>Date Range</Text>
      <View style={styles.chipRow}>
        {DATE_PRESETS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.chip, datePreset === p.key && styles.chipActive]}
            onPress={() => setDatePreset(p.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, datePreset === p.key && styles.chipTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {datePreset === 'custom' && (
        <View style={styles.customDateRow}>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={customStart}
            onChangeText={setCustomStart}
          />
          <Text style={styles.dateSep}>to</Text>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={customEnd}
            onChangeText={setCustomEnd}
          />
        </View>
      )}

      <Text style={styles.filterSectionTitle}>Type</Text>
      <View style={styles.chipRow}>
        {(['expense', 'income', 'transfer'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.chip, selectedTypes.has(t) && styles.chipActive]}
            onPress={() => setSelectedTypes(toggleSetItem(selectedTypes, t))}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selectedTypes.has(t) && styles.chipTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.filterSectionTitle}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, selectedCategories.has(cat.id) && { backgroundColor: cat.color + '20', borderColor: cat.color }]}
            onPress={() => setSelectedCategories(toggleSetItem(selectedCategories, cat.id))}
            activeOpacity={0.7}
          >
            <View style={[styles.miniDot, { backgroundColor: cat.color }]} />
            <Text style={[styles.chipText, selectedCategories.has(cat.id) && { color: cat.color, fontWeight: '600' }]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.filterSectionTitle}>Account</Text>
      <View style={styles.chipRow}>
        {accounts.map((acc) => (
          <TouchableOpacity
            key={acc.id}
            style={[styles.chip, selectedAccounts.has(acc.id) && styles.chipActive]}
            onPress={() => setSelectedAccounts(toggleSetItem(selectedAccounts, acc.id))}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selectedAccounts.has(acc.id) && styles.chipTextActive]}>
              {acc.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeFilterCount > 0 && (
        <TouchableOpacity
          style={styles.clearFiltersBtn}
          onPress={() => {
            setSelectedCategories(new Set());
            setSelectedAccounts(new Set());
            setSelectedTypes(new Set(['expense', 'income', 'transfer']));
            setDatePreset('this-month');
            setCustomStart('');
            setCustomEnd('');
          }}
          activeOpacity={0.7}
        >
          <Icon name="close-circle-outline" size={16} color="#E5484D" />
          <Text style={styles.clearFiltersText}>Clear all filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Transactions</Text>
          <Text style={styles.count}>{filteredTransactions.length} results</Text>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Icon name="search-outline" size={18} color="#8E8E93" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search merchant or note..."
              placeholderTextColor="#AEAEB2"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Icon name="close-circle" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.filterToggle, filtersVisible && styles.filterToggleActive]}
            onPress={() => setFiltersVisible(!filtersVisible)}
            activeOpacity={0.7}
          >
            <Icon name="options-outline" size={20} color={filtersVisible ? '#FFFFFF' : '#007AFF'} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {filtersVisible && renderFilters()}

        <FlatList
          data={filteredTransactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <Icon name="receipt-outline" size={36} color="#C7C7CC" />
              </View>
              <Text style={styles.emptyTitle}>No transactions found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Try a different search term' : 'Adjust your filters or add a transaction'}
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.8,
  },
  count: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#1C1C1E',
    height: 44,
  },
  filterToggle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  filterToggleActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#E5484D',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  filtersPanel: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  filterSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  chipScroll: {
    marginBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F5F5F7',
    borderWidth: 1,
    borderColor: '#E8E8ED',
    marginRight: 4,
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: '#EBF5FF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  chipTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  customDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  dateInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#D1D1D6',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  dateSep: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 4,
  },
  clearFiltersText: {
    fontSize: 13,
    color: '#E5484D',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  txIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  txCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txCatDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 5,
  },
  txCatName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  txMerchant: {
    fontSize: 13,
    color: '#636366',
    marginBottom: 2,
  },
  txBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txDate: {
    fontSize: 12,
    color: '#AEAEB2',
    fontWeight: '500',
  },
  txAccount: {
    fontSize: 11,
    color: '#C7C7CC',
    fontWeight: '500',
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#F0F0F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#3A3A3C',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#AEAEB2',
    textAlign: 'center',
    maxWidth: 260,
  },
});
