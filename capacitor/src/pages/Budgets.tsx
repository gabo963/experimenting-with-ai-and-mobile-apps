import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonPage,
  IonProgressBar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { chevronBack, chevronForward, restaurant, car, home, cash, briefcase } from 'ionicons/icons';
import { useMemo, useState } from 'react';

import { useAppContext } from '../context/AppContext';
import { BudgetRule, Category } from '../models/types';
import { db } from '../services/database';
import { formatMoney } from '../utils/currency';
import { currentMonth, formatMonthDisplay, getMonthFromDate } from '../utils/dates';
import { format, subMonths } from 'date-fns';

type BudgetDbApi = typeof db & {
  setBudget: (categoryId: string, month: string, limitCents: number) => Promise<void>;
  deleteBudget: (budgetRuleId: string) => Promise<void>;
};

interface BudgetRow {
  rule: BudgetRule;
  category: Category;
  spent: number;
  limit: number;
  progress: number;
  remaining: number;
  isOverBudget: boolean;
}

const iconMap: Record<string, string> = {
  restaurant,
  car,
  home,
  cash,
  briefcase,
};

const Budgets: React.FC = () => {
  const { settings, categories, transactions, budgetRules, refreshData } = useAppContext();

  const currency = settings?.currency ?? 'USD';
  const budgetDb = db as BudgetDbApi;
  const [displayedMonth, setDisplayedMonth] = useState<string>(currentMonth());

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<BudgetRule | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCategoryId, setNewCategoryId] = useState<string>('');
  const [newAmount, setNewAmount] = useState('');

  const expenseCategories = useMemo(() => {
    return categories
      .filter((category) => category.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }, [categories]);

  const spentByCategory = useMemo(() => {
    const spentMap = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type !== 'expense') {
        continue;
      }
      if (getMonthFromDate(tx.date) !== displayedMonth) {
        continue;
      }
      for (const lineItem of tx.lineItems) {
        const current = spentMap.get(lineItem.categoryId) ?? 0;
        spentMap.set(lineItem.categoryId, current + lineItem.amount);
      }
    }
    return spentMap;
  }, [transactions, displayedMonth]);

  const monthRules = useMemo(() => {
    return budgetRules.filter((rule) => rule.month === displayedMonth);
  }, [budgetRules, displayedMonth]);

  const budgetRows = useMemo<BudgetRow[]>(() => {
    const categoryMap = new Map(categories.map((category) => [category.id, category]));
    const rows: BudgetRow[] = [];

    for (const rule of monthRules) {
      const category = categoryMap.get(rule.categoryId);
      if (!category || category.type !== 'expense') {
        continue;
      }

      const spent = spentByCategory.get(rule.categoryId) ?? 0;
      const limit = rule.monthlyLimit;
      const progress = limit > 0 ? spent / limit : spent > 0 ? 1 : 0;
      const remaining = limit - spent;

      rows.push({
        rule,
        category,
        spent,
        limit,
        progress,
        remaining,
        isOverBudget: spent >= limit && limit > 0,
      });
    }

    rows.sort((a, b) => {
      if (a.isOverBudget !== b.isOverBudget) {
        return a.isOverBudget ? -1 : 1;
      }
      return b.progress - a.progress;
    });

    return rows;
  }, [monthRules, spentByCategory, categories]);

  const budgetedCategoryIds = useMemo(() => {
    return new Set(monthRules.map((rule) => rule.categoryId));
  }, [monthRules]);

  const unbudgetedCategories = useMemo(() => {
    return expenseCategories.filter((category) => !budgetedCategoryIds.has(category.id));
  }, [expenseCategories, budgetedCategoryIds]);

  const unbudgetedSpending = useMemo(() => {
    return unbudgetedCategories
      .map((category) => ({
        category,
        spent: spentByCategory.get(category.id) ?? 0,
      }))
      .filter((row) => row.spent > 0)
      .sort((a, b) => b.spent - a.spent);
  }, [unbudgetedCategories, spentByCategory]);

  const monthDate = new Date(`${displayedMonth}-01T00:00:00`);

  const goToPreviousMonth = (): void => {
    setDisplayedMonth(format(subMonths(monthDate, 1), 'yyyy-MM'));
  };

  const goToNextMonth = (): void => {
    setDisplayedMonth(format(subMonths(monthDate, -1), 'yyyy-MM'));
  };

  const openEditModal = (row: BudgetRow): void => {
    setEditingRule(row.rule);
    setEditAmount((row.limit / 100).toFixed(2));
    setIsEditModalOpen(true);
  };

  const closeEditModal = (): void => {
    setIsEditModalOpen(false);
    setEditingRule(null);
    setEditAmount('');
  };

  const closeAddModal = (): void => {
    setIsAddModalOpen(false);
    setNewCategoryId('');
    setNewAmount('');
  };

  const parseCents = (raw: string): number | null => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return null;
    }
    return Math.round(parsed * 100);
  };

  const handleSaveEditedBudget = async (): Promise<void> => {
    if (!editingRule) {
      return;
    }
    const cents = parseCents(editAmount);
    if (cents === null) {
      return;
    }
    await budgetDb.setBudget(editingRule.categoryId, displayedMonth, cents);
    await refreshData();
    closeEditModal();
  };

  const handleDeleteBudget = async (): Promise<void> => {
    if (!editingRule) {
      return;
    }
    await budgetDb.deleteBudget(editingRule.id);
    await refreshData();
    closeEditModal();
  };

  const handleOpenAddModal = (): void => {
    const firstCategory = unbudgetedCategories[0];
    setNewCategoryId(firstCategory ? firstCategory.id : '');
    setIsAddModalOpen(true);
  };

  const handleAddBudget = async (): Promise<void> => {
    const cents = parseCents(newAmount);
    if (!newCategoryId || cents === null) {
      return;
    }
    await budgetDb.setBudget(newCategoryId, displayedMonth, cents);
    await refreshData();
    closeAddModal();
  };

  const getProgressColor = (progress: number): 'primary' | 'warning' | 'danger' => {
    if (progress >= 1) {
      return 'danger';
    }
    if (progress >= 0.8) {
      return 'warning';
    }
    return 'primary';
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Budgets</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <IonButton fill="clear" onClick={goToPreviousMonth}>
                  <IonIcon slot="icon-only" icon={chevronBack} />
                </IonButton>
                <span>{formatMonthDisplay(displayedMonth)}</span>
                <IonButton fill="clear" onClick={goToNextMonth}>
                  <IonIcon slot="icon-only" icon={chevronForward} />
                </IonButton>
              </div>
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonButton expand="block" onClick={handleOpenAddModal} disabled={unbudgetedCategories.length === 0}>
              Add Budget
            </IonButton>

            {budgetRows.length === 0 ? (
              <IonNote>No budgets set for this month.</IonNote>
            ) : (
              <IonList inset={false}>
                {budgetRows.map((row) => {
                  const icon = iconMap[row.category.icon] ?? cash;
                  const clampedProgress = Math.min(Math.max(row.progress, 0), 1);

                  return (
                    <IonItem key={row.rule.id} button detail onClick={() => openEditModal(row)}>
                      <IonLabel>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 999,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: row.category.color,
                              color: '#fff',
                            }}
                          >
                            <IonIcon icon={icon} style={{ fontSize: 14 }} />
                          </span>
                          {row.category.name}
                        </h2>
                        <p>
                          {row.spent === 0
                            ? `${formatMoney(0, currency)} / ${formatMoney(row.limit, currency)}`
                            : `${formatMoney(row.spent, currency)} spent of ${formatMoney(row.limit, currency)}`}
                        </p>
                        <p>
                          {row.remaining >= 0
                            ? `Remaining: ${formatMoney(row.remaining, currency)}`
                            : `Over by ${formatMoney(Math.abs(row.remaining), currency)}`}
                        </p>
                        <IonProgressBar value={clampedProgress} color={getProgressColor(row.progress)} />
                      </IonLabel>
                    </IonItem>
                  );
                })}
              </IonList>
            )}
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Unbudgeted Spending</IonCardTitle>
          </IonCardHeader>
          <IonCardContent style={{ paddingTop: 0 }}>
            {unbudgetedSpending.length === 0 ? (
              <IonNote>No unbudgeted spending this month.</IonNote>
            ) : (
              <IonList inset={false}>
                {unbudgetedSpending.map((row) => (
                  <IonItem key={row.category.id}>
                    <IonLabel>
                      <h3>{row.category.name}</h3>
                      <p>{formatMoney(row.spent, currency)}</p>
                    </IonLabel>
                  </IonItem>
                ))}
              </IonList>
            )}
          </IonCardContent>
        </IonCard>

        <IonModal isOpen={isEditModalOpen} onDidDismiss={closeEditModal}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Edit Budget</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={closeEditModal}>Close</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <IonList>
              <IonItem>
                <IonLabel position="stacked">Monthly limit</IonLabel>
                <IonInput
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={editAmount}
                  onIonInput={(event) => setEditAmount(event.detail.value ?? '')}
                />
              </IonItem>
            </IonList>
            <div style={{ padding: 16, display: 'grid', gap: 10 }}>
              <IonButton onClick={handleSaveEditedBudget}>Save Budget</IonButton>
              <IonButton color="danger" fill="outline" onClick={handleDeleteBudget}>
                Delete Budget
              </IonButton>
            </div>
          </IonContent>
        </IonModal>

        <IonModal isOpen={isAddModalOpen} onDidDismiss={closeAddModal}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Add Budget</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={closeAddModal}>Close</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <IonList>
              <IonItem>
                <IonLabel position="stacked">Category</IonLabel>
                <IonSelect value={newCategoryId} onIonChange={(event) => setNewCategoryId(event.detail.value)}>
                  {unbudgetedCategories.map((category) => (
                    <IonSelectOption key={category.id} value={category.id}>
                      {category.name}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">Monthly limit</IonLabel>
                <IonInput
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={newAmount}
                  onIonInput={(event) => setNewAmount(event.detail.value ?? '')}
                />
              </IonItem>
            </IonList>
            <div style={{ padding: 16 }}>
              <IonButton expand="block" onClick={handleAddBudget} disabled={!newCategoryId}>
                Save Budget
              </IonButton>
            </div>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Budgets;
