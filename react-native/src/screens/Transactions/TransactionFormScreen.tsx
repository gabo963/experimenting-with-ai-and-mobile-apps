import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { formatDisplayDate, today, getCurrentMonth, getEndOfMonth, getStartOfMonth, getNMonthsAgo } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode, Transaction, Category, TransactionType, TransactionLineItem } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRoute = RouteProp<RootStackParamList, 'TransactionForm'>;

const TYPE_OPTIONS: Array<{ value: TransactionType; label: string; icon: string; color: string }> = [
  { value: 'expense', label: 'Expense', icon: 'arrow-up-circle', color: '#E5484D' },
  { value: 'income', label: 'Income', icon: 'arrow-down-circle', color: '#30A46C' },
  { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal', color: '#3B82F6' },
];

export default function TransactionFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();
  const { transactionId, type: prefillType, prefill } = route.params || {};

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const incomeCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const existingTx = useMemo(
    () => transactionId ? transactions.find((t) => t.id === transactionId) : undefined,
    [transactions, transactionId],
  );

  const isEditing = !!existingTx;

  const [txType, setTxType] = useState<TransactionType>(existingTx?.type || prefillType || prefill?.type || 'expense');
  const [amount, setAmount] = useState(() => {
    if (existingTx) return String(existingTx.amount / 100);
    if (prefill?.amount) return String(prefill.amount / 100);
    return '';
  });
  const [date, setDate] = useState(existingTx?.date || prefill?.date || today());
  const [merchant, setMerchant] = useState(existingTx?.merchant || prefill?.merchant || '');
  const [note, setNote] = useState(existingTx?.note || prefill?.note || '');
  const [sourceAccountId, setSourceAccountId] = useState<string | null>(existingTx?.sourceAccountId || prefill?.sourceAccountId || (accounts.length > 0 ? accounts[0].id : null));
  const [destinationAccountId, setDestinationAccountId] = useState<string | null>(existingTx?.destinationAccountId || prefill?.destinationAccountId || null);
  const [lineItems, setLineItems] = useState<Array<{ amount: string; categoryId: string }>>(() => {
    if (existingTx && existingTx.lineItems.length > 0) {
      return existingTx.lineItems.map((li) => ({
        amount: String(li.amount / 100),
        categoryId: li.categoryId,
      }));
    }
    if (prefill?.lineItems && prefill.lineItems.length > 0) {
      return prefill.lineItems.map((li) => ({
        amount: String(li.amount / 100),
        categoryId: li.categoryId,
      }));
    }
    return [{ amount: '', categoryId: '' }];
  });

  const [showSourcePicker, setShowSourcePicker] = useState(false);
  const [showDestPicker, setShowDestPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState<number | null>(null);
  const availableCategories = useMemo(() => {
    if (txType === 'income') return incomeCategories;
    return expenseCategories;
  }, [txType, expenseCategories, incomeCategories]);

  const isSplit = lineItems.length > 1;

  const handleAddSplitItem = useCallback(() => {
    setLineItems((prev) => [...prev, { amount: '', categoryId: '' }]);
  }, []);

  const handleRemoveSplitItem = useCallback((index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleLineItemChange = useCallback((index: number, field: 'amount' | 'categoryId', value: string) => {
    setLineItems((prev) => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }, []);

  const handleRecurringPrompt = useCallback(() => {
    if (!existingTx?.recurringRuleId) {
      handleSave(null);
      return;
    }

    Alert.alert(
      'Edit Recurring Transaction',
      'This transaction was created by a recurring rule.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'This instance only',
          onPress: () => handleSave('this'),
        },
        {
          text: 'This and all future',
          onPress: () => handleSave('future'),
        },
      ],
    );
  }, [existingTx]);

  const handleSave = useCallback((recurring: 'this' | 'future' | null) => {
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than zero.');
      return;
    }

    if (txType !== 'transfer') {
      const hasCategory = lineItems.some((li) => li.categoryId);
      if (!hasCategory) {
        Alert.alert('Category Required', 'Please select at least one category.');
        return;
      }
    }

    if ((txType === 'expense' || txType === 'transfer') && !sourceAccountId) {
      Alert.alert('Account Required', 'Please select a source account.');
      return;
    }

    if ((txType === 'income' || txType === 'transfer') && !destinationAccountId) {
      Alert.alert('Account Required', 'Please select a destination account.');
      return;
    }

    const amountCents = toCents(parsedAmount, currency);

    const resolvedLineItems = txType === 'transfer'
      ? []
      : lineItems
        .filter((li) => li.categoryId)
        .map((li) => ({
          amount: li.amount ? toCents(parseFloat(li.amount) || 0, currency) : amountCents,
          categoryId: li.categoryId,
        }));

    if (txType !== 'transfer' && resolvedLineItems.length === 1 && resolvedLineItems[0].amount !== amountCents) {
      resolvedLineItems[0].amount = amountCents;
    }

    const data = {
      amount: amountCents,
      date,
      type: txType,
      note,
      merchant,
      sourceAccountId: (txType === 'expense' || txType === 'transfer') ? sourceAccountId : null,
      destinationAccountId: (txType === 'income' || txType === 'transfer') ? destinationAccountId : null,
      lineItems: resolvedLineItems,
    };

    if (isEditing && existingTx) {
      if (recurring === 'this' && existingTx.recurringRuleId) {
        useStore.getState().updateTransaction(existingTx.id, data);
        const tx = useStore.getState().transactions.find((t) => t.id === existingTx.id);
        if (tx) {
          const updatedTransactions = useStore.getState().transactions.map((t) =>
            t.id === existingTx.id ? { ...t, recurringRuleId: null } : t,
          );
          useStore.setState({ transactions: updatedTransactions });
        }
      } else if (recurring === 'future' && existingTx.recurringRuleId) {
        useStore.getState().updateTransaction(existingTx.id, data);
        useStore.getState().updateRecurringRule(existingTx.recurringRuleId, {
          amount: amountCents,
          merchant: merchant || undefined,
        });
      } else {
        useStore.getState().updateTransaction(existingTx.id, data);
      }
    } else {
      useStore.getState().createTransaction(data);
    }

    navigation.goBack();
  }, [amount, txType, lineItems, sourceAccountId, destinationAccountId, date, note, merchant, currency, isEditing, existingTx, navigation]);

  const renderAccountPicker = (
    visible: boolean,
    onClose: () => void,
    selectedId: string | null,
    onSelect: (id: string) => void,
    title: string,
  ) => (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
          {accounts.map((acc) => (
            <TouchableOpacity
              key={acc.id}
              style={[styles.modalOption, selectedId === acc.id && styles.modalOptionActive]}
              onPress={() => { onSelect(acc.id); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={styles.modalOptionLeft}>
                <Icon name="wallet-outline" size={20} color={selectedId === acc.id ? '#007AFF' : '#636366'} />
                <Text style={[styles.modalOptionText, selectedId === acc.id && styles.modalOptionTextActive]}>
                  {acc.name}
                </Text>
              </View>
              {selectedId === acc.id && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderCategoryPicker = () => (
    <Modal visible={showCategoryPicker !== null} transparent animationType="slide">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCategoryPicker(null)}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Select Category</Text>
          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {availableCategories.map((cat) => {
              const isSelected = showCategoryPicker !== null && lineItems[showCategoryPicker]?.categoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.modalOption, isSelected && styles.modalOptionActive]}
                  onPress={() => {
                    if (showCategoryPicker !== null) {
                      handleLineItemChange(showCategoryPicker, 'categoryId', cat.id);
                      setShowCategoryPicker(null);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.modalOptionLeft}>
                    <View style={[styles.catIconSmall, { backgroundColor: cat.color + '18' }]}>
                      <Icon name={cat.icon} size={16} color={cat.color} />
                    </View>
                    <Text style={[styles.modalOptionText, isSelected && styles.modalOptionTextActive]}>
                      {cat.name}
                    </Text>
                  </View>
                  {isSelected && <Icon name="checkmark-circle" size={22} color={cat.color} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const getSelectedAccountName = (id: string | null) => {
    if (!id) return 'Select account';
    const acc = accounts.find((a) => a.id === id);
    return acc?.name || 'Select account';
  };

  const getSelectedCategoryName = (catId: string) => {
    if (!catId) return 'Select category';
    const cat = categories.find((c) => c.id === catId);
    return cat?.name || 'Select category';
  };

  const getSelectedCategoryColor = (catId: string) => {
    if (!catId) return '#8E8E93';
    const cat = categories.find((c) => c.id === catId);
    return cat?.color || '#8E8E93';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.typeSelector}>
          {TYPE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.typeBtn, txType === opt.value && { backgroundColor: opt.color + '12', borderColor: opt.color }]}
              onPress={() => setTxType(opt.value)}
              activeOpacity={0.7}
            >
              <Icon name={opt.icon} size={20} color={txType === opt.value ? opt.color : '#AEAEB2'} />
              <Text style={[styles.typeBtnText, txType === opt.value && { color: opt.color, fontWeight: '700' }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#D1D1D6"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Details</Text>

          <Text style={styles.fieldLabel}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#AEAEB2"
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.fieldLabel}>Merchant</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Grocery Store"
            placeholderTextColor="#AEAEB2"
            value={merchant}
            onChangeText={setMerchant}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Note</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            placeholder="Optional note..."
            placeholderTextColor="#AEAEB2"
            value={note}
            onChangeText={setNote}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Accounts</Text>

          {(txType === 'expense' || txType === 'transfer') && (
            <>
              <Text style={styles.fieldLabel}>{txType === 'transfer' ? 'From Account' : 'Account'}</Text>
              <TouchableOpacity
                style={styles.selectorBtn}
                onPress={() => setShowSourcePicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.selectorLeft}>
                  <Icon name="wallet-outline" size={18} color="#007AFF" />
                  <Text style={styles.selectorText}>{getSelectedAccountName(sourceAccountId)}</Text>
                </View>
                <Icon name="chevron-forward" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            </>
          )}

          {(txType === 'income' || txType === 'transfer') && (
            <>
              <Text style={styles.fieldLabel}>{txType === 'transfer' ? 'To Account' : 'Account'}</Text>
              <TouchableOpacity
                style={styles.selectorBtn}
                onPress={() => setShowDestPicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.selectorLeft}>
                  <Icon name="wallet-outline" size={18} color="#30A46C" />
                  <Text style={styles.selectorText}>{getSelectedAccountName(destinationAccountId)}</Text>
                </View>
                <Icon name="chevron-forward" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            </>
          )}
        </View>

        {txType !== 'transfer' && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>
                {isSplit ? 'Split Categories' : 'Category'}
              </Text>
              <TouchableOpacity onPress={handleAddSplitItem} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <View style={styles.addSplitBtn}>
                  <Icon name="add" size={16} color="#007AFF" />
                  <Text style={styles.addSplitText}>Split</Text>
                </View>
              </TouchableOpacity>
            </View>

            {lineItems.map((item, idx) => (
              <View key={idx} style={styles.lineItemRow}>
                <TouchableOpacity
                  style={[styles.catSelector, { borderColor: getSelectedCategoryColor(item.categoryId) + '40' }]}
                  onPress={() => setShowCategoryPicker(idx)}
                  activeOpacity={0.7}
                >
                  {item.categoryId ? (
                    <View style={styles.catSelectorInner}>
                      <View style={[styles.catDotSmall, { backgroundColor: getSelectedCategoryColor(item.categoryId) }]} />
                      <Text style={styles.catSelectorText}>{getSelectedCategoryName(item.categoryId)}</Text>
                    </View>
                  ) : (
                    <Text style={styles.catSelectorPlaceholder}>Select category</Text>
                  )}
                  <Icon name="chevron-down" size={16} color="#C7C7CC" />
                </TouchableOpacity>

                {isSplit && (
                  <View style={styles.splitAmountRow}>
                    <TextInput
                      style={styles.splitAmountInput}
                      placeholder="0.00"
                      placeholderTextColor="#AEAEB2"
                      value={item.amount}
                      onChangeText={(v) => handleLineItemChange(idx, 'amount', v)}
                      keyboardType="decimal-pad"
                    />
                    {lineItems.length > 1 && (
                      <TouchableOpacity
                        onPress={() => handleRemoveSplitItem(idx)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Icon name="close-circle" size={20} color="#E5484D" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {isEditing && existingTx?.recurringRuleId && (
          <View style={styles.recurringNote}>
            <Icon name="repeat-outline" size={16} color="#007AFF" />
            <Text style={styles.recurringNoteText}>
              This transaction is linked to a recurring rule. Editing will prompt you to choose scope.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => {
            if (isEditing && existingTx?.recurringRuleId) {
              handleRecurringPrompt();
            } else {
              handleSave(null);
            }
          }}
          activeOpacity={0.8}
        >
          <Icon name={isEditing ? 'checkmark-circle' : 'add-circle'} size={22} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Transaction'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {renderAccountPicker(showSourcePicker, () => setShowSourcePicker(false), sourceAccountId, setSourceAccountId, txType === 'transfer' ? 'From Account' : 'Account')}
      {renderAccountPicker(showDestPicker, () => setShowDestPicker(false), destinationAccountId, setDestinationAccountId, txType === 'transfer' ? 'To Account' : 'Account')}
      {renderCategoryPicker()}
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
  typeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E8E8ED',
    gap: 6,
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#AEAEB2',
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1C1E',
    textAlign: 'center',
    minWidth: 180,
    letterSpacing: -1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  noteInput: {
    height: 80,
    paddingTop: 12,
  },
  selectorBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectorText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  addSplitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  addSplitText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  lineItemRow: {
    marginBottom: 10,
  },
  catSelector: {
    height: 46,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  catSelectorInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  catSelectorText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  catSelectorPlaceholder: {
    fontSize: 15,
    color: '#AEAEB2',
  },
  splitAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  splitAmountInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  recurringNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EBF5FF',
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  recurringNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
    lineHeight: 18,
  },
  saveBtn: {
    height: 54,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    gap: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  cancelBtn: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
  },
  cancelBtnText: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '60%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  modalScroll: {
    maxHeight: 320,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F2',
  },
  modalOptionActive: {
    backgroundColor: '#F8F8FA',
  },
  modalOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  modalOptionTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
  catIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
