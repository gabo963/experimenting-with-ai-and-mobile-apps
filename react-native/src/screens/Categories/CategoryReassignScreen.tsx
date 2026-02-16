import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { RootStackParamList, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CategoryReassignScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'CategoryReassign'>>();
  const { categoryId } = route.params;

  const category = useMemo(
    () => useStore.getState().getCategoryById(categoryId),
    [categoryId],
  );

  const transactionCount = useMemo(
    () => useStore.getState().getTransactionCountForCategory(categoryId),
    [categoryId],
  );

  const otherCategories = useStore((s) => {
    if (!category) return [];
    return s.getCategoriesByType(category.type).filter((c) => c.id !== categoryId);
  });

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const selectedCategory = useMemo(
    () => otherCategories.find((c) => c.id === selectedCategoryId) || null,
    [selectedCategoryId, otherCategories],
  );

  const handleReassignAndDelete = () => {
    if (!selectedCategoryId) {
      Alert.alert('Select Category', 'Please choose a category to reassign transactions to.');
      return;
    }

    Alert.alert(
      'Reassign & Delete',
      `Move ${transactionCount} transaction${transactionCount === 1 ? '' : 's'} to "${selectedCategory?.name}" and delete "${category?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reassign & Delete',
          style: 'destructive',
          onPress: () => {
            const success = useStore.getState().deleteCategory(categoryId, selectedCategoryId);
            if (success) {
              navigation.popToTop();
            } else {
              Alert.alert('Error', 'Failed to reassign and delete. Please try again.');
            }
          },
        },
      ],
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategoryId === item.id && styles.categoryItemSelected,
      ]}
      activeOpacity={0.6}
      onPress={() => {
        setSelectedCategoryId(item.id);
        setShowPicker(false);
      }}
    >
      <View style={[styles.categoryIcon, { backgroundColor: `${item.color}18` }]}>
        <Icon name={item.icon} size={18} color={item.color} />
      </View>
      <Text style={[
        styles.categoryItemText,
        selectedCategoryId === item.id && styles.categoryItemTextSelected,
      ]}>
        {item.name}
      </Text>
      {selectedCategoryId === item.id && (
        <Icon name="checkmark-circle" size={22} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  if (!category) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Category not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reassign Transactions</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        <View style={styles.warningCard}>
          <View style={styles.warningIconWrap}>
            <Icon name="swap-horizontal" size={28} color="#FF9500" />
          </View>
          <Text style={styles.warningTitle}>
            {transactionCount} transaction{transactionCount === 1 ? '' : 's'} need{transactionCount === 1 ? 's' : ''} a new home
          </Text>
          <Text style={styles.warningSubtitle}>
            Before deleting{' '}
            <Text style={{ fontWeight: '700', color: category.color }}>
              {category.name}
            </Text>
            , choose where to move its transactions.
          </Text>
        </View>

        <View style={styles.reassignSection}>
          <View style={styles.flowRow}>
            <View style={styles.flowItem}>
              <View style={[styles.flowIcon, { backgroundColor: category.color }]}>
                <Icon name={category.icon} size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.flowLabel} numberOfLines={1}>{category.name}</Text>
            </View>

            <View style={styles.flowArrow}>
              <Icon name="arrow-forward" size={20} color="#C7C7CC" />
            </View>

            <View style={styles.flowItem}>
              {selectedCategory ? (
                <>
                  <View style={[styles.flowIcon, { backgroundColor: selectedCategory.color }]}>
                    <Icon name={selectedCategory.icon} size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.flowLabel} numberOfLines={1}>{selectedCategory.name}</Text>
                </>
              ) : (
                <>
                  <View style={[styles.flowIcon, { backgroundColor: '#E5E5EA' }]}>
                    <Icon name="help" size={20} color="#8E8E93" />
                  </View>
                  <Text style={[styles.flowLabel, { color: '#C7C7CC' }]}>Select</Text>
                </>
              )}
            </View>
          </View>
        </View>

        <Text style={styles.fieldLabel}>Move to</Text>
        <TouchableOpacity
          style={styles.dropdownButton}
          activeOpacity={0.7}
          onPress={() => setShowPicker(true)}
        >
          {selectedCategory ? (
            <View style={styles.dropdownSelected}>
              <View style={[styles.dropdownIcon, { backgroundColor: `${selectedCategory.color}18` }]}>
                <Icon name={selectedCategory.icon} size={16} color={selectedCategory.color} />
              </View>
              <Text style={styles.dropdownSelectedText}>{selectedCategory.name}</Text>
            </View>
          ) : (
            <Text style={styles.dropdownPlaceholder}>Choose a category…</Text>
          )}
          <Icon name="chevron-expand-outline" size={18} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.reassignBtn,
            !selectedCategoryId && styles.reassignBtnDisabled,
          ]}
          onPress={handleReassignAndDelete}
          activeOpacity={0.8}
          disabled={!selectedCategoryId}
        >
          <Icon name="swap-horizontal" size={20} color="#FFFFFF" />
          <Text style={styles.reassignBtnText}>Reassign & Delete</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity
              onPress={() => setShowPicker(false)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icon name="close-circle" size={28} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
          {otherCategories.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="alert-circle-outline" size={40} color="#FF9500" />
              <Text style={styles.emptyTitle}>No other categories</Text>
              <Text style={styles.emptySubtitle}>
                Create another {category.type} category first before reassigning.
              </Text>
            </View>
          ) : (
            <FlatList
              data={otherCategories}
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },

  warningCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  warningIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FF950014',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  warningSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '400',
  },

  reassignSection: {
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
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  flowIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  flowArrow: {
    paddingHorizontal: 12,
    paddingBottom: 20,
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

  reassignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#FF3B30',
    borderRadius: 14,
    gap: 8,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  reassignBtnDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  reassignBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 12,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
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
  pickerList: {
    padding: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  categoryItemSelected: {
    backgroundColor: '#EBF5FF',
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  categoryItemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  categoryItemTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
});
