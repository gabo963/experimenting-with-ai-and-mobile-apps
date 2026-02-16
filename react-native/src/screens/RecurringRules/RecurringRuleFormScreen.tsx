import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { toCents } from '../../utils/currency';
import { today } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, RecurringRuleType, RecurringFrequency, Category, Account } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FormRoute = RouteProp<RootStackParamList, 'RecurringRuleForm'>;

const FREQUENCY_OPTIONS: Array<{ value: RecurringFrequency; label: string; icon: string }> = [
  { value: 'weekly', label: 'Weekly', icon: 'calendar-outline' },
  { value: 'bi-weekly', label: 'Bi-weekly', icon: 'calendar' },
  { value: 'monthly', label: 'Monthly', icon: 'calendar-number-outline' },
];

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RecurringRuleFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<FormRoute>();
  const { ruleId, type: paramType } = route.params || {};

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const allCategories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const expenseCategories = useMemo(
    () => allCategories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [allCategories],
  );

  const incomeCategories = useMemo(
    () => allCategories
      .filter((c) => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [allCategories],
  );

  const existingRule = useMemo(() => {
    if (!ruleId) return undefined;
    return useStore.getState().recurringRules.find((r) => r.id === ruleId);
  }, [ruleId]);

  const isEditing = !!existingRule;
  const ruleType: RecurringRuleType = existingRule?.type || paramType || 'expense';
  const isExpense = ruleType === 'expense';

  const categories = isExpense ? expenseCategories : incomeCategories;

  const [amountText, setAmountText] = useState(() => {
    if (existingRule) return String(existingRule.amount / 100);
    return '';
  });
  const [accountId, setAccountId] = useState<string | null>(
    existingRule?.accountId || (accounts.length > 0 ? accounts[0].id : null),
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    existingRule?.categoryId || null,
  );
  const [merchant, setMerchant] = useState(existingRule?.merchant || '');
  const [frequency, setFrequency] = useState<RecurringFrequency>(
    existingRule?.frequency || 'monthly',
  );
  const [dayOfRecurrence, setDayOfRecurrence] = useState(() => {
    if (existingRule) return String(existingRule.dayOfRecurrence);
    return '1';
  });
  const [startDate, setStartDate] = useState(existingRule?.startDate || today());
  const [endDate, setEndDate] = useState<string | null>(existingRule?.endDate || null);
  const [endDateText, setEndDateText] = useState(existingRule?.endDate || '');

  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);

  const selectedAccount = useMemo(
    () => (accountId ? accounts.find((a) => a.id === accountId) : null),
    [accountId, accounts],
  );

  const selectedCategory = useMemo(
    () => (categoryId ? categories.find((c) => c.id === categoryId) : null),
    [categoryId, categories],
  );

  const isMonthly = frequency === 'monthly';

  const handleSave = () => {
    const parsed = parseFloat(amountText);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than zero.');
      return;
    }
    if (!accountId) {
      Alert.alert('Account Required', `Please select ${isExpense ? 'a source account' : 'a destination account'}.`);
      return;
    }
    if (!categoryId) {
      Alert.alert('Category Required', 'Please select a category.');
      return;
    }

    const day = parseInt(dayOfRecurrence, 10);
    if (isNaN(day) || day < 1 || (isMonthly && day > 31) || (!isMonthly && day > 7)) {
      Alert.alert('Invalid Day', isMonthly ? 'Day must be between 1 and 31.' : 'Day must be between 1 (Monday) and 7 (Sunday).');
      return;
    }

    const amountCents = toCents(parsed, currency);
    const data = {
      type: ruleType,
      amount: amountCents,
      accountId,
      categoryId,
      merchant,
      frequency,
      dayOfRecurrence: day,
      startDate,
      endDate,
    };

    if (isEditing && existingRule) {
      const { type: _type, ...updates } = data;
      useStore.getState().updateRecurringRule(existingRule.id, updates);
    } else {
      useStore.getState().createRecurringRule(data);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingRule) return;
    Alert.alert(
      'Delete Rule',
      `Are you sure you want to delete "${existingRule.merchant || 'this rule'}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteRecurringRule(existingRule.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const renderAccountItem = ({ item }: { item: Account }) => (
    <TouchableOpacity
      style={[styles.pickerItem, accountId === item.id && styles.pickerItemActive]}
      activeOpacity={0.6}
      onPress={() => {
        setAccountId(item.id);
        setShowAccountPicker(false);
      }}
    >
      <View style={styles.pickerItemLeft}>
        <Icon name="wallet-outline" size={20} color={accountId === item.id ? '#007AFF' : '#636366'} />
        <Text style={[styles.pickerItemText, accountId === item.id && styles.pickerItemTextActive]}>
          {item.name}
        </Text>
      </View>
      {accountId === item.id && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.pickerItem, categoryId === item.id && styles.pickerItemActive]}
      activeOpacity={0.6}
      onPress={() => {
        setCategoryId(item.id);
        setShowCategoryPicker(false);
      }}
    >
      <View style={styles.pickerItemLeft}>
        <View style={[styles.catIconSmall, { backgroundColor: `${item.color}18` }]}>
          <Icon name={item.icon} size={16} color={item.color} />
        </View>
        <Text style={[styles.pickerItemText, categoryId === item.id && styles.pickerItemTextActive]}>
          {item.name}
        </Text>
      </View>
      {categoryId === item.id && <Icon name="checkmark-circle" size={22} color={item.color} />}
    </TouchableOpacity>
  );

  const dayPickerData = useMemo(() => {
    if (isMonthly) {
      return Array.from({ length: 31 }, (_, i) => i + 1);
    }
    return Array.from({ length: 7 }, (_, i) => i + 1);
  }, [isMonthly]);

  const renderDayItem = ({ item }: { item: number }) => {
    const isSelected = String(item) === dayOfRecurrence;
    const label = isMonthly ? String(item) : DAY_NAMES[item - 1];
    return (
      <TouchableOpacity
        style={[styles.dayPickerItem, isSelected && styles.dayPickerItemActive]}
        activeOpacity={0.6}
        onPress={() => {
          setDayOfRecurrence(String(item));
          setShowDayPicker(false);
        }}
      >
        <Text style={[styles.dayPickerText, isSelected && styles.dayPickerTextActive]}>
          {label}
        </Text>
        {isSelected && <Icon name="checkmark" size={20} color="#007AFF" />}
      </TouchableOpacity>
    );
  };

  const dayLabel = useMemo(() => {
    const d = parseInt(dayOfRecurrence, 10);
    if (isNaN(d)) return 'Select day';
    if (isMonthly) {
      const suffix =
        d === 1 || d === 21 || d === 31 ? 'st'
          : d === 2 || d === 22 ? 'nd'
            : d === 3 || d === 23 ? 'rd' : 'th';
      return `${d}${suffix} of the month`;
    }
    return DAY_NAMES[(d - 1) % 7] || 'Select day';
  }, [dayOfRecurrence, isMonthly]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.typeBanner, isExpense ? styles.typeBannerExpense : styles.typeBannerIncome]}>
          <Icon
            name={isExpense ? 'arrow-up-circle' : 'arrow-down-circle'}
            size={22}
            color={isExpense ? '#E5484D' : '#30A46C'}
          />
          <Text style={[styles.typeBannerText, { color: isExpense ? '#E5484D' : '#30A46C' }]}>
            {isExpense ? 'Recurring Expense' : 'Recurring Income'}
          </Text>
        </View>

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#D1D1D6"
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Details</Text>

          <Text style={styles.fieldLabel}>
            {isExpense ? 'Source Account' : 'Destination Account'}
          </Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowAccountPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              <Icon name="wallet-outline" size={18} color="#007AFF" />
              <Text style={styles.selectorText}>
                {selectedAccount?.name || 'Select account'}
              </Text>
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>Category</Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowCategoryPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              {selectedCategory ? (
                <>
                  <View style={[styles.catDot, { backgroundColor: selectedCategory.color }]} />
                  <Text style={styles.selectorText}>{selectedCategory.name}</Text>
                </>
              ) : (
                <Text style={styles.placeholderText}>Select category</Text>
              )}
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>
            {isExpense ? 'Merchant' : 'Source'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={isExpense ? 'e.g. Netflix, Gym' : 'e.g. Employer, Freelance'}
            placeholderTextColor="#AEAEB2"
            value={merchant}
            onChangeText={setMerchant}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Schedule</Text>

          <Text style={styles.fieldLabel}>Frequency</Text>
          <View style={styles.frequencyRow}>
            {FREQUENCY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.freqBtn,
                  frequency === opt.value && styles.freqBtnActive,
                ]}
                onPress={() => {
                  setFrequency(opt.value);
                  if (opt.value === 'monthly') {
                    const d = parseInt(dayOfRecurrence, 10);
                    if (isNaN(d) || d > 31) setDayOfRecurrence('1');
                  } else {
                    const d = parseInt(dayOfRecurrence, 10);
                    if (isNaN(d) || d > 7) setDayOfRecurrence('1');
                  }
                }}
                activeOpacity={0.7}
              >
                <Icon
                  name={opt.icon}
                  size={16}
                  color={frequency === opt.value ? '#007AFF' : '#AEAEB2'}
                />
                <Text style={[
                  styles.freqBtnText,
                  frequency === opt.value && styles.freqBtnTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>
            {isMonthly ? 'Day of Month' : 'Day of Week'}
          </Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowDayPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              <Icon name="today-outline" size={18} color="#007AFF" />
              <Text style={styles.selectorText}>{dayLabel}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          {isMonthly && (
            <View style={styles.dayNote}>
              <Icon name="information-circle-outline" size={14} color="#8E8E93" />
              <Text style={styles.dayNoteText}>
                For months with fewer days, last day of month will be used
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Duration</Text>

          <Text style={styles.fieldLabel}>Start Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#AEAEB2"
            value={startDate}
            onChangeText={setStartDate}
          />

          <Text style={styles.fieldLabel}>End Date</Text>
          {endDate !== null ? (
            <View style={styles.endDateRow}>
              <TextInput
                style={[styles.input, styles.endDateInput]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#AEAEB2"
                value={endDateText}
                onChangeText={(text) => {
                  setEndDateText(text);
                  setEndDate(text || null);
                }}
              />
              <TouchableOpacity
                style={styles.clearEndDate}
                onPress={() => {
                  setEndDate(null);
                  setEndDateText('');
                }}
                activeOpacity={0.7}
              >
                <Icon name="close-circle" size={22} color="#C7C7CC" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.noEndDateBtn}
              onPress={() => {
                setEndDate('');
                setEndDateText('');
              }}
              activeOpacity={0.7}
            >
              <Icon name="infinite-outline" size={18} color="#8E8E93" />
              <Text style={styles.noEndDateText}>No end date</Text>
              <Text style={styles.setEndDateText}>Set one</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!amountText || !accountId || !categoryId) && styles.saveButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={!amountText || !accountId || !categoryId}
        >
          <Icon name={isEditing ? 'checkmark-circle' : 'add-circle'} size={22} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Save Changes' : 'Create Rule'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={handleDelete}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteButtonText}>Delete Rule</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Modal visible={showAccountPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowAccountPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {isExpense ? 'Source Account' : 'Destination Account'}
            </Text>
            <FlatList
              data={accounts}
              keyExtractor={(item) => item.id}
              renderItem={renderAccountItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCategoryPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Category</Text>
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showDayPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowDayPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {isMonthly ? 'Day of Month' : 'Day of Week'}
            </Text>
            <FlatList
              data={dayPickerData}
              keyExtractor={(item) => String(item)}
              renderItem={renderDayItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  typeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  typeBannerExpense: {
    backgroundColor: '#E5484D10',
  },
  typeBannerIncome: {
    backgroundColor: '#30A46C10',
  },
  typeBannerText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: 24,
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
  placeholderText: {
    fontSize: 16,
    color: '#AEAEB2',
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  freqBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E8ED',
    gap: 6,
  },
  freqBtnActive: {
    backgroundColor: '#007AFF0D',
    borderColor: '#007AFF',
  },
  freqBtnText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#AEAEB2',
  },
  freqBtnTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
  dayNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 2,
  },
  dayNoteText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
    flex: 1,
  },
  endDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  endDateInput: {
    flex: 1,
  },
  clearEndDate: {
    padding: 4,
  },
  noEndDateBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    gap: 8,
  },
  noEndDateText: {
    flex: 1,
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
  setEndDateText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
  },
  saveButton: {
    height: 54,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    gap: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
  bottomSpacer: {
    height: 20,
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
  pickerList: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 4,
  },
  pickerItemActive: {
    backgroundColor: '#F8F8FA',
  },
  pickerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  pickerItemTextActive: {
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
  dayPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F2',
  },
  dayPickerItemActive: {
    backgroundColor: '#F8F8FA',
  },
  dayPickerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  dayPickerTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
});
