import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonProgressBar,
  IonTitle,
  IonToolbar,
  IonAlert,
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { useAppContext } from '../context/AppContext';
import { formatMoney } from '../utils/currency';
import { currentMonth, formatDateDisplay, getMonthFromDate } from '../utils/dates';

import { Account, Category } from '../models/types';

interface BudgetAlertRow {
  category: Category;
  spent: number;
  limit: number;
  progress: number;
}

const Dashboard: React.FC = () => {
  const history = useHistory();
  const { settings, accounts, transactions, categories, budgetRules, notifications } = useAppContext();

  const [showNotification, setShowNotification] = useState(true);

  const accountById = useMemo(() => {
    const map = new Map<string, Account>();
    for (const account of accounts) {
      map.set(account.id, account);
    }
    return map;
  }, [accounts]);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const category of categories) {
      map.set(category.id, category);
    }
    return map;
  }, [categories]);

  const netWorth = useMemo(() => {
    let assets = 0;
    let liabilities = 0;

    for (const account of accounts) {
      if (account.status !== 'active') {
        continue;
      }

      if (account.type === 'credit-card') {
        liabilities += account.balance;
      } else {
        assets += account.balance;
      }
    }

    return assets - liabilities;
  }, [accounts]);

  const budgetAlerts = useMemo<BudgetAlertRow[]>(() => {
    const month = currentMonth();
    const expenseByCategory = new Map<string, number>();

    for (const tx of transactions) {
      if (tx.type !== 'expense') {
        continue;
      }

      if (getMonthFromDate(tx.date) !== month) {
        continue;
      }

      for (const lineItem of tx.lineItems) {
        const current = expenseByCategory.get(lineItem.categoryId) ?? 0;
        expenseByCategory.set(lineItem.categoryId, current + lineItem.amount);
      }
    }

    const alerts: BudgetAlertRow[] = [];
    for (const rule of budgetRules) {
      if (rule.month !== month) {
        continue;
      }
      const category = categoryById.get(rule.categoryId);
      if (!category) {
        continue;
      }

      const spent = expenseByCategory.get(rule.categoryId) ?? 0;
      const progress = rule.monthlyLimit > 0 ? spent / rule.monthlyLimit : 0;
      if (progress >= 0.8) {
        alerts.push({
          category,
          spent,
          limit: rule.monthlyLimit,
          progress,
        });
      }
    }

    alerts.sort((a, b) => b.progress - a.progress);
    return alerts;
  }, [transactions, budgetRules, categoryById]);

  const recentTransactions = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => {
      if (a.date === b.date) {
        return 0;
      }
      return a.date > b.date ? -1 : 1;
    });

    return sorted.slice(0, 5);
  }, [transactions]);

  const undismissedNotification = useMemo(() => {
    return notifications.find((notification) => !notification.dismissed) ?? null;
  }, [notifications]);

  const currency = settings?.currency ?? 'USD';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Dashboard</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Net Worth</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <h1 style={{ margin: 0, fontSize: '2rem', lineHeight: 1.2 }}>{formatMoney(netWorth, currency)}</h1>
            <IonNote>Assets minus credit liabilities</IonNote>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Accounts</IonCardTitle>
          </IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {accounts.map((account) => {
                const isCredit = account.type === 'credit-card';
                const availableCredit = isCredit
                  ? Math.max(0, (account.creditLimit ?? 0) - account.balance)
                  : 0;

                return (
                  <IonItem key={account.id} button detail onClick={() => history.push(`/account/${account.id}`)}>
                    <IonLabel>
                      <h2>{account.name}</h2>
                      <p>{account.type}</p>
                    </IonLabel>

                    {isCredit ? (
                      <div style={{ textAlign: 'right' }}>
                        <IonNote color="danger">Owed: {formatMoney(account.balance, currency)}</IonNote>
                        <br />
                        <IonNote>Avail: {formatMoney(availableCredit, currency)}</IonNote>
                      </div>
                    ) : (
                      <IonBadge color="success">{formatMoney(account.balance, currency)}</IonBadge>
                    )}
                  </IonItem>
                );
              })}
            </IonList>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Budget Alerts</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            {budgetAlerts.length === 0 ? (
              <IonNote>No categories above 80% this month.</IonNote>
            ) : (
              <IonList inset={false}>
                {budgetAlerts.map((alert) => (
                  <IonItem key={alert.category.id} button detail onClick={() => history.push('/budgets')}>
                    <IonLabel>
                      <h3>{alert.category.name}</h3>
                      <p>
                        {formatMoney(alert.spent, currency)} / {formatMoney(alert.limit, currency)}
                      </p>
                      <IonProgressBar
                        value={Math.min(1, alert.progress)}
                        color={alert.progress >= 1 ? 'danger' : 'warning'}
                      />
                    </IonLabel>
                  </IonItem>
                ))}
              </IonList>
            )}
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Recent Transactions</IonCardTitle>
          </IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {recentTransactions.length === 0 ? (
                <IonItem lines="none">
                  <IonLabel>
                    <IonNote>No transactions yet.</IonNote>
                  </IonLabel>
                </IonItem>
              ) : (
                recentTransactions.map((tx) => {
                  const account = accountById.get(tx.accountId);
                  const primaryLineItem = tx.lineItems[0];
                  const category = primaryLineItem ? categoryById.get(primaryLineItem.categoryId) : undefined;

                  return (
                    <IonItem
                      key={tx.id}
                      button
                      detail
                      onClick={() => history.push('/transactions', { transactionId: tx.id })}
                    >
                      <IonLabel>
                        <h3>{tx.merchant || tx.note || 'Transaction'}</h3>
                        <p>{formatDateDisplay(tx.date)}</p>
                        <p>{account?.name ?? 'Unknown account'}</p>
                      </IonLabel>
                      <div style={{ textAlign: 'right' }}>
                        {category ? (
                          <IonChip
                            style={{
                              backgroundColor: category.color,
                              color: '#fff',
                              marginBottom: 6,
                            }}
                          >
                            <IonLabel>{category.name}</IonLabel>
                          </IonChip>
                        ) : null}
                        <div>
                          <IonNote color={tx.type === 'income' ? 'success' : tx.type === 'expense' ? 'danger' : 'medium'}>
                            {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''}
                            {formatMoney(tx.amount, currency)}
                          </IonNote>
                        </div>
                      </div>
                    </IonItem>
                  );
                })
              )}
            </IonList>
          </IonCardContent>
        </IonCard>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => history.push('/add')}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <IonAlert
          isOpen={Boolean(undismissedNotification) && showNotification}
          header="Reminder"
          message={undismissedNotification?.message}
          buttons={[
            {
              text: 'OK',
              role: 'confirm',
              handler: () => setShowNotification(false),
            },
          ]}
          onDidDismiss={() => setShowNotification(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
