import { useMemo, useState } from 'react';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCheckbox,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useParams } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

import { useAppContext } from '../context/AppContext';
import { formatMoney } from '../utils/currency';
import { today, currentMonth, formatDateDisplay, getMonthFromDate, isDateInRange } from '../utils/dates';
import { format, subMonths } from 'date-fns';
import type { TransactionType } from '../models/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

type DatePreset = 'this-month' | 'last-month' | 'last-3-months' | 'custom';

const AccountDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { settings, accounts, transactions, categories } = useAppContext();
  const currency = settings?.currency ?? 'USD';

  const account = useMemo(() => accounts.find(a => a.id === id) ?? null, [accounts, id]);
  const categoryMap = useMemo(() => new Map(categories.map(c => [c.id, c])), [categories]);

  const [datePreset, setDatePreset] = useState<DatePreset>('this-month');
  const [customStart, setCustomStart] = useState(today());
  const [customEnd, setCustomEnd] = useState(today());
  const [selectedTypes, setSelectedTypes] = useState<TransactionType[]>(['expense', 'income', 'transfer']);

  const dateRange = useMemo((): { start: string; end: string } => {
    const now = new Date();
    if (datePreset === 'this-month') return { start: currentMonth() + '-01', end: today() };
    if (datePreset === 'last-month') {
      const prev = subMonths(now, 1);
      return { start: format(prev, 'yyyy-MM') + '-01', end: format(prev, 'yyyy-MM') + '-31' };
    }
    if (datePreset === 'last-3-months') return { start: format(subMonths(now, 2), 'yyyy-MM') + '-01', end: today() };
    return { start: customStart, end: customEnd };
  }, [datePreset, customStart, customEnd]);

  const accountTxs = useMemo(() => {
    return transactions
      .filter(tx => tx.accountId === id || tx.toAccountId === id)
      .filter(tx => isDateInRange(tx.date, dateRange.start, dateRange.end))
      .filter(tx => selectedTypes.includes(tx.type))
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));
  }, [transactions, id, dateRange, selectedTypes]);

  const metrics = useMemo(() => {
    let inflows = 0;
    let outflows = 0;
    for (const tx of accountTxs) {
      if (tx.type === 'income' && tx.toAccountId === id) inflows += tx.amount;
      else if (tx.type === 'expense' && tx.accountId === id) outflows += tx.amount;
      else if (tx.type === 'transfer') {
        if (tx.toAccountId === id) inflows += tx.amount;
        if (tx.accountId === id) outflows += tx.amount;
      }
    }
    return { inflows, outflows, net: inflows - outflows };
  }, [accountTxs, id]);

  const chartData = useMemo(() => {
    if (!account) return null;
    const sorted = [...accountTxs].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    let balance = account.balance;
    for (const tx of [...sorted].reverse()) {
      if (tx.type === 'expense' && tx.accountId === id) balance += tx.amount;
      else if (tx.type === 'income' && tx.toAccountId === id) balance -= tx.amount;
      else if (tx.type === 'transfer') {
        if (tx.accountId === id) balance += tx.amount;
        if (tx.toAccountId === id) balance -= tx.amount;
      }
    }

    const labels: string[] = [];
    const data: number[] = [];
    for (const tx of sorted) {
      if (tx.type === 'expense' && tx.accountId === id) balance -= tx.amount;
      else if (tx.type === 'income' && tx.toAccountId === id) balance += tx.amount;
      else if (tx.type === 'transfer') {
        if (tx.accountId === id) balance -= tx.amount;
        if (tx.toAccountId === id) balance += tx.amount;
      }
      labels.push(tx.date);
      data.push(balance / 100);
    }
    return {
      labels,
      datasets: [{
        label: 'Balance',
        data,
        borderColor: '#1F6AA5',
        backgroundColor: 'rgba(31, 106, 165, 0.1)',
        fill: true,
        tension: 0.3,
      }],
    };
  }, [account, accountTxs, id]);

  if (!account) {
    return (
      <IonPage>
        <IonHeader><IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/accounts" /></IonButtons>
          <IonTitle>Account</IonTitle>
        </IonToolbar></IonHeader>
        <IonContent><IonNote>Account not found.</IonNote></IonContent>
      </IonPage>
    );
  }

  const isCredit = account.type === 'credit-card';
  const available = isCredit ? Math.max(0, (account.creditLimit ?? 0) - account.balance) : 0;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/accounts" /></IonButtons>
          <IonTitle>{account.name}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonCard>
          <IonCardContent>
            <h1 style={{ margin: 0, fontSize: '1.8rem' }}>
              {isCredit ? `Owed: ${formatMoney(account.balance, currency)}` : formatMoney(account.balance, currency)}
            </h1>
            <p>{account.type}{account.status === 'closed' ? ' (closed)' : ''}</p>
            {isCredit && (
              <p>Limit: {formatMoney(account.creditLimit ?? 0, currency)} | Available: {formatMoney(available, currency)}</p>
            )}
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader><IonCardTitle>Summary</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <IonList inset={false}>
              <IonItem>
                <IonLabel>Inflows</IonLabel>
                <IonBadge color="success">{formatMoney(metrics.inflows, currency)}</IonBadge>
              </IonItem>
              <IonItem>
                <IonLabel>Outflows</IonLabel>
                <IonBadge color="danger">{formatMoney(metrics.outflows, currency)}</IonBadge>
              </IonItem>
              <IonItem>
                <IonLabel>Net Change</IonLabel>
                <IonBadge color={metrics.net >= 0 ? 'success' : 'danger'}>{formatMoney(metrics.net, currency)}</IonBadge>
              </IonItem>
            </IonList>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader><IonCardTitle>Filters</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonSelect label="Date Range" value={datePreset} onIonChange={e => setDatePreset(e.detail.value)}>
                <IonSelectOption value="this-month">This month</IonSelectOption>
                <IonSelectOption value="last-month">Last month</IonSelectOption>
                <IonSelectOption value="last-3-months">Last 3 months</IonSelectOption>
                <IonSelectOption value="custom">Custom</IonSelectOption>
              </IonSelect>
            </IonItem>
            {datePreset === 'custom' && (
              <>
                <IonItem>
                  <IonInput label="Start" labelPlacement="stacked" type="date" value={customStart}
                    onIonInput={e => setCustomStart(String(e.detail.value ?? today()))} />
                </IonItem>
                <IonItem>
                  <IonInput label="End" labelPlacement="stacked" type="date" value={customEnd}
                    onIonInput={e => setCustomEnd(String(e.detail.value ?? today()))} />
                </IonItem>
              </>
            )}
            <IonItem lines="none">
              {(['expense', 'income', 'transfer'] as TransactionType[]).map(t => (
                <IonCheckbox key={t} checked={selectedTypes.includes(t)}
                  onIonChange={e => setSelectedTypes(prev =>
                    e.detail.checked ? [...prev, t] : prev.filter(x => x !== t)
                  )} style={{ marginRight: 12 }}>
                  {t}
                </IonCheckbox>
              ))}
            </IonItem>
          </IonCardContent>
        </IonCard>

        {chartData && chartData.labels.length > 0 && (
          <IonCard>
            <IonCardHeader><IonCardTitle>Balance Over Time</IonCardTitle></IonCardHeader>
            <IonCardContent>
              <Line data={chartData} options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { x: { display: true }, y: { display: true } },
              }} />
            </IonCardContent>
          </IonCard>
        )}

        <IonCard>
          <IonCardHeader><IonCardTitle>Transactions</IonCardTitle></IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {accountTxs.length === 0 && (
                <IonItem><IonLabel><IonNote>No transactions in this period.</IonNote></IonLabel></IonItem>
              )}
              {accountTxs.map(tx => {
                const cat = tx.lineItems[0] ? categoryMap.get(tx.lineItems[0].categoryId) : undefined;
                const label = tx.type === 'transfer'
                  ? `Transfer ${tx.accountId === id ? 'out' : 'in'}`
                  : tx.merchant || tx.note || 'Transaction';
                return (
                  <IonItem key={tx.id}>
                    <IonLabel>
                      <h3>{label}</h3>
                      <p>{formatDateDisplay(tx.date)}</p>
                    </IonLabel>
                    <div style={{ textAlign: 'right' }}>
                      {cat && (
                        <IonChip style={{ backgroundColor: cat.color, color: '#fff', marginBottom: 4 }}>
                          <IonLabel>{cat.name}</IonLabel>
                        </IonChip>
                      )}
                      <div>
                        <IonBadge color={tx.type === 'expense' ? 'danger' : tx.type === 'income' ? 'success' : 'medium'}>
                          {formatMoney(tx.amount, currency)}
                        </IonBadge>
                      </div>
                    </div>
                  </IonItem>
                );
              })}
            </IonList>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default AccountDetail;
