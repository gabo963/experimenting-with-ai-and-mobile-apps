import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, SectionList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { RootStackParamList, CurrencyCode, RecurringRule, RecurringRuleType } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  'bi-weekly': 'Bi-weekly',
  monthly: 'Monthly',
};

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatRecurrence(rule: RecurringRule): string {
  const freq = FREQUENCY_LABELS[rule.frequency] || rule.frequency;
  if (rule.frequency === 'monthly') {
    const suffix =
      rule.dayOfRecurrence === 1 || rule.dayOfRecurrence === 21 || rule.dayOfRecurrence === 31
        ? 'st'
        : rule.dayOfRecurrence === 2 || rule.dayOfRecurrence === 22
          ? 'nd'
          : rule.dayOfRecurrence === 3 || rule.dayOfRecurrence === 23
            ? 'rd'
            : 'th';
    return `${freq} on the ${rule.dayOfRecurrence}${suffix}`;
  }
  const dayName = DAY_NAMES[(rule.dayOfRecurrence - 1) % 7] || '';
  return `${freq} on ${dayName}`;
}

interface RuleSection {
  title: string;
  type: RecurringRuleType;
  data: RecurringRule[];
}

export default function RecurringRulesListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const rules = useStore((s) => s.recurringRules);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;

  const sections = useMemo<RuleSection[]>(() => {
    const expenses = rules.filter((r) => r.type === 'expense');
    const income = rules.filter((r) => r.type === 'income');
    const result: RuleSection[] = [];
    if (expenses.length > 0) result.push({ title: 'Expenses', type: 'expense', data: expenses });
    if (income.length > 0) result.push({ title: 'Income', type: 'income', data: income });
    return result;
  }, [rules]);

  const handleToggle = useCallback((rule: RecurringRule) => {
    const action = rule.status === 'active' ? 'Pause' : 'Resume';
    const name = rule.merchant || 'this rule';
    Alert.alert(
      `${action} Rule`,
      `${action} "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          onPress: () => useStore.getState().toggleRecurringRule(rule.id),
        },
      ],
    );
  }, []);

  const handleDelete = useCallback((rule: RecurringRule) => {
    const name = rule.merchant || 'this rule';
    Alert.alert(
      'Delete Rule',
      `Are you sure you want to delete "${name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => useStore.getState().deleteRecurringRule(rule.id),
        },
      ],
    );
  }, []);

  const renderRule = ({ item }: { item: RecurringRule }) => {
    const isPaused = item.status === 'paused';
    const category = useStore.getState().getCategoryById(item.categoryId);
    const account = useStore.getState().getAccountById(item.accountId);
    const isExpense = item.type === 'expense';

    return (
      <TouchableOpacity
        style={[styles.ruleCard, isPaused && styles.ruleCardPaused]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('RecurringRuleForm', { ruleId: item.id })}
        onLongPress={() => {
          Alert.alert(
            item.merchant || 'Rule Options',
            undefined,
            [
              {
                text: isPaused ? 'Resume' : 'Pause',
                onPress: () => useStore.getState().toggleRecurringRule(item.id),
              },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => handleDelete(item),
              },
              { text: 'Cancel', style: 'cancel' },
            ],
          );
        }}
      >
        <View style={styles.ruleTop}>
          <View style={styles.ruleLeft}>
            <View style={[styles.ruleIconWrap, { backgroundColor: isExpense ? '#FF3B3012' : '#34C75912' }]}>
              <Icon
                name={isExpense ? 'arrow-up-circle' : 'arrow-down-circle'}
                size={20}
                color={isExpense ? '#E5484D' : '#30A46C'}
              />
            </View>
            <View style={styles.ruleInfo}>
              <Text style={[styles.ruleName, isPaused && styles.textPaused]} numberOfLines={1}>
                {item.merchant || category?.name || 'Untitled'}
              </Text>
              <Text style={styles.ruleFrequency}>{formatRecurrence(item)}</Text>
            </View>
          </View>
          <View style={styles.ruleRight}>
            <Text style={[styles.ruleAmount, isPaused && styles.textPaused]}>
              {isExpense ? '-' : '+'}{currency ? formatCurrency(item.amount, currency) : '--'}
            </Text>
            <View style={[styles.statusBadge, isPaused ? styles.statusPaused : styles.statusActive]}>
              <View style={[styles.statusDot, { backgroundColor: isPaused ? '#8E8E93' : '#34C759' }]} />
              <Text style={[styles.statusText, { color: isPaused ? '#8E8E93' : '#34C759' }]}>
                {isPaused ? 'Paused' : 'Active'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.ruleMeta}>
          {category && (
            <View style={styles.metaChip}>
              <View style={[styles.metaDot, { backgroundColor: category.color }]} />
              <Text style={styles.metaText}>{category.name}</Text>
            </View>
          )}
          {account && (
            <View style={styles.metaChip}>
              <Icon name="wallet-outline" size={12} color="#8E8E93" />
              <Text style={styles.metaText}>{account.name}</Text>
            </View>
          )}
        </View>

        <View style={styles.ruleActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.6}
            onPress={() => handleToggle(item)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon
              name={isPaused ? 'play-circle-outline' : 'pause-circle-outline'}
              size={18}
              color={isPaused ? '#30A46C' : '#FF9500'}
            />
            <Text style={[styles.actionText, { color: isPaused ? '#30A46C' : '#FF9500' }]}>
              {isPaused ? 'Resume' : 'Pause'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.6}
            onPress={() => handleDelete(item)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon name="trash-outline" size={16} color="#FF3B30" />
            <Text style={[styles.actionText, { color: '#FF3B30' }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: { section: RuleSection }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionLeft}>
        <Icon
          name={section.type === 'expense' ? 'trending-down' : 'trending-up'}
          size={16}
          color={section.type === 'expense' ? '#E5484D' : '#30A46C'}
        />
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>
      <Text style={styles.sectionCount}>{section.data.length}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {rules.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Icon name="repeat-outline" size={40} color="#C7C7CC" />
          </View>
          <Text style={styles.emptyTitle}>No recurring rules</Text>
          <Text style={styles.emptySubtitle}>
            Set up recurring expenses and income to automate your transaction tracking
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderRule}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />
      )}

      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={[styles.addButton, styles.addExpenseBtn]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RecurringRuleForm', { type: 'expense' })}
        >
          <Icon name="arrow-up-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Expense Rule</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addButton, styles.addIncomeBtn]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RecurringRuleForm', { type: 'income' })}
        >
          <Icon name="arrow-down-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Income Rule</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 140,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  ruleCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  ruleCardPaused: {
    opacity: 0.6,
  },
  ruleTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  ruleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  ruleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ruleInfo: {
    flex: 1,
  },
  ruleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  ruleFrequency: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },
  ruleRight: {
    alignItems: 'flex-end',
  },
  ruleAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  textPaused: {
    color: '#AEAEB2',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  statusActive: {
    backgroundColor: '#34C75912',
  },
  statusPaused: {
    backgroundColor: '#8E8E9312',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  ruleMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8F8FA',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  metaDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636366',
  },
  ruleActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    gap: 8,
  },
  addButton: {
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  addExpenseBtn: {
    backgroundColor: '#E5484D',
    shadowColor: '#E5484D',
  },
  addIncomeBtn: {
    backgroundColor: '#30A46C',
    shadowColor: '#30A46C',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
