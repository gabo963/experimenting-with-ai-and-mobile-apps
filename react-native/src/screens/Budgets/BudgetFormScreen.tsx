import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FormRouteProp = RouteProp<RootStackParamList, 'BudgetForm'>;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatMonthDisplay(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}

export default function BudgetFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<FormRouteProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();
  const paramCategoryId = route.params?.categoryId;

  const existingRule = useMemo(() => {
    if (!paramCategoryId) return undefined;
    return useStore.getState().getBudgetForCategory(paramCategoryId, currentMonth);
  }, [paramCategoryId, currentMonth]);

  const isEditing = !!existingRule;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    paramCategoryId || null,
  );
  const [amountText, setAmountText] = useState(() => {
    if (existingRule) {
      const val = existingRule.monthlyLimit / 100;
      return val.toString();
    }
    return '';
  });
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const availableCategories = useMemo(() => {
    if (isEditing) return expenseCategories;
    return expenseCategories.filter((cat) => {
      const hasBudget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      return !hasBudget;
    });
  }, [expenseCategories, currentMonth, isEditing]);

  const selectedCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return expenseCategories.find((c) => c.id === selectedCategoryId) || null;
  }, [selectedCategoryId, expenseCategories]);

  const currentSpent = useMemo(() => {
    if (!selectedCategoryId) return 0;
    return useStore.getState().getSpentForCategory(selectedCategoryId, currentMonth);
  }, [selectedCategoryId, currentMonth]);

  const handleSave = () => {
    if (!selectedCategoryId) {
      Alert.alert('Select Category', 'Please choose an expense category for this budget.');
      return;
    }
    const parsed = parseFloat(amountText);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid monthly limit greater than zero.');
      return;
    }

    const limitCents = toCents(parsed, currency);
    useStore.getState().setBudgetRule(selectedCategoryId, limitCents, currentMonth);
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingRule) return;
    Alert.alert(
      'Remove Budget',
      `Remove the budget for ${selectedCategory?.name || 'this category'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteBudgetRule(existingRule.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.pickerItem}
      activeOpacity={0.6}
      onPress={() => {
        setSelectedCategoryId(item.id);
        setShowCategoryPicker(false);
      }}
    >
      <View style={[styles.pickerItemIcon, { backgroundColor: `${item.color}18` }]}>
        <Icon name={item.icon} size={18} color={item.color} />
      </View>
      <Text style={styles.pickerItemText}>{item.name}</Text>
      {selectedCategoryId === item.id && (
        <Icon name="checkmark" size={20} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.monthBadge}>
          <Icon name="calendar-outline" size={14} color="#8E8E93" />
          <Text style={styles.monthBadgeText}>{formatMonthDisplay(currentMonth)}</Text>
        </View>

        <Text style={styles.fieldLabel}>Category</Text>
        <TouchableOpacity
          style={[
            styles.dropdownButton,
            isEditing && styles.dropdownDisabled,
          ]}
          activeOpacity={isEditing ? 1 : 0.7}
          onPress={() => { if (!isEditing) setShowCategoryPicker(true); }}
        >
          {selectedCategory ? (
            <View style={styles.dropdownSelected}>
              <View style={[styles.dropdownIcon, { backgroundColor: `${selectedCategory.color}18` }]}>
                <Icon name={selectedCategory.icon} size={16} color={selectedCategory.color} />
              </View>
              <Text style={styles.dropdownSelectedText}>{selectedCategory.name}</Text>
            </View>
          ) : (
            <Text style={styles.dropdownPlaceholder}>Select a category</Text>
          )}
          {!isEditing && <Icon name="chevron-expand-outline" size={18} color="#C7C7CC" />}
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>Monthly Limit</Text>
        <View style={styles.amountInputWrap}>
          <TextInput
            style={styles.amountInput}
            value={amountText}
            onChangeText={setAmountText}
            placeholder="0.00"
            placeholderTextColor="#C7C7CC"
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>

        {selectedCategoryId && currentSpent > 0 && (
          <View style={styles.spentInfo}>
            <Icon name="information-circle-outline" size={16} color="#8E8E93" />
            <Text style={styles.spentInfoText}>
              Already spent {currency ? formatCurrency(currentSpent, currency) : '--'} this month
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!selectedCategoryId || !amountText) && styles.saveButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={!selectedCategoryId || !amountText}
        >
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Budget' : 'Save Budget'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={handleDelete}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteButtonText}>Remove Budget</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showCategoryPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity
              onPress={() => setShowCategoryPicker(false)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icon name="close-circle" size={28} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
          {availableCategories.length === 0 ? (
            <View style={styles.modalEmpty}>
              <Icon name="checkmark-done-circle-outline" size={40} color="#34C759" />
              <Text style={styles.modalEmptyTitle}>All categories budgeted</Text>
              <Text style={styles.modalEmptySubtitle}>
                Every expense category already has a budget this month
              </Text>
            </View>
          ) : (
            <FlatList
              data={availableCategories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  monthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 28,
  },
  monthBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  dropdownDisabled: {
    opacity: 0.7,
  },
  dropdownSelected: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dropdownSelectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#C7C7CC',
  },
  amountInputWrap: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  amountInput: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingVertical: 16,
    letterSpacing: -0.5,
  },
  spentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  spentInfoText: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  modalEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalEmptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 12,
  },
  modalEmptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  pickerList: {
    padding: 12,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  pickerItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  pickerItemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
});
