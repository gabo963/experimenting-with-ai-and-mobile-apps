import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Modal,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents, fromCents, getCurrencyConfig } from '../../utils/currency';
import { today, formatDisplayDate, getCurrentMonth } from '../../utils/dates';
import { parseShorthand } from '../../services/shorthandParser';
import { CurrencyCode, TransactionType, Category, Account, TransactionLineItem } from '../../types';

type Tab = 'expense' | 'income' | 'transfer';

interface SplitItem {
  id: string;
  amount: string;
  categoryId: string;
}

interface PickerOption {
  id: string;
  label: string;
  subtitle?: string;
  iconName?: string;
  iconColor?: string;
}

const TAB_CONFIG: { key: Tab; label: string; icon: string }[] = [
  { key: 'expense', label: 'Expense', icon: 'trending-up-outline' },
  { key: 'income', label: 'Income', icon: 'trending-down-outline' },
  { key: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline' },
];

const TAB_ACCENT: Record<Tab, string> = {
  expense: '#FF3B30',
  income: '#34C759',
  transfer: '#5856D6',
};

function SelectionModal({
  visible,
  title,
  options,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: PickerOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.subtitle?.toLowerCase().includes(q),
    );
  }, [options, search]);

  const handleClose = useCallback(() => {
    setSearch('');
    onClose();
  }, [onClose]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={mStyles.overlay}>
        <TouchableOpacity style={mStyles.backdrop} activeOpacity={1} onPress={handleClose} />
        <View style={mStyles.sheet}>
          <View style={mStyles.handle} />
          <View style={mStyles.header}>
            <Text style={mStyles.title}>{title}</Text>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Icon name="close-circle" size={28} color="#8E8E93" />
            </TouchableOpacity>
          </View>
          {options.length > 6 && (
            <View style={mStyles.searchWrap}>
              <Icon name="search-outline" size={17} color="#8E8E93" style={{ marginRight: 8 }} />
              <TextInput
                style={mStyles.searchInput}
                placeholder="Search..."
                placeholderTextColor="#C7C7CC"
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
              />
            </View>
          )}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const selected = item.id === selectedId;
              return (
                <TouchableOpacity
                  style={[mStyles.option, selected && mStyles.optionActive]}
                  onPress={() => {
                    onSelect(item.id);
                    handleClose();
                  }}
                  activeOpacity={0.6}
                >
                  {item.iconName && (
                    <View style={[mStyles.optionIcon, { backgroundColor: (item.iconColor || '#007AFF') + '18' }]}>
                      <Icon name={item.iconName} size={18} color={item.iconColor || '#007AFF'} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[mStyles.optionLabel, selected && { color: '#007AFF' }]}>
                      {item.label}
                    </Text>
                    {item.subtitle ? <Text style={mStyles.optionSub}>{item.subtitle}</Text> : null}
                  </View>
                  {selected && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Text style={{ color: '#8E8E93', fontSize: 15 }}>No results found</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const mStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '72%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    marginHorizontal: 20,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#1C1C1E',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  optionActive: { backgroundColor: '#F2F2F7' },
  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionLabel: { fontSize: 16, fontWeight: '500', color: '#1C1C1E' },
  optionSub: { fontSize: 13, color: '#8E8E93', marginTop: 1 },
});

let splitIdCounter = 0;
function nextSplitId(): string {
  splitIdCounter += 1;
  return `split_${splitIdCounter}`;
}

export default function AddScreen() {
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const accounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);
  const transactions = useStore((s) => s.transactions);
  const createTransaction = useStore((s) => s.createTransaction);

  const activeAccounts = useMemo(
    () => accounts.filter((a) => a.status === 'active'),
    [accounts],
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

  const merchantHistory = useMemo(() => {
    const merchants = new Set<string>();
    transactions.forEach((t) => {
      if (t.merchant) {
        merchants.add(t.merchant);
      }
    });
    return Array.from(merchants).sort();
  }, [transactions]);

  const currencyConfig = useMemo(() => (currency ? getCurrencyConfig(currency) : null), [currency]);
  const currencySymbol = currencyConfig?.symbol ?? '$';

  const categoryUsageCount = useMemo(() => {
    const counts: Record<string, number> = {};
    (transactions || []).forEach((t) => {
      (t.lineItems || []).forEach((li) => {
        counts[li.categoryId] = (counts[li.categoryId] || 0) + 1;
      });
    });
    return counts;
  }, [transactions]);

  const [activeTab, setActiveTab] = useState<Tab>('expense');
  const [showSaved, setShowSaved] = useState(false);
  const savedOpacity = useRef(new Animated.Value(0)).current;

  const [shorthandInput, setShorthandInput] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expAccountId, setExpAccountId] = useState(activeAccounts[0]?.id || '');
  const [expCategoryId, setExpCategoryId] = useState('');
  const [expDate] = useState(today());
  const [expMerchant, setExpMerchant] = useState('');
  const [expNote, setExpNote] = useState('');
  const [isSplit, setIsSplit] = useState(false);
  const [splitItems, setSplitItems] = useState<SplitItem[]>([]);

  const [incAmount, setIncAmount] = useState('');
  const [incAccountId, setIncAccountId] = useState(activeAccounts[0]?.id || '');
  const [incCategoryId, setIncCategoryId] = useState('');
  const [incDate] = useState(today());
  const [incSource, setIncSource] = useState('');
  const [incNote, setIncNote] = useState('');

  const [xfrFromId, setXfrFromId] = useState('');
  const [xfrToId, setXfrToId] = useState('');
  const [xfrAmount, setXfrAmount] = useState('');
  const [xfrDate] = useState(today());
  const [xfrNote, setXfrNote] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalOptions, setModalOptions] = useState<PickerOption[]>([]);
  const [modalSelectedId, setModalSelectedId] = useState('');
  const [modalOnSelect, setModalOnSelect] = useState<(id: string) => void>(() => () => {});

  const [showMerchantSuggestions, setShowMerchantSuggestions] = useState(false);

  const filteredMerchants = useMemo(() => {
    if (!expMerchant.trim()) return [];
    const lower = expMerchant.toLowerCase();
    return merchantHistory
      .filter((m) => m.toLowerCase().includes(lower) && m.toLowerCase() !== lower)
      .slice(0, 5);
  }, [expMerchant, merchantHistory]);

  const accountOptions: PickerOption[] = useMemo(
    () =>
      activeAccounts.map((a) => ({
        id: a.id,
        label: a.name,
        subtitle: `${a.type.replace('-', ' ')} • ${formatCurrency(a.balance, currency)}`,
      })),
    [activeAccounts, currency],
  );

  const expenseCatOptions: PickerOption[] = useMemo(
    () =>
      expenseCategories.map((c) => ({
        id: c.id,
        label: c.name,
        iconName: c.icon,
        iconColor: c.color,
      })),
    [expenseCategories],
  );

  const incomeCatOptions: PickerOption[] = useMemo(
    () =>
      incomeCategories.map((c) => ({
        id: c.id,
        label: c.name,
        iconName: c.icon,
        iconColor: c.color,
      })),
    [incomeCategories],
  );

  const openPicker = useCallback(
    (title: string, options: PickerOption[], selectedId: string, onSelect: (id: string) => void) => {
      setModalTitle(title);
      setModalOptions(options);
      setModalSelectedId(selectedId);
      setModalOnSelect(() => onSelect);
      setModalVisible(true);
    },
    [],
  );

  const flashSaved = useCallback(() => {
    setShowSaved(true);
    Animated.sequence([
      Animated.timing(savedOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1200),
      Animated.timing(savedOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowSaved(false));
  }, [savedOpacity]);

  const resetExpense = useCallback(() => {
    setShorthandInput('');
    setExpAmount('');
    setExpAccountId(activeAccounts[0]?.id || '');
    setExpCategoryId('');
    setExpMerchant('');
    setExpNote('');
    setIsSplit(false);
    setSplitItems([]);
  }, [activeAccounts]);

  const resetIncome = useCallback(() => {
    setIncAmount('');
    setIncAccountId(activeAccounts[0]?.id || '');
    setIncCategoryId('');
    setIncSource('');
    setIncNote('');
  }, [activeAccounts]);

  const resetTransfer = useCallback(() => {
    setXfrFromId('');
    setXfrToId('');
    setXfrAmount('');
    setXfrNote('');
  }, []);

  const handleShorthand = useCallback(() => {
    if (!shorthandInput.trim()) return;
    const allCategories = [...expenseCategories, ...incomeCategories];
    const parsed = parseShorthand(shorthandInput, allCategories, activeAccounts, merchantHistory, categoryUsageCount);
    if (parsed.amount > 0) {
      setExpAmount(fromCents(parsed.amount, currency).toString());
    }
    if (parsed.categoryId) setExpCategoryId(parsed.categoryId);
    if (parsed.accountId) setExpAccountId(parsed.accountId);
    if (parsed.merchant) setExpMerchant(parsed.merchant);
    if (parsed.note) setExpNote(parsed.note);
    setShorthandInput('');
  }, [shorthandInput, expenseCategories, incomeCategories, activeAccounts, merchantHistory, categoryUsageCount, currency]);

  const toggleSplit = useCallback(() => {
    if (!isSplit) {
      const amt = expAmount || '0';
      const initial: SplitItem[] = [
        { id: nextSplitId(), amount: amt, categoryId: expCategoryId },
        { id: nextSplitId(), amount: '', categoryId: '' },
      ];
      setSplitItems(initial);
      setIsSplit(true);
    } else {
      setIsSplit(false);
      setSplitItems([]);
    }
  }, [isSplit, expAmount, expCategoryId]);

  const addSplitItem = useCallback(() => {
    setSplitItems((prev) => [...prev, { id: nextSplitId(), amount: '', categoryId: '' }]);
  }, []);

  const updateSplitItem = useCallback((id: string, field: 'amount' | 'categoryId', value: string) => {
    setSplitItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }, []);

  const removeSplitItem = useCallback((id: string) => {
    setSplitItems((prev) => (prev.length <= 2 ? prev : prev.filter((item) => item.id !== id)));
  }, []);

  const splitTotal = useMemo(() => {
    return splitItems.reduce((sum, item) => {
      const val = parseFloat(item.amount);
      return sum + (isNaN(val) ? 0 : toCents(val, currency));
    }, 0);
  }, [splitItems, currency]);

  const expAmountCents = useMemo(() => {
    const val = parseFloat(expAmount);
    return isNaN(val) ? 0 : toCents(val, currency);
  }, [expAmount, currency]);

  const checkBudgetAndSave = useCallback(
    (amountCents: number, categoryId: string, onContinue: () => void) => {
      const budget = useStore.getState().getBudgetForCategory(categoryId, getCurrentMonth());
      if (!budget) return onContinue();

      const spent = useStore.getState().getSpentForCategory(categoryId, getCurrentMonth());
      if (spent + amountCents > budget.monthlyLimit) {
        const overBy = spent + amountCents - budget.monthlyLimit;
        const catName = expenseCategories.find((c) => c.id === categoryId)?.name || 'this category';
        Alert.alert(
          'Over Budget',
          `This expense will put ${catName} over budget by ${formatCurrency(overBy, currency)}. Continue?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Save', onPress: onContinue },
          ],
        );
      } else {
        onContinue();
      }
    },
    [expenseCategories, currency],
  );

  const checkAccountAndSave = useCallback(
    (accountId: string, amountCents: number, onContinue: () => void) => {
      const account = activeAccounts.find((a) => a.id === accountId);
      if (!account) return onContinue();

      if (account.type === 'credit-card') {
        if (account.creditLimit > 0 && account.balance + amountCents > account.creditLimit) {
          const overBy = account.balance + amountCents - account.creditLimit;
          Alert.alert(
            'Credit Limit',
            `This will exceed your credit limit by ${formatCurrency(overBy, currency)}. Continue?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Save', onPress: onContinue },
            ],
          );
          return;
        }
      } else {
        if (account.balance - amountCents < 0) {
          const deficit = amountCents - account.balance;
          Alert.alert(
            'Overdraft Warning',
            `This will overdraw your account. Balance will be -${formatCurrency(deficit, currency)}. Continue?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Save', onPress: onContinue },
            ],
          );
          return;
        }
      }
      onContinue();
    },
    [activeAccounts, currency],
  );

  const saveExpense = useCallback(() => {
    const amountVal = parseFloat(expAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!expAccountId) {
      Alert.alert('Missing Account', 'Please select an account.');
      return;
    }

    const amountCents = toCents(amountVal, currency);

    if (isSplit) {
      const hasEmptyCategory = splitItems.some((si) => !si.categoryId);
      if (hasEmptyCategory) {
        Alert.alert('Missing Category', 'Each split item needs a category.');
        return;
      }
      const hasEmptyAmount = splitItems.some((si) => {
        const v = parseFloat(si.amount);
        return isNaN(v) || v <= 0;
      });
      if (hasEmptyAmount) {
        Alert.alert('Missing Amount', 'Each split item needs an amount greater than zero.');
        return;
      }
      if (splitTotal !== amountCents) {
        Alert.alert(
          'Split Mismatch',
          `Split items total ${formatCurrency(splitTotal, currency)} but transaction is ${formatCurrency(amountCents, currency)}.`,
        );
        return;
      }
    } else {
      if (!expCategoryId) {
        Alert.alert('Missing Category', 'Please select a category.');
        return;
      }
    }

    const lineItems = isSplit
      ? splitItems.map((si) => ({
          amount: toCents(parseFloat(si.amount), currency),
          categoryId: si.categoryId,
        }))
      : [{ amount: amountCents, categoryId: expCategoryId }];

    const primaryCategoryId = isSplit ? splitItems[0].categoryId : expCategoryId;
    const primaryAmount = isSplit ? toCents(parseFloat(splitItems[0].amount), currency) : amountCents;

    const doSave = () => {
      createTransaction({
        amount: amountCents,
        date: expDate,
        type: 'expense',
        note: expNote,
        merchant: expMerchant,
        sourceAccountId: expAccountId,
        destinationAccountId: null,
        lineItems,
      });
      flashSaved();
      resetExpense();
    };

    checkBudgetAndSave(primaryAmount, primaryCategoryId, () => {
      checkAccountAndSave(expAccountId, amountCents, doSave);
    });
  }, [
    expAmount, expAccountId, expCategoryId, expDate, expMerchant, expNote,
    isSplit, splitItems, splitTotal, currency, createTransaction,
    flashSaved, resetExpense, checkBudgetAndSave, checkAccountAndSave,
  ]);

  const saveIncome = useCallback(() => {
    const amountVal = parseFloat(incAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!incAccountId) {
      Alert.alert('Missing Account', 'Please select a destination account.');
      return;
    }
    if (!incCategoryId) {
      Alert.alert('Missing Category', 'Please select a category.');
      return;
    }

    const amountCents = toCents(amountVal, currency);
    createTransaction({
      amount: amountCents,
      date: incDate,
      type: 'income',
      note: incNote,
      merchant: incSource,
      sourceAccountId: null,
      destinationAccountId: incAccountId,
      lineItems: [{ amount: amountCents, categoryId: incCategoryId }],
    });
    flashSaved();
    resetIncome();
  }, [incAmount, incAccountId, incCategoryId, incDate, incSource, incNote, currency, createTransaction, flashSaved, resetIncome]);

  const saveTransfer = useCallback(() => {
    const amountVal = parseFloat(xfrAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!xfrFromId) {
      Alert.alert('Missing Account', 'Please select a source account.');
      return;
    }
    if (!xfrToId) {
      Alert.alert('Missing Account', 'Please select a destination account.');
      return;
    }
    if (xfrFromId === xfrToId) {
      Alert.alert('Same Account', 'Source and destination accounts must be different.');
      return;
    }

    const amountCents = toCents(amountVal, currency);

    const doSave = () => {
      createTransaction({
        amount: amountCents,
        date: xfrDate,
        type: 'transfer',
        note: xfrNote,
        merchant: '',
        sourceAccountId: xfrFromId,
        destinationAccountId: xfrToId,
        lineItems: [],
      });
      flashSaved();
      resetTransfer();
    };

    checkAccountAndSave(xfrFromId, amountCents, doSave);
  }, [xfrAmount, xfrFromId, xfrToId, xfrDate, xfrNote, currency, createTransaction, flashSaved, resetTransfer, checkAccountAndSave]);

  const getAccountName = useCallback(
    (id: string) => activeAccounts.find((a) => a.id === id)?.name || 'Select account',
    [activeAccounts],
  );

  const getCategoryName = useCallback(
    (id: string, type: 'expense' | 'income') => {
      const list = type === 'expense' ? expenseCategories : incomeCategories;
      return list.find((c) => c.id === id)?.name || 'Select category';
    },
    [expenseCategories, incomeCategories],
  );

  const getCategoryInfo = useCallback(
    (id: string) => {
      const cat = [...expenseCategories, ...incomeCategories].find((c) => c.id === id);
      return cat ? { icon: cat.icon, color: cat.color } : null;
    },
    [expenseCategories, incomeCategories],
  );

  const accent = TAB_ACCENT[activeTab];

  const renderAmountInput = (value: string, onChange: (v: string) => void, autoFocus?: boolean) => (
    <View style={s.amountContainer}>
      <Text style={[s.amountSymbol, { color: accent }]}>{currencySymbol}</Text>
      <TextInput
        style={[s.amountInput, { color: accent }]}
        value={value}
        onChangeText={onChange}
        placeholder="0"
        placeholderTextColor={accent + '40'}
        keyboardType="decimal-pad"
        autoFocus={autoFocus}
        returnKeyType="done"
        maxLength={12}
      />
    </View>
  );

  const renderDropdown = (
    label: string,
    displayValue: string,
    iconName: string,
    onPress: () => void,
    catInfo?: { icon: string; color: string } | null,
  ) => (
    <TouchableOpacity style={s.field} onPress={onPress} activeOpacity={0.6}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: (catInfo?.color || '#8E8E93') + '15' }]}>
          <Icon name={catInfo?.icon || iconName} size={18} color={catInfo?.color || '#8E8E93'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <Text
            style={[
              s.fieldValue,
              displayValue.startsWith('Select') && { color: '#C7C7CC' },
            ]}
            numberOfLines={1}
          >
            {displayValue}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color="#C7C7CC" />
      </View>
    </TouchableOpacity>
  );

  const renderDateField = (dateStr: string) => (
    <View style={s.field}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: '#FF950015' }]}>
          <Icon name="calendar-outline" size={18} color="#FF9500" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>Date</Text>
          <Text style={s.fieldValue}>{formatDisplayDate(dateStr)}</Text>
        </View>
      </View>
    </View>
  );

  const renderTextInput = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    iconName: string,
    iconColor: string,
    placeholder: string,
    extra?: React.ReactNode,
  ) => (
    <View style={s.field}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: iconColor + '15' }]}>
          <Icon name={iconName} size={18} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <TextInput
            style={s.fieldTextInput}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor="#C7C7CC"
            autoCorrect={false}
          />
        </View>
      </View>
      {extra}
    </View>
  );

  const renderExpenseTab = () => (
    <>
      <View style={s.shorthandWrap}>
        <Icon name="flash-outline" size={18} color="#8E8E93" style={{ marginRight: 10 }} />
        <TextInput
          style={s.shorthandInput}
          value={shorthandInput}
          onChangeText={setShorthandInput}
          placeholder='$45 groceries at Walmart'
          placeholderTextColor="#C7C7CC"
          returnKeyType="go"
          onSubmitEditing={handleShorthand}
          autoCorrect={false}
        />
      </View>

      {renderAmountInput(expAmount, setExpAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'Account',
          getAccountName(expAccountId),
          'wallet-outline',
          () => openPicker('Select Account', accountOptions, expAccountId, setExpAccountId),
        )}

        <View style={s.separator} />

        {renderDropdown(
          'Category',
          getCategoryName(expCategoryId, 'expense'),
          'grid-outline',
          () => openPicker('Select Category', expenseCatOptions, expCategoryId, setExpCategoryId),
          getCategoryInfo(expCategoryId),
        )}

        <View style={s.separator} />
        {renderDateField(expDate)}

        <View style={s.separator} />

        <View style={s.field}>
          <View style={s.fieldRow}>
            <View style={[s.fieldIcon, { backgroundColor: '#AF52DE15' }]}>
              <Icon name="storefront-outline" size={18} color="#AF52DE" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.fieldLabel}>Merchant</Text>
              <TextInput
                style={s.fieldTextInput}
                value={expMerchant}
                onChangeText={(val) => {
                  setExpMerchant(val);
                  setShowMerchantSuggestions(true);
                }}
                placeholder="e.g. Walmart"
                placeholderTextColor="#C7C7CC"
                autoCorrect={false}
                onBlur={() => setTimeout(() => setShowMerchantSuggestions(false), 200)}
              />
            </View>
          </View>
          {showMerchantSuggestions && filteredMerchants.length > 0 && (
            <View style={s.suggestionsWrap}>
              {filteredMerchants.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={s.suggestionItem}
                  onPress={() => {
                    setExpMerchant(m);
                    setShowMerchantSuggestions(false);
                  }}
                >
                  <Icon name="time-outline" size={14} color="#8E8E93" style={{ marginRight: 8 }} />
                  <Text style={s.suggestionText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={s.separator} />

        {renderTextInput('Note', expNote, setExpNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <TouchableOpacity
        style={[s.splitToggle, isSplit && { backgroundColor: accent + '12', borderColor: accent + '30' }]}
        onPress={toggleSplit}
        activeOpacity={0.6}
      >
        <Icon name={isSplit ? 'git-branch' : 'git-branch-outline'} size={20} color={isSplit ? accent : '#8E8E93'} />
        <Text style={[s.splitToggleText, isSplit && { color: accent }]}>
          {isSplit ? 'Split Active' : 'Split Transaction'}
        </Text>
        {isSplit && (
          <View style={[s.splitBadge, { backgroundColor: accent }]}>
            <Text style={s.splitBadgeText}>{splitItems.length}</Text>
          </View>
        )}
      </TouchableOpacity>

      {isSplit && (
        <View style={s.splitCard}>
          <View style={s.splitHeader}>
            <Text style={s.splitHeaderLabel}>Total</Text>
            <Text style={s.splitHeaderAmount}>{formatCurrency(expAmountCents, currency)}</Text>
          </View>

          {splitItems.map((item, index) => {
            const catInfo = getCategoryInfo(item.categoryId);
            return (
              <View key={item.id} style={s.splitRow}>
                <View style={s.splitRowHeader}>
                  <Text style={s.splitRowIndex}>{index + 1}</Text>
                  {splitItems.length > 2 && (
                    <TouchableOpacity onPress={() => removeSplitItem(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Icon name="close-circle" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                  )}
                </View>
                <View style={s.splitRowFields}>
                  <View style={s.splitAmountWrap}>
                    <Text style={s.splitAmountSymbol}>{currencySymbol}</Text>
                    <TextInput
                      style={s.splitAmountInput}
                      value={item.amount}
                      onChangeText={(val) => updateSplitItem(item.id, 'amount', val)}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor="#C7C7CC"
                    />
                  </View>
                  <TouchableOpacity
                    style={s.splitCategoryBtn}
                    onPress={() =>
                      openPicker('Category', expenseCatOptions, item.categoryId, (id) =>
                        updateSplitItem(item.id, 'categoryId', id),
                      )
                    }
                    activeOpacity={0.6}
                  >
                    {catInfo && (
                      <View style={[s.splitCatDot, { backgroundColor: catInfo.color }]} />
                    )}
                    <Text
                      style={[s.splitCategoryText, !item.categoryId && { color: '#C7C7CC' }]}
                      numberOfLines={1}
                    >
                      {getCategoryName(item.categoryId, 'expense')}
                    </Text>
                    <Icon name="chevron-down" size={14} color="#C7C7CC" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <TouchableOpacity style={s.addSplitBtn} onPress={addSplitItem} activeOpacity={0.6}>
            <Icon name="add-circle-outline" size={20} color="#007AFF" />
            <Text style={s.addSplitText}>Add line item</Text>
          </TouchableOpacity>

          <View style={s.splitFooter}>
            <Text style={s.splitFooterLabel}>Allocated</Text>
            <Text
              style={[
                s.splitFooterAmount,
                splitTotal === expAmountCents ? { color: '#34C759' } : { color: '#FF3B30' },
              ]}
            >
              {formatCurrency(splitTotal, currency)}
            </Text>
          </View>
          {splitTotal !== expAmountCents && (
            <Text style={s.splitDiff}>
              {splitTotal < expAmountCents
                ? `${formatCurrency(expAmountCents - splitTotal, currency)} remaining`
                : `${formatCurrency(splitTotal - expAmountCents, currency)} over`}
            </Text>
          )}
        </View>
      )}

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveExpense}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.saveAnotherBtn, { borderColor: accent }]}
          onPress={saveExpense}
          activeOpacity={0.7}
        >
          <Icon name="add-circle-outline" size={20} color={accent} />
          <Text style={[s.saveAnotherText, { color: accent }]}>Save & Add Another</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderIncomeTab = () => (
    <>
      {renderAmountInput(incAmount, setIncAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'Destination Account',
          getAccountName(incAccountId),
          'wallet-outline',
          () => openPicker('Select Account', accountOptions, incAccountId, setIncAccountId),
        )}

        <View style={s.separator} />

        {renderDropdown(
          'Category',
          getCategoryName(incCategoryId, 'income'),
          'grid-outline',
          () => openPicker('Select Category', incomeCatOptions, incCategoryId, setIncCategoryId),
          getCategoryInfo(incCategoryId),
        )}

        <View style={s.separator} />
        {renderDateField(incDate)}

        <View style={s.separator} />

        {renderTextInput('Source', incSource, setIncSource, 'business-outline', '#34C759', 'e.g. Employer Inc.')}

        <View style={s.separator} />

        {renderTextInput('Note', incNote, setIncNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveIncome}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderTransferTab = () => (
    <>
      {renderAmountInput(xfrAmount, setXfrAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'From Account',
          getAccountName(xfrFromId),
          'arrow-up-circle-outline',
          () => openPicker('From Account', accountOptions, xfrFromId, setXfrFromId),
        )}

        <View style={s.transferArrowWrap}>
          <View style={s.transferArrowLine} />
          <View style={[s.transferArrowCircle, { backgroundColor: accent }]}>
            <Icon name="arrow-down" size={16} color="#FFFFFF" />
          </View>
          <View style={s.transferArrowLine} />
        </View>

        {renderDropdown(
          'To Account',
          getAccountName(xfrToId),
          'arrow-down-circle-outline',
          () => openPicker(
            'To Account',
            accountOptions.filter((a) => a.id !== xfrFromId),
            xfrToId,
            setXfrToId,
          ),
        )}

        <View style={s.separator} />
        {renderDateField(xfrDate)}

        <View style={s.separator} />

        {renderTextInput('Note', xfrNote, setXfrNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveTransfer}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.segmentWrap}>
            {TAB_CONFIG.map((tab) => {
              const active = activeTab === tab.key;
              const tabColor = TAB_ACCENT[tab.key];
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    s.segment,
                    active && { backgroundColor: tabColor + '14', borderColor: tabColor + '40' },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.6}
                >
                  <Icon
                    name={tab.icon}
                    size={18}
                    color={active ? tabColor : '#8E8E93'}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[s.segmentText, active && { color: tabColor, fontWeight: '700' }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {activeTab === 'expense' && renderExpenseTab()}
          {activeTab === 'income' && renderIncomeTab()}
          {activeTab === 'transfer' && renderTransferTab()}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={modalVisible}
        title={modalTitle}
        options={modalOptions}
        selectedId={modalSelectedId}
        onSelect={modalOnSelect}
        onClose={() => setModalVisible(false)}
      />

      {showSaved && (
        <Animated.View style={[s.toast, { opacity: savedOpacity }]} pointerEvents="none">
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={s.toastText}>Saved!</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },

  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  amountSymbol: {
    fontSize: 32,
    fontWeight: '300',
    marginRight: 4,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '700',
    minWidth: 80,
    textAlign: 'center',
    letterSpacing: -1,
    padding: 0,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
    marginLeft: 64,
  },

  field: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  fieldTextInput: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    padding: 0,
    margin: 0,
  },

  suggestionsWrap: {
    marginLeft: 48,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
    paddingTop: 6,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  suggestionText: {
    fontSize: 15,
    color: '#3A3A3C',
  },

  shorthandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  shorthandInput: {
    flex: 1,
    fontSize: 15,
    color: '#1C1C1E',
    padding: 0,
  },

  splitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
    marginBottom: 14,
  },
  splitToggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 8,
  },
  splitBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  splitBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  splitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  splitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  splitHeaderLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  splitHeaderAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
  },

  splitRow: {
    marginBottom: 12,
    backgroundColor: '#F9F9FB',
    borderRadius: 10,
    padding: 12,
  },
  splitRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  splitRowIndex: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
  },
  splitRowFields: {
    flexDirection: 'row',
    gap: 10,
  },
  splitAmountWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  splitAmountSymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
    marginRight: 4,
  },
  splitAmountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    paddingVertical: 8,
  },
  splitCategoryBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  splitCatDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  splitCategoryText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
  },

  addSplitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 2,
    marginBottom: 12,
  },
  addSplitText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 6,
  },

  splitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
  },
  splitFooterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  splitFooterAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  splitDiff: {
    textAlign: 'right',
    fontSize: 13,
    color: '#FF3B30',
    fontWeight: '500',
    marginTop: 4,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  saveBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  saveAnotherBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
  },
  saveAnotherText: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 6,
  },

  transferArrowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  transferArrowLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
  },
  transferArrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },

  toast: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  toastText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
