import { useMemo, useState } from 'react';
import {
  IonBadge,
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
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { format, subMonths, subWeeks, startOfWeek } from 'date-fns';

import { useAppContext } from '../context/AppContext';
import { formatMoney } from '../utils/currency';
import { today, currentMonth, formatDateDisplay, getMonthFromDate, isDateInRange } from '../utils/dates';
import type { TransactionType } from '../models/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

type ViewTab = 'category' | 'income-expense' | 'trends' | 'account';
type TimePeriod = 'this-month' | 'last-month' | 'last-3' | 'last-6' | 'last-12' | 'custom';
type TrendGranularity = 'weekly' | 'monthly';

function getDateRange(preset: TimePeriod, customStart: string, customEnd: string): { start: string; end: string } {
  const now = new Date();
  const t = today();
  switch (preset) {
    case 'this-month': return { start: currentMonth() + '-01', end: t };
    case 'last-month': { const p = subMonths(now, 1); return { start: format(p, 'yyyy-MM') + '-01', end: format(p, 'yyyy-MM') + '-31' }; }
    case 'last-3': return { start: format(subMonths(now, 2), 'yyyy-MM') + '-01', end: t };
    case 'last-6': return { start: format(subMonths(now, 5), 'yyyy-MM') + '-01', end: t };
    case 'last-12': return { start: format(subMonths(now, 11), 'yyyy-MM') + '-01', end: t };
    case 'custom': return { start: customStart, end: customEnd };
  }
}

function getISOWeek(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const ws = startOfWeek(d, { weekStartsOn: 1 });
  return format(ws, 'yyyy-MM-dd');
}

const Analytics: React.FC = () => {
  const { settings, accounts, transactions, categories } = useAppContext();
  const currency = settings?.currency ?? 'USD';

  const [activeView, setActiveView] = useState<ViewTab>('category');
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('this-month');
  const [customStart, setCustomStart] = useState(today());
  const [customEnd, setCustomEnd] = useState(today());
  const [trendGranularity, setTrendGranularity] = useState<TrendGranularity>('monthly');
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.id ?? '');
  const [acctDatePreset, setAcctDatePreset] = useState<TimePeriod>('this-month');
  const [acctCustomStart, setAcctCustomStart] = useState(today());
  const [acctCustomEnd, setAcctCustomEnd] = useState(today());
  const [acctTypes, setAcctTypes] = useState<TransactionType[]>(['expense', 'income', 'transfer']);

  const categoryMap = useMemo(() => new Map(categories.map(c => [c.id, c])), [categories]);
  const dateRange = useMemo(() => getDateRange(timePeriod, customStart, customEnd), [timePeriod, customStart, customEnd]);

  const spendingByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      if (!isDateInRange(tx.date, dateRange.start, dateRange.end)) continue;
      for (const li of tx.lineItems) {
        map.set(li.categoryId, (map.get(li.categoryId) ?? 0) + li.amount);
      }
    }
    return [...map.entries()]
      .map(([catId, amount]) => ({ category: categoryMap.get(catId), amount }))
      .filter(r => r.category !== undefined)
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, dateRange, categoryMap]);

  const totalSpending = useMemo(() => spendingByCategory.reduce((s, r) => s + r.amount, 0), [spendingByCategory]);

  const categoryChartData = useMemo(() => ({
    labels: spendingByCategory.map(r => r.category?.name ?? ''),
    datasets: [{
      data: spendingByCategory.map(r => r.amount / 100),
      backgroundColor: spendingByCategory.map(r => r.category?.color ?? '#ccc'),
      borderWidth: 1,
    }],
  }), [spendingByCategory]);

  const incomeVsExpense = useMemo(() => {
    const monthMap = new Map<string, { income: number; expense: number }>();
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      monthMap.set(format(subMonths(now, i), 'yyyy-MM'), { income: 0, expense: 0 });
    }
    for (const tx of transactions) {
      const m = getMonthFromDate(tx.date);
      if (!monthMap.has(m)) continue;
      const entry = monthMap.get(m)!;
      if (tx.type === 'income') entry.income += tx.amount;
      else if (tx.type === 'expense') entry.expense += tx.amount;
    }
    const months = [...monthMap.keys()];
    const incomes = months.map(m => monthMap.get(m)!.income / 100);
    const expenses = months.map(m => monthMap.get(m)!.expense / 100);
    const nets = months.map(m => (monthMap.get(m)!.income - monthMap.get(m)!.expense));
    return { months, incomes, expenses, nets };
  }, [transactions]);

  const incExpChartData = useMemo(() => ({
    labels: incomeVsExpense.months.map(m => {
      const d = new Date(m + '-01T00:00:00');
      return format(d, 'MMM');
    }),
    datasets: [
      { label: 'Income', data: incomeVsExpense.incomes, backgroundColor: '#2E8B57' },
      { label: 'Expenses', data: incomeVsExpense.expenses, backgroundColor: '#D64550' },
    ],
  }), [incomeVsExpense]);

  const trendData = useMemo(() => {
    if (trendGranularity === 'monthly') {
      const now = new Date();
      const buckets: { label: string; total: number }[] = [];
      for (let i = 11; i >= 0; i--) {
        const m = format(subMonths(now, i), 'yyyy-MM');
        let total = 0;
        for (const tx of transactions) {
          if (tx.type === 'expense' && getMonthFromDate(tx.date) === m) total += tx.amount;
        }
        buckets.push({ label: format(subMonths(now, i), 'MMM'), total });
      }
      return buckets;
    }
    const now = new Date();
    const buckets: { label: string; total: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const weekStart = subWeeks(now, i);
      const ws = format(startOfWeek(weekStart, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const we = format(new Date(new Date(ws + 'T00:00:00').getTime() + 6 * 86400000), 'yyyy-MM-dd');
      let total = 0;
      for (const tx of transactions) {
        if (tx.type === 'expense' && isDateInRange(tx.date, ws, we)) total += tx.amount;
      }
      buckets.push({ label: format(new Date(ws + 'T00:00:00'), 'MMM d'), total });
    }
    return buckets;
  }, [transactions, trendGranularity]);

  const trendChartData = useMemo(() => ({
    labels: trendData.map(b => b.label),
    datasets: [{
      label: 'Spending',
      data: trendData.map(b => b.total / 100),
      borderColor: '#D64550',
      backgroundColor: 'rgba(214, 69, 80, 0.1)',
      fill: true,
      tension: 0.3,
    }],
  }), [trendData]);

  const trendComparison = useMemo(() => {
    if (trendData.length < 2) return null;
    const current = trendData[trendData.length - 1].total;
    const previous = trendData[trendData.length - 2].total;
    if (previous === 0) return { current, previous, pct: 0, direction: 'stable' as const };
    const pct = ((current - previous) / previous) * 100;
    const direction = Math.abs(pct) <= 5 ? 'stable' as const : pct > 0 ? 'up' as const : 'down' as const;
    return { current, previous, pct, direction };
  }, [trendData]);

  const acctDateRange = useMemo(() => getDateRange(acctDatePreset, acctCustomStart, acctCustomEnd), [acctDatePreset, acctCustomStart, acctCustomEnd]);

  const accountTxs = useMemo(() => {
    return transactions
      .filter(tx => tx.accountId === selectedAccountId || tx.toAccountId === selectedAccountId)
      .filter(tx => isDateInRange(tx.date, acctDateRange.start, acctDateRange.end))
      .filter(tx => acctTypes.includes(tx.type))
      .sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [transactions, selectedAccountId, acctDateRange, acctTypes]);

  const acctMetrics = useMemo(() => {
    let inflows = 0, outflows = 0;
    for (const tx of accountTxs) {
      if (tx.type === 'income' && tx.toAccountId === selectedAccountId) inflows += tx.amount;
      else if (tx.type === 'expense' && tx.accountId === selectedAccountId) outflows += tx.amount;
      else if (tx.type === 'transfer') {
        if (tx.toAccountId === selectedAccountId) inflows += tx.amount;
        if (tx.accountId === selectedAccountId) outflows += tx.amount;
      }
    }
    return { inflows, outflows, net: inflows - outflows };
  }, [accountTxs, selectedAccountId]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar><IonTitle>Analytics</IonTitle></IonToolbar>
        <IonToolbar>
          <IonSegment value={activeView} onIonChange={e => setActiveView(e.detail.value as ViewTab)} scrollable>
            <IonSegmentButton value="category">By Category</IonSegmentButton>
            <IonSegmentButton value="income-expense">Income/Expense</IonSegmentButton>
            <IonSegmentButton value="trends">Trends</IonSegmentButton>
            <IonSegmentButton value="account">By Account</IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {activeView === 'category' && (
          <>
            <IonCard>
              <IonCardContent>
                <IonItem>
                  <IonSelect label="Period" value={timePeriod} onIonChange={e => setTimePeriod(e.detail.value)}>
                    <IonSelectOption value="this-month">This month</IonSelectOption>
                    <IonSelectOption value="last-month">Last month</IonSelectOption>
                    <IonSelectOption value="last-3">Last 3 months</IonSelectOption>
                    <IonSelectOption value="last-6">Last 6 months</IonSelectOption>
                    <IonSelectOption value="last-12">Last 12 months</IonSelectOption>
                    <IonSelectOption value="custom">Custom</IonSelectOption>
                  </IonSelect>
                </IonItem>
                {timePeriod === 'custom' && (
                  <>
                    <IonItem>
                      <IonInput label="From" labelPlacement="stacked" type="date" value={customStart}
                        onIonInput={e => setCustomStart(String(e.detail.value ?? today()))} />
                    </IonItem>
                    <IonItem>
                      <IonInput label="To" labelPlacement="stacked" type="date" value={customEnd}
                        onIonInput={e => setCustomEnd(String(e.detail.value ?? today()))} />
                    </IonItem>
                  </>
                )}
              </IonCardContent>
            </IonCard>

            {spendingByCategory.length > 0 && (
              <IonCard>
                <IonCardContent>
                  <div style={{ maxWidth: 300, margin: '0 auto' }}>
                    <Doughnut data={categoryChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
                  </div>
                </IonCardContent>
              </IonCard>
            )}

            <IonCard>
              <IonCardHeader><IonCardTitle>Breakdown</IonCardTitle></IonCardHeader>
              <IonCardContent style={{ padding: 0 }}>
                <IonList inset={false}>
                  {spendingByCategory.length === 0 && (
                    <IonItem><IonLabel><IonNote>No expenses in this period.</IonNote></IonLabel></IonItem>
                  )}
                  {spendingByCategory.map(row => {
                    const pct = totalSpending > 0 ? Math.round((row.amount / totalSpending) * 100) : 0;
                    return (
                      <IonItem key={row.category!.id}>
                        <span className="cat-dot" style={{ backgroundColor: row.category!.color }} />
                        <IonLabel>
                          <h3>{row.category!.name}</h3>
                          <p>{pct}% of total</p>
                        </IonLabel>
                        <IonBadge>{formatMoney(row.amount, currency)}</IonBadge>
                      </IonItem>
                    );
                  })}
                </IonList>
              </IonCardContent>
            </IonCard>
          </>
        )}

        {activeView === 'income-expense' && (
          <>
            <IonCard>
              <IonCardHeader><IonCardTitle>Income vs Expenses (12 months)</IonCardTitle></IonCardHeader>
              <IonCardContent>
                <Bar data={incExpChartData} options={{
                  responsive: true,
                  plugins: { legend: { position: 'top' } },
                  scales: { y: { beginAtZero: true } },
                }} />
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardContent style={{ padding: 0 }}>
                <IonList inset={false}>
                  {incomeVsExpense.months.map((m, i) => {
                    const net = incomeVsExpense.nets[i];
                    return (
                      <IonItem key={m}>
                        <IonLabel>
                          <h3>{format(new Date(m + '-01T00:00:00'), 'MMMM yyyy')}</h3>
                        </IonLabel>
                        <IonNote slot="end" color={net > 0 ? 'success' : net < 0 ? 'danger' : 'medium'}>
                          Net: {formatMoney(net, currency)}
                        </IonNote>
                      </IonItem>
                    );
                  })}
                </IonList>
              </IonCardContent>
            </IonCard>
          </>
        )}

        {activeView === 'trends' && (
          <>
            <IonCard>
              <IonCardContent>
                <IonSegment value={trendGranularity}
                  onIonChange={e => setTrendGranularity(e.detail.value as TrendGranularity)}>
                  <IonSegmentButton value="monthly">Monthly</IonSegmentButton>
                  <IonSegmentButton value="weekly">Weekly</IonSegmentButton>
                </IonSegment>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardContent>
                <Line data={trendChartData} options={{
                  responsive: true,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true } },
                }} />
              </IonCardContent>
            </IonCard>

            {trendComparison && (
              <IonCard>
                <IonCardContent>
                  <p>
                    Current: {formatMoney(trendComparison.current, currency)}
                    {' | '}
                    Previous: {formatMoney(trendComparison.previous, currency)}
                  </p>
                  <p style={{
                    color: trendComparison.direction === 'up' ? '#D64550'
                      : trendComparison.direction === 'down' ? '#2E8B57' : '#666',
                    fontWeight: 600,
                  }}>
                    {trendComparison.direction === 'up' ? '↑' : trendComparison.direction === 'down' ? '↓' : '→'}
                    {' '}
                    {Math.abs(Math.round(trendComparison.pct))}%
                    {trendComparison.direction === 'stable' ? ' (stable)' : ''}
                  </p>
                </IonCardContent>
              </IonCard>
            )}
          </>
        )}

        {activeView === 'account' && (
          <>
            <IonCard>
              <IonCardContent>
                <IonItem>
                  <IonSelect label="Account" value={selectedAccountId}
                    onIonChange={e => setSelectedAccountId(e.detail.value)}>
                    {accounts.filter(a => a.status === 'active').map(a => (
                      <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonSelect label="Period" value={acctDatePreset}
                    onIonChange={e => setAcctDatePreset(e.detail.value)}>
                    <IonSelectOption value="this-month">This month</IonSelectOption>
                    <IonSelectOption value="last-month">Last month</IonSelectOption>
                    <IonSelectOption value="last-3">Last 3 months</IonSelectOption>
                    <IonSelectOption value="custom">Custom</IonSelectOption>
                  </IonSelect>
                </IonItem>
                {acctDatePreset === 'custom' && (
                  <>
                    <IonItem>
                      <IonInput label="From" labelPlacement="stacked" type="date" value={acctCustomStart}
                        onIonInput={e => setAcctCustomStart(String(e.detail.value ?? today()))} />
                    </IonItem>
                    <IonItem>
                      <IonInput label="To" labelPlacement="stacked" type="date" value={acctCustomEnd}
                        onIonInput={e => setAcctCustomEnd(String(e.detail.value ?? today()))} />
                    </IonItem>
                  </>
                )}
                <IonItem lines="none">
                  {(['expense', 'income', 'transfer'] as TransactionType[]).map(t => (
                    <IonCheckbox key={t} checked={acctTypes.includes(t)} style={{ marginRight: 12 }}
                      onIonChange={e => setAcctTypes(prev =>
                        e.detail.checked ? [...prev, t] : prev.filter(x => x !== t)
                      )}>
                      {t}
                    </IonCheckbox>
                  ))}
                </IonItem>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardContent>
                <IonList inset={false}>
                  <IonItem>
                    <IonLabel>Inflows</IonLabel>
                    <IonBadge color="success">{formatMoney(acctMetrics.inflows, currency)}</IonBadge>
                  </IonItem>
                  <IonItem>
                    <IonLabel>Outflows</IonLabel>
                    <IonBadge color="danger">{formatMoney(acctMetrics.outflows, currency)}</IonBadge>
                  </IonItem>
                  <IonItem>
                    <IonLabel>Net</IonLabel>
                    <IonBadge color={acctMetrics.net >= 0 ? 'success' : 'danger'}>
                      {formatMoney(acctMetrics.net, currency)}
                    </IonBadge>
                  </IonItem>
                </IonList>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader><IonCardTitle>Transactions</IonCardTitle></IonCardHeader>
              <IonCardContent style={{ padding: 0 }}>
                <IonList inset={false}>
                  {accountTxs.length === 0 && (
                    <IonItem><IonLabel><IonNote>No transactions.</IonNote></IonLabel></IonItem>
                  )}
                  {accountTxs.map(tx => {
                    const cat = tx.lineItems[0] ? categoryMap.get(tx.lineItems[0].categoryId) : undefined;
                    return (
                      <IonItem key={tx.id}>
                        <IonLabel>
                          <h3>{tx.merchant || tx.note || tx.type}</h3>
                          <p>{formatDateDisplay(tx.date)}</p>
                        </IonLabel>
                        <div style={{ textAlign: 'right' }}>
                          {cat && <IonChip style={{ backgroundColor: cat.color, color: '#fff' }}><IonLabel>{cat.name}</IonLabel></IonChip>}
                          <IonBadge color={tx.type === 'expense' ? 'danger' : tx.type === 'income' ? 'success' : 'medium'}>
                            {formatMoney(tx.amount, currency)}
                          </IonBadge>
                        </div>
                      </IonItem>
                    );
                  })}
                </IonList>
              </IonCardContent>
            </IonCard>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Analytics;
