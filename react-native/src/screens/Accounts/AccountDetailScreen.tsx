import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { formatDisplayDate } from '../../utils/dates';
import { RootStackParamList, CurrencyCode } from '../../types';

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

const TYPE_INDICATOR_ICONS: Record<string, string> = {
  expense: 'arrow-up-outline',
  income: 'arrow-down-outline',
  transfer: 'swap-horizontal-outline',
};

export default function AccountDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'AccountDetail'>>();
  const { accountId } = route.params;

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const accounts = useStore((s) => s.accounts);

  const account = useMemo(
    () => accounts.find((a) => a.id === accountId),
    [accounts, accountId],
  );

  const transactions = useMemo(() => {
    return useStore.getState().getTransactionsForAccount(accountId);
  }, [accountId]);

  if (!account) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Icon name="alert-circle-outline" size={48} color="#C7C7CC" />
          <Text style={styles.emptyTitle}>Account Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCreditCard = account.type === 'credit-card';
  const availableCredit = isCreditCard ? account.creditLimit - account.balance : 0;
  const utilizationPercent = isCreditCard && account.creditLimit > 0
    ? Math.min((account.balance / account.creditLimit) * 100, 100)
    : 0;

  const handleEdit = () => {
    navigation.navigate('AccountForm', { accountId: account.id });
  };

  const handleClose = () => {
    Alert.alert(
      'Close Account',
      `Are you sure you want to close "${account.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close Account',
          style: 'destructive',
          onPress: () => {
            const success = useStore.getState().closeAccount(account.id);
            if (success) {
              navigation.goBack();
            } else {
              Alert.alert('Cannot Close', 'Cannot close last active account.');
            }
          },
        },
      ],
    );
  };

  const renderTransaction = ({ item: tx }: { item: typeof transactions[0] }) => {
    const lineItem = tx.lineItems[0];
    const category = lineItem
      ? useStore.getState().getCategoryById(lineItem.categoryId)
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
        style={styles.txRow}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
      >
        <View style={[
          styles.txIconWrap,
          { backgroundColor: category ? `${category.color}18` : '#F2F2F7' },
        ]}>
          <Icon
            name={category?.icon || TYPE_INDICATOR_ICONS[tx.type] || 'receipt-outline'}
            size={18}
            color={category?.color || '#8E8E93'}
          />
        </View>
        <View style={styles.txInfo}>
          <Text style={styles.txMerchant} numberOfLines={1}>
            {tx.merchant || tx.note || category?.name || 'Transaction'}
          </Text>
          <Text style={styles.txMeta}>
            {formatDisplayDate(tx.date)}
            {category ? ` \u00B7 ${category.name}` : ''}
          </Text>
        </View>
        <View style={styles.txRight}>
          <Text style={[styles.txAmount, { color: amountColor }]}>
            {displayAmount}
          </Text>
          <View style={[styles.txTypeBadge, { backgroundColor: `${amountColor}14` }]}>
            <Icon name={TYPE_INDICATOR_ICONS[tx.type] || 'receipt-outline'} size={10} color={amountColor} />
            <Text style={[styles.txTypeLabel, { color: amountColor }]}>
              {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const ListHeader = () => (
    <>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <View style={styles.headerSpacer} />
        <TouchableOpacity style={styles.editBtn} onPress={handleEdit} activeOpacity={0.7}>
          <Icon name="create-outline" size={18} color="#007AFF" />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {isCreditCard ? (
        <View style={styles.creditHero}>
          <View style={styles.creditCardVisual}>
            <View style={styles.creditCardTop}>
              <View style={styles.creditCardChip}>
                <Icon name="card-outline" size={24} color="rgba(255,255,255,0.9)" />
              </View>
              <Text style={styles.creditCardType}>
                {ACCOUNT_TYPE_LABELS[account.type]}
              </Text>
            </View>
            <Text style={styles.creditCardName}>{account.name}</Text>
            <View style={styles.creditCardBottom}>
              <View style={styles.creditStat}>
                <Text style={styles.creditStatLabel}>Balance Owed</Text>
                <Text style={styles.creditStatValue}>
                  {currency ? formatCurrency(account.balance, currency) : '--'}
                </Text>
              </View>
              <View style={styles.creditStatDivider} />
              <View style={styles.creditStat}>
                <Text style={styles.creditStatLabel}>Credit Limit</Text>
                <Text style={styles.creditStatValue}>
                  {currency ? formatCurrency(account.creditLimit, currency) : '--'}
                </Text>
              </View>
            </View>
            <View style={styles.utilizationBarBg}>
              <View style={[
                styles.utilizationBarFill,
                {
                  width: `${utilizationPercent}%`,
                  backgroundColor: utilizationPercent > 75
                    ? '#FF6B6B'
                    : utilizationPercent > 50
                    ? '#FFB84D'
                    : 'rgba(255,255,255,0.7)',
                },
              ]} />
            </View>
            <View style={styles.availableRow}>
              <Text style={styles.availableLabel}>Available Credit</Text>
              <Text style={styles.availableValue}>
                {currency ? formatCurrency(availableCredit, currency) : '--'}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.balanceHero}>
          <View style={[
            styles.heroIconWrap,
            { backgroundColor: '#007AFF18' },
          ]}>
            <Icon
              name={ACCOUNT_TYPE_ICONS[account.type] || 'wallet-outline'}
              size={28}
              color="#007AFF"
            />
          </View>
          <Text style={styles.heroName}>{account.name}</Text>
          <Text style={styles.heroType}>{ACCOUNT_TYPE_LABELS[account.type]}</Text>
          <Text style={[
            styles.heroBalance,
            { color: account.balance >= 0 ? '#1C1C1E' : '#FF3B30' },
          ]}>
            {currency ? formatCurrency(account.balance, currency) : '--'}
          </Text>
          <Text style={styles.heroBalanceLabel}>Current Balance</Text>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Transactions</Text>
        <View style={styles.txCountBadge}>
          <Text style={styles.txCountText}>{transactions.length}</Text>
        </View>
      </View>
    </>
  );

  const ListEmpty = () => (
    <View style={styles.emptyTx}>
      <Icon name="receipt-outline" size={36} color="#C7C7CC" />
      <Text style={styles.emptyTxTitle}>No Transactions</Text>
      <Text style={styles.emptyTxSub}>Transactions for this account will appear here</Text>
    </View>
  );

  const ListFooter = () => (
    <View style={styles.footerZone}>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={handleClose}
        activeOpacity={0.7}
      >
        <Icon name="close-circle-outline" size={18} color="#FF3B30" />
        <Text style={styles.closeBtnText}>Close Account</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    paddingBottom: 40,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3A3A3C',
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerSpacer: {
    flex: 1,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },

  balanceHero: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  heroType: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    marginBottom: 16,
  },
  heroBalance: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1.5,
    marginBottom: 2,
  },
  heroBalanceLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  creditHero: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  creditCardVisual: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 24,
    overflow: 'hidden',
  },
  creditCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  creditCardChip: {
    width: 42,
    height: 32,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditCardType: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  creditCardName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginBottom: 24,
  },
  creditCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  creditStat: {
    flex: 1,
  },
  creditStatLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  creditStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  creditStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 16,
  },
  utilizationBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  utilizationBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  availableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availableLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  availableValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  txCountBadge: {
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  txCountText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },

  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  txIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txMerchant: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  txMeta: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '600',
  },
  txTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
    marginTop: 3,
  },
  txTypeLabel: {
    fontSize: 10,
    fontWeight: '600',
  },

  emptyTx: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  emptyTxTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginTop: 10,
  },
  emptyTxSub: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },

  footerZone: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 20,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FF3B3040',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
