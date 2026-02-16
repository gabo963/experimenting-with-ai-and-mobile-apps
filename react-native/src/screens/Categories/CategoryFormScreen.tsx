import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { RootStackParamList, CategoryType, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const COLOR_PRESETS = [
  '#4A90D9', '#50C878', '#FF8C00', '#FF6B6B', '#9B59B6',
  '#E74C3C', '#F39C12', '#E91E63', '#3F51B5', '#00BCD4',
  '#27AE60', '#2ECC71', '#8E44AD', '#3498DB', '#95A5A6',
  '#1ABC9C', '#D35400', '#C0392B', '#7F8C8D', '#2C3E50',
];

const ICON_PRESETS = [
  'home', 'cart', 'car', 'restaurant', 'film',
  'heart', 'flash', 'bag', 'school', 'refresh',
  'briefcase', 'laptop', 'gift', 'return-down-back', 'trending-up',
  'ellipsis-horizontal', 'cash', 'card', 'airplane', 'basketball',
  'beer', 'book', 'build', 'bus', 'cafe',
  'call', 'camera', 'cut', 'fitness', 'game-controller',
  'medical', 'musical-notes', 'paw', 'pizza', 'shirt',
  'train', 'water',
];

export default function CategoryFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'CategoryForm'>>();
  const editingId = route.params?.categoryId;
  const defaultType = route.params?.type || 'expense';

  const existingCategory = useMemo(() => {
    if (!editingId) return undefined;
    return useStore.getState().getCategoryById(editingId);
  }, [editingId]);

  const isEditing = !!existingCategory;

  const [name, setName] = useState(existingCategory?.name || '');
  const [categoryType, setCategoryType] = useState<CategoryType>(
    existingCategory?.type || defaultType,
  );
  const [selectedColor, setSelectedColor] = useState(
    existingCategory?.color || COLOR_PRESETS[0],
  );
  const [selectedIcon, setSelectedIcon] = useState(
    existingCategory?.icon || ICON_PRESETS[0],
  );

  const allCategories = useStore((s) => [
    ...s.getCategoriesByType('expense'),
    ...s.getCategoriesByType('income'),
  ]);

  const nameIsUnique = useMemo(() => {
    const trimmed = name.trim().toLowerCase();
    if (!trimmed) return true;
    return !allCategories.some(
      (c) => c.name.toLowerCase() === trimmed && c.id !== editingId,
    );
  }, [name, allCategories, editingId]);

  const canSave = name.trim().length > 0 && nameIsUnique;

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a category name.');
      return;
    }
    if (!nameIsUnique) {
      Alert.alert('Duplicate Name', 'A category with this name already exists.');
      return;
    }

    if (isEditing && existingCategory) {
      useStore.getState().updateCategory(existingCategory.id, {
        name: name.trim(),
        icon: selectedIcon,
        color: selectedColor,
        keywords: [name.trim().toLowerCase()],
      });
    } else {
      useStore.getState().createCategory(
        name.trim(),
        categoryType,
        selectedIcon,
        selectedColor,
        [name.trim().toLowerCase()],
      );
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingCategory) return;

    const txCount = useStore.getState().getTransactionCountForCategory(existingCategory.id);
    if (txCount > 0) {
      navigation.navigate('CategoryReassign', { categoryId: existingCategory.id });
      return;
    }

    const budget = useStore.getState().getBudgetForCategory(existingCategory.id);
    const budgetWarning = budget
      ? '\n\nThis category has a budget set. Deleting will remove the budget.'
      : '';

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${existingCategory.name}"?${budgetWarning}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteCategory(existingCategory.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Category' : 'New Category'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.previewCard}>
          <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
            <Icon name={selectedIcon} size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.previewName}>{name.trim() || 'Category Name'}</Text>
          <View style={[styles.previewBadge, {
            backgroundColor: categoryType === 'expense' ? '#FF3B3014' : '#34C75914',
          }]}>
            <Text style={[styles.previewBadgeText, {
              color: categoryType === 'expense' ? '#FF3B30' : '#34C759',
            }]}>
              {categoryType === 'expense' ? 'Expense' : 'Income'}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            style={[styles.input, !nameIsUnique && styles.inputError]}
            placeholder="e.g. Groceries"
            placeholderTextColor="#C7C7CC"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus={!isEditing}
          />
          {!nameIsUnique && (
            <Text style={styles.errorText}>A category with this name already exists</Text>
          )}

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Type</Text>
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    categoryType === 'expense' && styles.typeOptionActiveExpense,
                  ]}
                  onPress={() => setCategoryType('expense')}
                  activeOpacity={0.7}
                >
                  <Icon
                    name="arrow-up-circle"
                    size={18}
                    color={categoryType === 'expense' ? '#FF3B30' : '#8E8E93'}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    categoryType === 'expense' && styles.typeOptionTextActiveExpense,
                  ]}>
                    Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    categoryType === 'income' && styles.typeOptionActiveIncome,
                  ]}
                  onPress={() => setCategoryType('income')}
                  activeOpacity={0.7}
                >
                  <Icon
                    name="arrow-down-circle"
                    size={18}
                    color={categoryType === 'income' ? '#34C759' : '#8E8E93'}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    categoryType === 'income' && styles.typeOptionTextActiveIncome,
                  ]}>
                    Income
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {isEditing && (
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyLabel}>Type</Text>
              <View style={styles.readOnlyValue}>
                <Icon
                  name={existingCategory?.type === 'expense' ? 'arrow-up-circle' : 'arrow-down-circle'}
                  size={16}
                  color="#8E8E93"
                />
                <Text style={styles.readOnlyText}>
                  {existingCategory?.type === 'expense' ? 'Expense' : 'Income'}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Color</Text>
          <View style={styles.colorGrid}>
            {COLOR_PRESETS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSwatchSelected,
                ]}
                onPress={() => setSelectedColor(color)}
                activeOpacity={0.7}
              >
                {selectedColor === color && (
                  <Icon name="checkmark" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Icon</Text>
          <View style={styles.iconGrid}>
            {ICON_PRESETS.map((iconName) => (
              <TouchableOpacity
                key={iconName}
                style={[
                  styles.iconCell,
                  selectedIcon === iconName && { backgroundColor: `${selectedColor}18`, borderColor: selectedColor },
                ]}
                onPress={() => setSelectedIcon(iconName)}
                activeOpacity={0.7}
              >
                <Icon
                  name={iconName}
                  size={22}
                  color={selectedIcon === iconName ? selectedColor : '#6E6E73'}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={!canSave}
        >
          <Icon name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Category'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.7}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteBtnText}>Delete Category</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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

  previewCard: {
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 20,
  },
  previewIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  previewName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  previewBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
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
    marginBottom: 10,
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
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    fontWeight: '500',
    marginTop: 6,
    paddingHorizontal: 4,
  },

  typeToggle: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    backgroundColor: '#FAFAFA',
  },
  typeOptionActiveExpense: {
    borderColor: '#FF3B30',
    backgroundColor: '#FF3B3010',
  },
  typeOptionActiveIncome: {
    borderColor: '#34C759',
    backgroundColor: '#34C75910',
  },
  typeOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  typeOptionTextActiveExpense: {
    color: '#FF3B30',
  },
  typeOptionTextActiveIncome: {
    color: '#34C759',
  },

  readOnlyField: {
    marginTop: 16,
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

  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },

  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F2F7',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    gap: 8,
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  saveBtnDisabled: {
    backgroundColor: '#B0D4FF',
    shadowOpacity: 0,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
