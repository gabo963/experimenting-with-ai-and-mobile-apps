import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { toCents } from '../../utils/currency';
import { RootStackParamList, CurrencyCode, AccountType } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPES: Array<{ value: AccountType; label: string; icon: string }> = [
  { value: 'cash', label: 'Cash', icon: 'cash-outline' },
  { value: 'debit-checking', label: 'Checking', icon: 'card-outline' },
  { value: 'savings', label: 'Savings', icon: 'wallet-outline' },
  { value: 'credit-card', label: 'Credit Card', icon: 'card-outline' },
];

export default function AccountFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'AccountForm'>>();
  const editingId = route.params?.accountId;

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const existingAccount = useMemo(() => {
    if (!editingId) return undefined;
    return useStore.getState().getAccountById(editingId);
  }, [editingId]);

  const isEditing = !!existingAccount;

  const [name, setName] = useState(existingAccount?.name || '');
  const [accountType, setAccountType] = useState<AccountType>(existingAccount?.type || 'debit-checking');
  const [openingBalance, setOpeningBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState(
    existingAccount?.type === 'credit-card' && existingAccount.creditLimit > 0
      ? String(existingAccount.creditLimit / 100)
      : '',
  );
  const [showTypePicker, setShowTypePicker] = useState(false);

  const isCreditCard = isEditing ? existingAccount?.type === 'credit-card' : accountType === 'credit-card';

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter an account name.');
      return;
    }

    if (isEditing && existingAccount) {
      const updates: { name?: string; creditLimit?: number } = {
        name: name.trim(),
      };
      if (existingAccount.type === 'credit-card') {
        const limitNum = parseFloat(creditLimit) || 0;
        if (limitNum <= 0) {
          Alert.alert('Credit Limit', 'Please enter a valid credit limit.');
          return;
        }
        updates.creditLimit = toCents(limitNum, currency);
      }
      useStore.getState().updateAccount(existingAccount.id, updates);
      navigation.goBack();
      return;
    }

    const balanceNum = parseFloat(openingBalance) || 0;
    if (accountType === 'credit-card') {
      const limitNum = parseFloat(creditLimit) || 0;
      if (limitNum <= 0) {
        Alert.alert('Credit Limit', 'Please enter a valid credit limit for your credit card.');
        return;
      }
      useStore.getState().createAccount(
        name.trim(),
        accountType,
        toCents(balanceNum, currency),
        toCents(limitNum, currency),
      );
    } else {
      useStore.getState().createAccount(
        name.trim(),
        accountType,
        toCents(balanceNum, currency),
      );
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Account' : 'New Account'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Account Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Main Checking"
            placeholderTextColor="#C7C7CC"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus={!isEditing}
          />

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Account Type</Text>
              <TouchableOpacity
                style={styles.pickerBtn}
                onPress={() => setShowTypePicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.pickerBtnInner}>
                  <Icon
                    name={ACCOUNT_TYPES.find((t) => t.value === accountType)?.icon || 'wallet-outline'}
                    size={18}
                    color="#007AFF"
                  />
                  <Text style={styles.pickerBtnText}>
                    {ACCOUNT_TYPES.find((t) => t.value === accountType)?.label}
                  </Text>
                </View>
                <Icon name="chevron-down" size={16} color="#8E8E93" />
              </TouchableOpacity>
            </>
          )}

          {isEditing && (
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyLabel}>Account Type</Text>
              <View style={styles.readOnlyValue}>
                <Icon
                  name={ACCOUNT_TYPES.find((t) => t.value === existingAccount?.type)?.icon || 'wallet-outline'}
                  size={16}
                  color="#8E8E93"
                />
                <Text style={styles.readOnlyText}>
                  {ACCOUNT_TYPES.find((t) => t.value === existingAccount?.type)?.label}
                </Text>
              </View>
            </View>
          )}

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Opening Balance</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#C7C7CC"
                value={openingBalance}
                onChangeText={setOpeningBalance}
                keyboardType="decimal-pad"
              />
            </>
          )}

          {isCreditCard && (
            <>
              <Text style={styles.fieldLabel}>Credit Limit</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#C7C7CC"
                value={creditLimit}
                onChangeText={setCreditLimit}
                keyboardType="decimal-pad"
              />
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !name.trim() && styles.saveBtnDisabled]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={!name.trim()}
        >
          <Icon name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Account'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showTypePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTypePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowTypePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Account Type</Text>
            {ACCOUNT_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.modalOption,
                  accountType === type.value && styles.modalOptionSelected,
                ]}
                onPress={() => {
                  setAccountType(type.value);
                  setShowTypePicker(false);
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.modalOptionIcon,
                  accountType === type.value && styles.modalOptionIconSelected,
                ]}>
                  <Icon
                    name={type.icon}
                    size={20}
                    color={accountType === type.value ? '#007AFF' : '#8E8E93'}
                  />
                </View>
                <Text style={[
                  styles.modalOptionText,
                  accountType === type.value && styles.modalOptionTextSelected,
                ]}>
                  {type.label}
                </Text>
                {accountType === type.value && (
                  <Icon name="checkmark-circle" size={22} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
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
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  headerRight: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 20,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  pickerBtn: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  pickerBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickerBtnText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },

  readOnlyField: {
    marginTop: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
  },
  readOnlyLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  readOnlyValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readOnlyText: {
    fontSize: 15,
    color: '#3A3A3C',
    fontWeight: '500',
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    gap: 8,
  },
  saveBtnDisabled: {
    backgroundColor: '#B0D4FF',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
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
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  modalOptionSelected: {
    backgroundColor: '#EBF5FF',
  },
  modalOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  modalOptionIconSelected: {
    backgroundColor: '#007AFF18',
  },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  modalOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
