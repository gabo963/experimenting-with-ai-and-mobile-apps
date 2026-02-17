import { useEffect, useMemo, useState } from 'react';
import {
  IonAlert,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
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
import { closeCircle } from 'ionicons/icons';
import { v4 as uuidv4 } from 'uuid';

import { useAppContext } from '../context/AppContext';
import { db } from '../services/database';
import { parseShorthand } from '../services/shorthandParser';
import { formatMoney, parseMoney, MAX_AMOUNT_CENTS } from '../utils/currency';
import { today, currentMonth } from '../utils/dates';
import type { TransactionType, TransactionLineItem } from '../models/types';

type TabType = 'expense' | 'income' | 'transfer';

interface SplitRow {
  id: string;
  amountInput: string;
  categoryId: string;
}

const AddTransaction: React.FC = () => {
  const { settings, accounts, categories, refreshData } = useAppContext();
  const currency = settings?.currency ?? 'USD';

  const activeAccounts = useMemo(() => accounts.filter(a => a.status === 'active'), [accounts]);
  const expenseCategories = useMemo(() => categories.filter(c => c.type === 'expense').sort((a, b) => a.sortOrder - b.sortOrder), [categories]);
  const incomeCategories = useMemo(() => categories.filter(c => c.type === 'income').sort((a, b) => a.sortOrder - b.sortOrder), [categories]);

  const [activeTab, setActiveTab] = useState<TabType>('expense');

  const [amountInput, setAmountInput] = useState('');
  const [dateStr, setDateStr] = useState(today());
  const [note, setNote] = useState('');

  const [expAccountId, setExpAccountId] = useState('');
  const [expCategoryId, setExpCategoryId] = useState('');
  const [merchant, setMerchant] = useState('');
  const [shorthandInput, setShorthandInput] = useState('');
  const [merchantHistory, setMerchantHistory] = useState<string[]>([]);
  const [merchantSuggestions, setMerchantSuggestions] = useState<string[]>([]);

  const [isSplit, setIsSplit] = useState(false);
  const [splitRows, setSplitRows] = useState<SplitRow[]>([]);

  const [incAccountId, setIncAccountId] = useState('');
  const [incCategoryId, setIncCategoryId] = useState('');
  const [source, setSource] = useState('');

  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');

  const [validationMsg, setValidationMsg] = useState('');
  const [budgetWarning, setBudgetWarning] = useState('');
  const [overdraftWarning, setOverdraftWarning] = useState('');
  const [pendingSave, setPendingSave] = useState(false);
  useEffect(() => {
    if (activeAccounts.length > 0 && !expAccountId) {
      setExpAccountId(activeAccounts[0].id);
      setIncAccountId(activeAccounts[0].id);
      setFromAccountId(activeAccounts[0].id);
      if (activeAccounts.length > 1) setToAccountId(activeAccounts[1].id);
    }
    if (expenseCategories.length > 0 && !expCategoryId) setExpCategoryId(expenseCategories[0].id);
    if (incomeCategories.length > 0 && !incCategoryId) setIncCategoryId(incomeCategories[0].id);
  }, [activeAccounts, expenseCategories, incomeCategories, expAccountId, expCategoryId, incCategoryId]);

  useEffect(() => {
    db.getMerchantHistory().then(setMerchantHistory).catch(() => {/* no-op */});
  }, []);

  const handleMerchantInput = (val: string): void => {
    setMerchant(val);
    if (val.trim().length >= 2) {
      const lower = val.toLowerCase();
      setMerchantSuggestions(merchantHistory.filter(m => m.toLowerCase().includes(lower)).slice(0, 5));
    } else {
      setMerchantSuggestions([]);
    }
  };

  const handleShorthand = (): void => {
    if (!shorthandInput.trim()) return;
    const parsed = parseShorthand(shorthandInput.trim(), expenseCategories, activeAccounts, merchantHistory);
    if (parsed.amount !== null) setAmountInput((parsed.amount / 100).toFixed(2));
    if (parsed.categoryId) setExpCategoryId(parsed.categoryId);
    if (parsed.merchant) setMerchant(parsed.merchant);
    if (parsed.accountId) setExpAccountId(parsed.accountId);
    if (parsed.note) setNote(parsed.note);
    setShorthandInput('');
  };

  const splitTotal = useMemo(() => {
    let sum = 0;
    for (const row of splitRows) {
      const cents = parseMoney(row.amountInput, currency);
      if (Number.isFinite(cents) && cents > 0) sum += cents;
    }
    return sum;
  }, [splitRows, currency]);

  const amountCents = parseMoney(amountInput, currency);
  const isBalanced = isSplit && Number.isFinite(amountCents) && amountCents > 0 && splitTotal === amountCents;

  const enableSplit = (): void => {
    setIsSplit(true);
    if (splitRows.length === 0) {
      setSplitRows([
        { id: uuidv4(), amountInput: '', categoryId: expenseCategories[0]?.id ?? '' },
        { id: uuidv4(), amountInput: '', categoryId: expenseCategories[1]?.id ?? expenseCategories[0]?.id ?? '' },
      ]);
    }
  };

  const addSplitRow = (): void => {
    setSplitRows(prev => [...prev, { id: uuidv4(), amountInput: '', categoryId: expenseCategories[0]?.id ?? '' }]);
  };

  const removeSplitRow = (id: string): void => {
    setSplitRows(prev => prev.filter(r => r.id !== id));
    if (splitRows.length <= 2) setIsSplit(false);
  };

  const updateSplitRow = (id: string, field: 'amountInput' | 'categoryId', value: string): void => {
    setSplitRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const resetForm = (): void => {
    setAmountInput('');
    setDateStr(today());
    setNote('');
    setMerchant('');
    setSource('');
    setShorthandInput('');
    setIsSplit(false);
    setSplitRows([]);
    setMerchantSuggestions([]);
  };

  const buildLineItems = (): TransactionLineItem[] => {
    if (isSplit) {
      return splitRows.map(r => ({
        id: uuidv4(),
        amount: parseMoney(r.amountInput, currency),
        categoryId: r.categoryId,
      }));
    }
    return [{ id: uuidv4(), amount: amountCents, categoryId: expCategoryId }];
  };

  const checkBudgetWarnings = async (lineItems: TransactionLineItem[]): Promise<string | null> => {
    const month = currentMonth();
    const warnings: string[] = [];
    for (const li of lineItems) {
      const rule = await db.getBudgetForCategoryMonth(li.categoryId, month);
      if (!rule) continue;
      const spent = await db.getSpentInCategoryForMonth(li.categoryId, month);
      if (spent + li.amount > rule.monthlyLimit) {
        const catName = categories.find(c => c.id === li.categoryId)?.name ?? 'Unknown';
        const overBy = spent + li.amount - rule.monthlyLimit;
        warnings.push(`${catName} over budget by ${formatMoney(overBy, currency)}`);
      }
    }
    return warnings.length > 0 ? `This expense will put: ${warnings.join('; ')}. Continue?` : null;
  };

  const checkOverdraft = (): string | null => {
    const amt = Number.isFinite(amountCents) ? amountCents : 0;
    if (activeTab === 'expense') {
      const acct = activeAccounts.find(a => a.id === expAccountId);
      if (!acct) return null;
      if (acct.type === 'credit-card') {
        if (acct.creditLimit !== null && acct.balance + amt > acct.creditLimit) {
          const over = acct.balance + amt - acct.creditLimit;
          return `This will exceed your credit limit by ${formatMoney(over, currency)}. Continue?`;
        }
      } else if (acct.balance - amt < 0) {
        const neg = amt - acct.balance;
        return `This will overdraw your account. Balance will be -${formatMoney(neg, currency)}. Continue?`;
      }
    } else if (activeTab === 'transfer') {
      const acct = activeAccounts.find(a => a.id === fromAccountId);
      if (acct && acct.balance - amt < 0) {
        const neg = amt - acct.balance;
        return `This will overdraw your account. Balance will be -${formatMoney(neg, currency)}. Continue?`;
      }
    }
    return null;
  };

  const validate = (): string | null => {
    if (!Number.isFinite(amountCents) || amountCents <= 0) return 'Amount must be greater than zero.';
    if (amountCents > MAX_AMOUNT_CENTS) return 'Amount exceeds maximum allowed.';

    if (activeTab === 'expense') {
      if (!expAccountId) return 'Please select an account.';
      if (!isSplit && !expCategoryId) return 'Please select a category.';
      if (isSplit) {
        for (const row of splitRows) {
          const rc = parseMoney(row.amountInput, currency);
          if (!Number.isFinite(rc) || rc <= 0) return 'All split amounts must be greater than zero.';
          if (!row.categoryId) return 'All split rows need a category.';
        }
        if (!isBalanced) return 'Split amounts must equal the transaction total.';
      }
    } else if (activeTab === 'income') {
      if (!incAccountId) return 'Please select a destination account.';
      if (!incCategoryId) return 'Please select a category.';
    } else {
      if (!fromAccountId) return 'Please select a source account.';
      if (!toAccountId) return 'Please select a destination account.';
      if (fromAccountId === toAccountId) return 'Source and destination must be different accounts.';
    }
    return null;
  };

  const attemptSave = async (): Promise<void> => {
    const err = validate();
    if (err) { setValidationMsg(err); return; }

    if (activeTab === 'expense') {
      const lineItems = buildLineItems();
      const bw = await checkBudgetWarnings(lineItems);
      if (bw && !pendingSave) { setBudgetWarning(bw); return; }
    }

    const ow = checkOverdraft();
    if (ow && !pendingSave) { setOverdraftWarning(ow); return; }

    await doSave();
  };

  const doSave = async (): Promise<void> => {
    setPendingSave(false);
    if (activeTab === 'expense') {
      await db.createTransaction({
        amount: amountCents,
        date: dateStr,
        type: 'expense' as TransactionType,
        note: note.trim(),
        merchant: merchant.trim(),
        accountId: expAccountId,
        toAccountId: null,
        lineItems: buildLineItems(),
        recurringRuleId: null,
      });
    } else if (activeTab === 'income') {
      await db.createTransaction({
        amount: amountCents,
        date: dateStr,
        type: 'income' as TransactionType,
        note: note.trim(),
        merchant: source.trim(),
        accountId: '',
        toAccountId: incAccountId,
        lineItems: [{ id: uuidv4(), amount: amountCents, categoryId: incCategoryId }],
        recurringRuleId: null,
      });
    } else {
      await db.createTransaction({
        amount: amountCents,
        date: dateStr,
        type: 'transfer' as TransactionType,
        note: note.trim(),
        merchant: '',
        accountId: fromAccountId,
        toAccountId: toAccountId,
        lineItems: [],
        recurringRuleId: null,
      });
    }
    await refreshData();
    resetForm();
    db.getMerchantHistory().then(setMerchantHistory).catch(() => {/* no-op */});
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Add Transaction</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={activeTab} onIonChange={e => { setActiveTab(e.detail.value as TabType); resetForm(); }}>
            <IonSegmentButton value="expense">Expense</IonSegmentButton>
            <IonSegmentButton value="income">Income</IonSegmentButton>
            <IonSegmentButton value="transfer">Transfer</IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {/* ── Expense Tab ── */}
        {activeTab === 'expense' && (
          <IonList inset>
            <IonItem>
              <IonInput
                label="Quick Entry"
                labelPlacement="stacked"
                placeholder="e.g. $45 groceries at Walmart"
                value={shorthandInput}
                onIonInput={e => setShorthandInput(String(e.detail.value ?? ''))}
                onKeyDown={e => { if (e.key === 'Enter') handleShorthand(); }}
              />
              <IonButton slot="end" fill="clear" onClick={handleShorthand} disabled={!shorthandInput.trim()}>
                Parse
              </IonButton>
            </IonItem>

            <IonItem>
              <IonInput
                label="Amount"
                labelPlacement="stacked"
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={amountInput}
                onIonInput={e => setAmountInput(String(e.detail.value ?? ''))}
              />
            </IonItem>

            <IonItem>
              <IonSelect label="Account" labelPlacement="stacked" value={expAccountId}
                onIonChange={e => setExpAccountId(e.detail.value)}>
                {activeAccounts.map(a => (
                  <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            {!isSplit && (
              <IonItem>
                <IonSelect label="Category" labelPlacement="stacked" value={expCategoryId}
                  onIonChange={e => setExpCategoryId(e.detail.value)}>
                  {expenseCategories.map(c => (
                    <IonSelectOption key={c.id} value={c.id}>{c.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
            )}

            <IonItem>
              <IonInput label="Date" labelPlacement="stacked" type="date" value={dateStr}
                onIonInput={e => setDateStr(String(e.detail.value ?? today()))} />
            </IonItem>

            <IonItem>
              <IonInput label="Merchant" labelPlacement="stacked" placeholder="Optional"
                value={merchant} onIonInput={e => handleMerchantInput(String(e.detail.value ?? ''))} />
            </IonItem>

            {merchantSuggestions.length > 0 && (
              <IonItem lines="none">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '4px 0' }}>
                  {merchantSuggestions.map(m => (
                    <IonButton key={m} size="small" fill="outline"
                      onClick={() => { setMerchant(m); setMerchantSuggestions([]); }}>
                      {m}
                    </IonButton>
                  ))}
                </div>
              </IonItem>
            )}

            <IonItem>
              <IonInput label="Note" labelPlacement="stacked" placeholder="Optional"
                value={note} onIonInput={e => setNote(String(e.detail.value ?? ''))} />
            </IonItem>

            {!isSplit && Number.isFinite(amountCents) && amountCents > 0 && (
              <IonItem lines="none">
                <IonButton expand="block" fill="outline" onClick={enableSplit}>Split Categories</IonButton>
              </IonItem>
            )}

            {/* Split Entry */}
            {isSplit && (
              <>
                <IonItem lines="none">
                  <IonLabel>
                    <h2>Split Transaction</h2>
                    <IonNote>Total: {formatMoney(amountCents, currency)}</IonNote>
                  </IonLabel>
                  <IonButton slot="end" fill="clear" onClick={() => { setIsSplit(false); setSplitRows([]); }}>Cancel Split</IonButton>
                </IonItem>

                {splitRows.map(row => (
                  <IonItem key={row.id}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%', padding: '4px 0' }}>
                      <IonInput type="number" inputMode="decimal" placeholder="0.00"
                        value={row.amountInput} style={{ flex: 1 }}
                        onIonInput={e => updateSplitRow(row.id, 'amountInput', String(e.detail.value ?? ''))} />
                      <IonSelect value={row.categoryId} style={{ flex: 2 }}
                        onIonChange={e => updateSplitRow(row.id, 'categoryId', e.detail.value)}>
                        {expenseCategories.map(c => (
                          <IonSelectOption key={c.id} value={c.id}>{c.name}</IonSelectOption>
                        ))}
                      </IonSelect>
                      <IonButton fill="clear" color="danger" onClick={() => removeSplitRow(row.id)}>
                        <IonIcon slot="icon-only" icon={closeCircle} />
                      </IonButton>
                    </div>
                  </IonItem>
                ))}

                <IonItem lines="none">
                  <IonButton fill="outline" size="small" onClick={addSplitRow}>Add Line Item</IonButton>
                </IonItem>

                <div className={`split-total ${isBalanced ? 'balanced' : 'unbalanced'}`}>
                  {formatMoney(splitTotal, currency)} / {formatMoney(amountCents, currency)}
                  {isBalanced ? ' ✓' : ` (${formatMoney(amountCents - splitTotal, currency)} remaining)`}
                </div>
              </>
            )}

            <IonItem lines="none">
              <IonButton expand="block" onClick={() => void attemptSave()}>Save Expense</IonButton>
            </IonItem>
          </IonList>
        )}

        {/* ── Income Tab ── */}
        {activeTab === 'income' && (
          <IonList inset>
            <IonItem>
              <IonInput label="Amount" labelPlacement="stacked" type="number" inputMode="decimal"
                placeholder="0.00" value={amountInput}
                onIonInput={e => setAmountInput(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem>
              <IonSelect label="Destination Account" labelPlacement="stacked" value={incAccountId}
                onIonChange={e => setIncAccountId(e.detail.value)}>
                {activeAccounts.map(a => (
                  <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonSelect label="Category" labelPlacement="stacked" value={incCategoryId}
                onIonChange={e => setIncCategoryId(e.detail.value)}>
                {incomeCategories.map(c => (
                  <IonSelectOption key={c.id} value={c.id}>{c.name}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonInput label="Date" labelPlacement="stacked" type="date" value={dateStr}
                onIonInput={e => setDateStr(String(e.detail.value ?? today()))} />
            </IonItem>
            <IonItem>
              <IonInput label="Source" labelPlacement="stacked" placeholder="e.g. Employer Inc."
                value={source} onIonInput={e => setSource(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem>
              <IonInput label="Note" labelPlacement="stacked" placeholder="Optional"
                value={note} onIonInput={e => setNote(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem lines="none">
              <IonButton expand="block" onClick={() => void attemptSave()}>Save Income</IonButton>
            </IonItem>
          </IonList>
        )}

        {/* ── Transfer Tab ── */}
        {activeTab === 'transfer' && (
          <IonList inset>
            <IonItem>
              <IonInput label="Amount" labelPlacement="stacked" type="number" inputMode="decimal"
                placeholder="0.00" value={amountInput}
                onIonInput={e => setAmountInput(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem>
              <IonSelect label="From Account" labelPlacement="stacked" value={fromAccountId}
                onIonChange={e => setFromAccountId(e.detail.value)}>
                {activeAccounts.map(a => (
                  <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonSelect label="To Account" labelPlacement="stacked" value={toAccountId}
                onIonChange={e => setToAccountId(e.detail.value)}>
                {activeAccounts.filter(a => a.id !== fromAccountId).map(a => (
                  <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <IonItem>
              <IonInput label="Date" labelPlacement="stacked" type="date" value={dateStr}
                onIonInput={e => setDateStr(String(e.detail.value ?? today()))} />
            </IonItem>
            <IonItem>
              <IonInput label="Note" labelPlacement="stacked" placeholder="Optional"
                value={note} onIonInput={e => setNote(String(e.detail.value ?? ''))} />
            </IonItem>
            <IonItem lines="none">
              <IonButton expand="block" onClick={() => void attemptSave()}>Save Transfer</IonButton>
            </IonItem>
          </IonList>
        )}

        {/* Validation Alert */}
        <IonAlert isOpen={Boolean(validationMsg)} onDidDismiss={() => setValidationMsg('')}
          header="Validation" message={validationMsg} buttons={['OK']} />

        {/* Budget Warning */}
        <IonAlert isOpen={Boolean(budgetWarning)} onDidDismiss={() => setBudgetWarning('')}
          header="Over Budget" message={budgetWarning}
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Save Anyway', handler: () => { setPendingSave(true); void attemptSave(); } },
          ]} />

        {/* Overdraft Warning */}
        <IonAlert isOpen={Boolean(overdraftWarning)} onDidDismiss={() => setOverdraftWarning('')}
          header="Account Warning" message={overdraftWarning}
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Save Anyway', handler: () => { void doSave(); } },
          ]} />
      </IonContent>
    </IonPage>
  );
};

export default AddTransaction;
