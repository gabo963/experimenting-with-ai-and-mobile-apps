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
type ScreenRoute = RouteProp<RootStackParamList, 'TransactionDetail'>;

function getTypeLabel(type: string): string {
  if (type === 'expense') return 'Expense';
  if (type === 'income') return 'Income';
  return 'Transfer';
}

function getTypeColor(type: string): string {
  if (type === 'expense') return '#E5484D';
  if (type === 'income') return '#30A46C';
  return '#3B82F6';
}

function getTypeIcon(type: string): string {
  if (type === 'expense') return 'arrow-up-circle';
  if (type === 'income') return 'arrow-down-circle';
  return 'swap-horizontal-outline';
}

export default function TransactionDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();
  const { transactionId } = route.params;

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;

  const tx = useMemo(
    () => transactions.find((t) => t.id === transactionId),
    [transactions, transactionId],
  );

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Transaction', 'This action cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          useStore.getState().deleteTransaction(transactionId);
          navigation.goBack();
        },
      },
    ]);
  }, [transactionId, navigation]);

  if (!tx) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Icon name="alert-circle-outline" size={48} color="#C7C7CC" />
          <Text style={styles.notFoundText}>Transaction not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const typeColor = getTypeColor(tx.type);
  const sourceAccount = tx.sourceAccountId ? useStore.getState().getAccountById(tx.sourceAccountId) : undefined;
  const destAccount = tx.destinationAccountId ? useStore.getState().getAccountById(tx.destinationAccountId) : undefined;

  const renderField = (label: string, value: string, icon: string, color?: string) => (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIconWrap}>
        <Icon name={icon} size={18} color={color || '#8E8E93'} />
      </View>
      <View style={styles.fieldContent}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={[styles.fieldValue, color ? { color } : null]}>{value}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={[styles.typeIconCircle, { backgroundColor: typeColor + '15' }]}>
            <Icon name={getTypeIcon(tx.type)} size={32} color={typeColor} />
          </View>
          <Text style={[styles.heroAmount, { color: typeColor }]}>
            {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''}
            {formatCurrency(tx.amount, currency)}
          </Text>
          <View style={[styles.typeBadge, { backgroundColor: typeColor + '15' }]}>
            <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(tx.type)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {renderField('Date', formatDisplayDate(tx.date), 'calendar-outline')}

          {tx.merchant ? renderField('Merchant', tx.merchant, 'storefront-outline') : null}

          {tx.note ? renderField('Note', tx.note, 'document-text-outline') : null}

          {tx.type === 'expense' && sourceAccount && (
            renderField('Account', sourceAccount.name, 'wallet-outline', '#007AFF')
          )}

          {tx.type === 'income' && destAccount && (
            renderField('Account', destAccount.name, 'wallet-outline', '#30A46C')
          )}

          {tx.type === 'transfer' && (
            <>
              {sourceAccount && renderField('From', sourceAccount.name, 'arrow-up-outline', '#E5484D')}
              {destAccount && renderField('To', destAccount.name, 'arrow-down-outline', '#30A46C')}
            </>
          )}

          {tx.recurringRuleId && (
            <View style={styles.recurringBadge}>
              <Icon name="repeat-outline" size={14} color="#007AFF" />
              <Text style={styles.recurringText}>Created by recurring rule</Text>
            </View>
          )}
        </View>

        {tx.lineItems.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {tx.lineItems.length > 1 ? 'Split Items' : 'Category'}
            </Text>
            {tx.lineItems.map((li, idx) => {
              const cat = useStore.getState().getCategoryById(li.categoryId);
              return (
                <View key={li.id} style={[styles.lineItem, idx > 0 && styles.lineItemBorder]}>
                  <View style={styles.lineItemLeft}>
                    {cat && (
                      <View style={[styles.lineItemIcon, { backgroundColor: cat.color + '18' }]}>
                        <Icon name={cat.icon} size={16} color={cat.color} />
                      </View>
                    )}
                    <Text style={styles.lineItemName}>{cat?.name || 'Unknown'}</Text>
                  </View>
                  <Text style={styles.lineItemAmount}>{formatCurrency(li.amount, currency)}</Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('TransactionForm', { transactionId: tx.id })}
            activeOpacity={0.7}
          >
            <Icon name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.editBtnText}>Edit Transaction</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.7}
          >
            <Icon name="trash-outline" size={20} color="#E5484D" />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 12,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  typeIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroAmount: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 8,
  },
  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fieldIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  fieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#AEAEB2',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  recurringText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lineItemBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  lineItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  lineItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  lineItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  lineItemAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3A3A3C',
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  editBtn: {
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteBtn: {
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteBtnText: {
    color: '#E5484D',
    fontSize: 16,
    fontWeight: '600',
  },
});
