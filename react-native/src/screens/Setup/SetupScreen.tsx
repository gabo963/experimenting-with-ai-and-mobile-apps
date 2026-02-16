import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { CurrencyCode, AccountType, RecurringFrequency } from '../../types';
import { useStore } from '../../store/useStore';
import { getCurrencyList } from '../../utils/currency';
import { toCents } from '../../utils/currency';
import { today } from '../../utils/dates';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ACCOUNT_TYPES: Array<{ value: AccountType; label: string }> = [
  { value: 'cash', label: 'Cash' },
  { value: 'debit-checking', label: 'Debit / Checking' },
  { value: 'savings', label: 'Savings' },
  { value: 'credit-card', label: 'Credit Card' },
];

const FREQUENCIES: Array<{ value: RecurringFrequency; label: string }> = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'bi-weekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export default function SetupScreen() {
  const [step, setStep] = useState(1);

  const setCurrency = useStore((s) => s.setCurrency);
  const createAccount = useStore((s) => s.createAccount);
  const initializeDefaultCategories = useStore((s) => s.initializeDefaultCategories);
  const createRecurringRule = useStore((s) => s.createRecurringRule);
  const completeSetup = useStore((s) => s.completeSetup);
  const getActiveAccounts = useStore((s) => s.getActiveAccounts);
  const getCategoriesByType = useStore((s) => s.getCategoriesByType);
  const currency = useStore((s) => s.settings.currency);

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');

  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('debit-checking');
  const [openingBalance, setOpeningBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [showAccountTypePicker, setShowAccountTypePicker] = useState(false);

  const [wantsRecurring, setWantsRecurring] = useState<boolean | null>(null);
  const [recurringAmount, setRecurringAmount] = useState('');
  const [recurringAccountId, setRecurringAccountId] = useState('');
  const [recurringCategoryId, setRecurringCategoryId] = useState('');
  const [recurringSource, setRecurringSource] = useState('');
  const [recurringFrequency, setRecurringFrequency] = useState<RecurringFrequency>('monthly');
  const [recurringDay, setRecurringDay] = useState('1');
  const [recurringStartDate, setRecurringStartDate] = useState(today());
  const [showFrequencyPicker, setShowFrequencyPicker] = useState(false);
  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const currencies = useMemo(() => getCurrencyList(), []);

  const filteredCurrencies = useMemo(() => {
    if (!currencySearch.trim()) return currencies;
    const q = currencySearch.toLowerCase();
    return currencies.filter(
      (c) => c.code.toLowerCase().includes(q) || c.label.toLowerCase().includes(q),
    );
  }, [currencies, currencySearch]);

  const handleCurrencyNext = useCallback(() => {
    if (!selectedCurrency) {
      Alert.alert('Select a Currency', 'Please choose your currency to continue.');
      return;
    }
    setCurrency(selectedCurrency);
    setStep(2);
  }, [selectedCurrency, setCurrency]);

  const handleAccountNext = useCallback(() => {
    if (!accountName.trim()) {
      Alert.alert('Account Name', 'Please enter a name for your account.');
      return;
    }
    if (openingBalance !== '' && openingBalance !== '0') {
      const parsed = parseFloat(openingBalance);
      if (isNaN(parsed)) {
        Alert.alert('Invalid Balance', 'Please enter a valid opening balance.');
        return;
      }
    }
    if (accountType === 'credit-card' && !creditLimit.trim()) {
      Alert.alert('Credit Limit', 'Please enter a credit limit for your credit card.');
      return;
    }

    const balanceNum = parseFloat(openingBalance) || 0;
    const limitNum = parseFloat(creditLimit) || 0;
    const currencyCode = selectedCurrency || (currency as CurrencyCode) || 'USD';

    createAccount(
      accountName.trim(),
      accountType,
      toCents(balanceNum, currencyCode),
      accountType === 'credit-card' ? toCents(limitNum, currencyCode) : undefined,
    );
    initializeDefaultCategories();
    setStep(3);
  }, [accountName, openingBalance, accountType, creditLimit, selectedCurrency, currency, createAccount, initializeDefaultCategories]);

  const handleRecurringSubmit = useCallback(() => {
    if (!recurringAmount.trim() || parseFloat(recurringAmount) <= 0) {
      Alert.alert('Amount Required', 'Please enter a valid income amount.');
      return;
    }
    if (!recurringAccountId) {
      Alert.alert('Account Required', 'Please select a destination account.');
      return;
    }
    if (!recurringCategoryId) {
      Alert.alert('Category Required', 'Please select an income category.');
      return;
    }
    const dayNum = parseInt(recurringDay, 10);
    if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      Alert.alert('Invalid Day', 'Please enter a day between 1 and 31.');
      return;
    }

    const currencyCode = selectedCurrency || (currency as CurrencyCode) || 'USD';

    createRecurringRule({
      type: 'income',
      amount: toCents(parseFloat(recurringAmount), currencyCode),
      accountId: recurringAccountId,
      categoryId: recurringCategoryId,
      merchant: recurringSource.trim() || undefined,
      frequency: recurringFrequency,
      dayOfRecurrence: dayNum,
      startDate: recurringStartDate,
      endDate: null,
    });
    completeSetup();
  }, [recurringAmount, recurringAccountId, recurringCategoryId, recurringDay, recurringSource, recurringFrequency, recurringStartDate, selectedCurrency, currency, createRecurringRule, completeSetup]);

  const handleSkip = useCallback(() => {
    completeSetup();
  }, [completeSetup]);

  const renderStepIndicator = () => (
    <View style={styles.stepRow}>
      {[1, 2, 3].map((s) => (
        <View key={s} style={styles.stepDotContainer}>
          <View style={[styles.stepDot, s === step && styles.stepDotActive, s < step && styles.stepDotDone]}>
            <Text style={[styles.stepDotText, (s === step || s < step) && styles.stepDotTextActive]}>
              {s}
            </Text>
          </View>
          {s < 3 && (
            <View style={[styles.stepLine, s < step && styles.stepLineDone]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStepLabel = () => (
    <Text style={styles.stepLabel}>Step {step} of 3</Text>
  );

  const renderCurrencyStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.heading}>Choose Your Currency</Text>
      <Text style={styles.subheading}>
        Select your currency. This cannot be changed later.
      </Text>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>&#x1F50D;</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search currencies..."
          placeholderTextColor="#999"
          value={currencySearch}
          onChangeText={setCurrencySearch}
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={filteredCurrencies}
        keyExtractor={(item) => item.code}
        style={styles.currencyList}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.currencyItem,
              selectedCurrency === item.code && styles.currencyItemSelected,
            ]}
            onPress={() => setSelectedCurrency(item.code)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.currencyCode,
              selectedCurrency === item.code && styles.currencyCodeSelected,
            ]}>
              {item.code}
            </Text>
            <Text style={[
              styles.currencyLabel,
              selectedCurrency === item.code && styles.currencyLabelSelected,
            ]}>
              {item.label}
            </Text>
            {selectedCurrency === item.code && (
              <View style={styles.checkCircle}>
                <Text style={styles.checkMark}>&#x2713;</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[styles.primaryBtn, !selectedCurrency && styles.primaryBtnDisabled]}
        onPress={handleCurrencyNext}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryBtnText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderAccountStep = () => (
    <ScrollView
      style={styles.stepContent}
      contentContainerStyle={styles.scrollPadding}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Create Your First Account</Text>
      <Text style={styles.subheading}>
        Create your first account to start tracking money.
      </Text>

      <Text style={styles.fieldLabel}>Account Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Main Checking"
        placeholderTextColor="#999"
        value={accountName}
        onChangeText={setAccountName}
        autoCapitalize="words"
      />

      <Text style={styles.fieldLabel}>Account Type</Text>
      <TouchableOpacity
        style={styles.pickerBtn}
        onPress={() => setShowAccountTypePicker(!showAccountTypePicker)}
        activeOpacity={0.7}
      >
        <Text style={styles.pickerBtnText}>
          {ACCOUNT_TYPES.find((t) => t.value === accountType)?.label}
        </Text>
        <Text style={styles.pickerChevron}>{showAccountTypePicker ? '\u25B2' : '\u25BC'}</Text>
      </TouchableOpacity>
      {showAccountTypePicker && (
        <View style={styles.pickerDropdown}>
          {ACCOUNT_TYPES.map((t) => (
            <TouchableOpacity
              key={t.value}
              style={[styles.pickerOption, accountType === t.value && styles.pickerOptionSelected]}
              onPress={() => {
                setAccountType(t.value);
                setShowAccountTypePicker(false);
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.pickerOptionText, accountType === t.value && styles.pickerOptionTextSelected]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.fieldLabel}>Opening Balance</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        placeholderTextColor="#999"
        value={openingBalance}
        onChangeText={setOpeningBalance}
        keyboardType="decimal-pad"
      />

      {accountType === 'credit-card' && (
        <>
          <Text style={styles.fieldLabel}>Credit Limit</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor="#999"
            value={creditLimit}
            onChangeText={setCreditLimit}
            keyboardType="decimal-pad"
          />
        </>
      )}

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(1)} activeOpacity={0.7}>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleAccountNext} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderRecurringStep = () => {
    const accounts = getActiveAccounts();
    const incomeCategories = getCategoriesByType('income');

    if (wantsRecurring === null) {
      return (
        <View style={styles.stepContent}>
          <Text style={styles.heading}>Recurring Income</Text>
          <Text style={styles.subheading}>
            Do you have regular income like a paycheck? Set it up now or skip.
          </Text>

          <View style={styles.choiceContainer}>
            <TouchableOpacity
              style={styles.choiceCard}
              onPress={() => {
                setWantsRecurring(true);
                if (accounts.length > 0 && !recurringAccountId) {
                  setRecurringAccountId(accounts[0].id);
                }
                if (incomeCategories.length > 0 && !recurringCategoryId) {
                  setRecurringCategoryId(incomeCategories[0].id);
                }
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.choiceIcon}>&#x1F4B0;</Text>
              <Text style={styles.choiceTitle}>Set up recurring income</Text>
              <Text style={styles.choiceDesc}>Track your paycheck or other regular income</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.choiceCard, styles.choiceCardSecondary]}
              onPress={handleSkip}
              activeOpacity={0.7}
            >
              <Text style={styles.choiceIcon}>&#x23E9;</Text>
              <Text style={styles.choiceTitle}>Skip for now</Text>
              <Text style={styles.choiceDesc}>You can always add this later</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(2)} activeOpacity={0.7}>
            <Text style={styles.secondaryBtnText}>Back</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.stepContent}
        contentContainerStyle={styles.scrollPadding}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Set Up Recurring Income</Text>
        <Text style={styles.subheading}>
          Tell us about your regular income source.
        </Text>

        <Text style={styles.fieldLabel}>Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#999"
          value={recurringAmount}
          onChangeText={setRecurringAmount}
          keyboardType="decimal-pad"
        />

        <Text style={styles.fieldLabel}>Destination Account</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowAccountPicker(!showAccountPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {accounts.find((a) => a.id === recurringAccountId)?.name || 'Select account'}
          </Text>
          <Text style={styles.pickerChevron}>{showAccountPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showAccountPicker && (
          <View style={styles.pickerDropdown}>
            {accounts.map((a) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.pickerOption, recurringAccountId === a.id && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringAccountId(a.id);
                  setShowAccountPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringAccountId === a.id && styles.pickerOptionTextSelected]}>
                  {a.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Category</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {incomeCategories.find((c) => c.id === recurringCategoryId)?.name || 'Select category'}
          </Text>
          <Text style={styles.pickerChevron}>{showCategoryPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showCategoryPicker && (
          <View style={styles.pickerDropdown}>
            {incomeCategories.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.pickerOption, recurringCategoryId === c.id && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringCategoryId(c.id);
                  setShowCategoryPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringCategoryId === c.id && styles.pickerOptionTextSelected]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Source (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Employer name"
          placeholderTextColor="#999"
          value={recurringSource}
          onChangeText={setRecurringSource}
          autoCapitalize="words"
        />

        <Text style={styles.fieldLabel}>Frequency</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowFrequencyPicker(!showFrequencyPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {FREQUENCIES.find((f) => f.value === recurringFrequency)?.label}
          </Text>
          <Text style={styles.pickerChevron}>{showFrequencyPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showFrequencyPicker && (
          <View style={styles.pickerDropdown}>
            {FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f.value}
                style={[styles.pickerOption, recurringFrequency === f.value && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringFrequency(f.value);
                  setShowFrequencyPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringFrequency === f.value && styles.pickerOptionTextSelected]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Day of Recurrence</Text>
        <TextInput
          style={styles.input}
          placeholder={recurringFrequency === 'monthly' ? '1-31' : '1-7 (Mon-Sun)'}
          placeholderTextColor="#999"
          value={recurringDay}
          onChangeText={setRecurringDay}
          keyboardType="number-pad"
        />

        <Text style={styles.fieldLabel}>Start Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#999"
          value={recurringStartDate}
          onChangeText={setRecurringStartDate}
          autoCapitalize="none"
        />

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => setWantsRecurring(null)}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleRecurringSubmit} activeOpacity={0.8}>
            <Text style={styles.primaryBtnText}>Finish Setup</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          {renderStepIndicator()}
          {renderStepLabel()}
          {step === 1 && renderCurrencyStep()}
          {step === 2 && renderAccountStep()}
          {step === 3 && renderRecurringStep()}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepDotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  stepDotActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  stepDotDone: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },
  stepDotText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#999',
  },
  stepDotTextActive: {
    color: '#FFFFFF',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 4,
  },
  stepLineDone: {
    backgroundColor: '#34C759',
  },
  stepLabel: {
    textAlign: 'center',
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 20,
  },
  stepContent: {
    flex: 1,
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: 15,
    color: '#8E8E93',
    lineHeight: 22,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1C1C1E',
  },
  currencyList: {
    flex: 1,
    marginBottom: 16,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 4,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
  },
  currencyItemSelected: {
    backgroundColor: '#EBF5FF',
    borderWidth: 1.5,
    borderColor: '#007AFF',
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    width: 52,
  },
  currencyCodeSelected: {
    color: '#007AFF',
  },
  currencyLabel: {
    fontSize: 15,
    color: '#636366',
    flex: 1,
  },
  currencyLabelSelected: {
    color: '#007AFF',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  pickerBtn: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  pickerBtnText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  pickerChevron: {
    fontSize: 11,
    color: '#8E8E93',
  },
  pickerDropdown: {
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  pickerOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8ED',
  },
  pickerOptionSelected: {
    backgroundColor: '#EBF5FF',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  pickerOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  primaryBtn: {
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  primaryBtnDisabled: {
    backgroundColor: '#B0D4FF',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    paddingHorizontal: 28,
    marginRight: 12,
  },
  secondaryBtnText: {
    color: '#636366',
    fontSize: 17,
    fontWeight: '600',
  },
  btnRow: {
    flexDirection: 'row',
    marginTop: 28,
    alignItems: 'center',
  },
  choiceContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 20,
  },
  choiceCard: {
    backgroundColor: '#EBF5FF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  choiceCardSecondary: {
    backgroundColor: '#F5F5F7',
    borderColor: '#D1D1D6',
  },
  choiceIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  choiceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  choiceDesc: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
