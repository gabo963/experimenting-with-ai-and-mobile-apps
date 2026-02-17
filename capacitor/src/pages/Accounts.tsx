import { useMemo, useState } from 'react';
import {
  IonAlert,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { add, swapHorizontal } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import { useAppContext } from '../context/AppContext';
import { db } from '../services/database';
import { formatMoney, parseMoney, MAX_AMOUNT_CENTS } from '../utils/currency';
import { today } from '../utils/dates';
import type { AccountType } from '../models/types';

const Accounts: React.FC = () => {
  const history = useHistory();
  const { settings, accounts, refreshData } = useAppContext();
  const currency = settings?.currency ?? 'USD';

  const activeAccounts = useMemo(() => accounts.filter(a => a.status === 'active'), [accounts]);
  const closedAccounts = useMemo(() => accounts.filter(a => a.status === 'closed'), [accounts]);

  const netWorth = useMemo(() => {
    let assets = 0;
    let liabilities = 0;
    for (const a of activeAccounts) {
      if (a.type === 'credit-card') liabilities += a.balance;
      else assets += a.balance;
    }
    return assets - liabilities;
  }, [activeAccounts]);

  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createType, setCreateType] = useState<AccountType>('debit-checking');
  const [createBalance, setCreateBalance] = useState('0');
  const [createCreditLimit, setCreateCreditLimit] = useState('');

  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editCreditLimit, setEditCreditLimit] = useState('');
  const [editIsCredit, setEditIsCredit] = useState(false);

  const [showTransfer, setShowTransfer] = useState(false);
  const [tfFromId, setTfFromId] = useState('');
  const [tfToId, setTfToId] = useState('');
  const [tfAmount, setTfAmount] = useState('');
  const [tfDate, setTfDate] = useState(today());
  const [tfNote, setTfNote] = useState('');

  const [alertMsg, setAlertMsg] = useState('');
  const [closeTarget, setCloseTarget] = useState<{ id: string; name: string } | null>(null);
  const [overdraftWarning, setOverdraftWarning] = useState('');

  const resetCreate = (): void => {
    setCreateName(''); setCreateType('debit-checking'); setCreateBalance('0'); setCreateCreditLimit('');
  };

  const handleCreate = async (): Promise<void> => {
    if (!createName.trim()) { setAlertMsg('Account name is required.'); return; }
    const balanceCents = parseMoney(createBalance, currency);
    if (!Number.isFinite(balanceCents)) { setAlertMsg('Invalid balance amount.'); return; }
    const creditLimitCents = createType === 'credit-card' ? parseMoney(createCreditLimit || '0', currency) : null;
    if (creditLimitCents !== null && !Number.isFinite(creditLimitCents)) { setAlertMsg('Invalid credit limit.'); return; }
    await db.createAccount({ name: createName.trim(), type: createType, balance: balanceCents, creditLimit: creditLimitCents });
    await refreshData();
    setShowCreate(false);
    resetCreate();
  };

  const openEdit = (id: string): void => {
    const acct = accounts.find(a => a.id === id);
    if (!acct) return;
    setEditId(id);
    setEditName(acct.name);
    setEditIsCredit(acct.type === 'credit-card');
    setEditCreditLimit(acct.creditLimit !== null ? (acct.creditLimit / 100).toFixed(2) : '');
    setShowEdit(true);
  };

  const handleEdit = async (): Promise<void> => {
    if (!editName.trim()) { setAlertMsg('Account name is required.'); return; }
    const partial: { name: string; creditLimit?: number | null } = { name: editName.trim() };
    if (editIsCredit) {
      const cl = parseMoney(editCreditLimit || '0', currency);
      if (!Number.isFinite(cl)) { setAlertMsg('Invalid credit limit.'); return; }
      partial.creditLimit = cl;
    }
    await db.updateAccount(editId, partial);
    await refreshData();
    setShowEdit(false);
  };

  const handleClose = async (): Promise<void> => {
    if (!closeTarget) return;
    try {
      await db.closeAccount(closeTarget.id);
      await refreshData();
    } catch (e) {
      setAlertMsg(e instanceof Error ? e.message : 'Cannot close account.');
    }
    setCloseTarget(null);
  };

  const handleTransfer = async (): Promise<void> => {
    const amountCents = parseMoney(tfAmount, currency);
    if (!Number.isFinite(amountCents) || amountCents <= 0) { setAlertMsg('Amount must be greater than zero.'); return; }
    if (amountCents > MAX_AMOUNT_CENTS) { setAlertMsg('Amount exceeds maximum.'); return; }
    if (!tfFromId || !tfToId) { setAlertMsg('Select both accounts.'); return; }
    if (tfFromId === tfToId) { setAlertMsg('Source and destination must be different.'); return; }

    const fromAcct = activeAccounts.find(a => a.id === tfFromId);
    if (fromAcct && fromAcct.balance - amountCents < 0 && !overdraftWarning) {
      const neg = amountCents - fromAcct.balance;
      setOverdraftWarning(`This will overdraw the account. Balance will be -${formatMoney(neg, currency)}. Continue?`);
      return;
    }

    await db.createTransaction({
      amount: amountCents, date: tfDate, type: 'transfer', note: tfNote.trim(),
      merchant: '', accountId: tfFromId, toAccountId: tfToId, lineItems: [], recurringRuleId: null,
    });
    await refreshData();
    setShowTransfer(false);
    setTfAmount(''); setTfNote(''); setTfDate(today()); setOverdraftWarning('');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Accounts</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => history.push('/categories')}>Categories</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonCard>
          <IonCardHeader><IonCardTitle>Net Worth</IonCardTitle></IonCardHeader>
          <IonCardContent>
            <h1 style={{ margin: 0, fontSize: '2rem' }}>{formatMoney(netWorth, currency)}</h1>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader><IonCardTitle>Active Accounts</IonCardTitle></IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {activeAccounts.map(acct => {
                const isCredit = acct.type === 'credit-card';
                const available = isCredit ? Math.max(0, (acct.creditLimit ?? 0) - acct.balance) : 0;
                return (
                  <IonItemSliding key={acct.id}>
                    <IonItem button detail onClick={() => history.push(`/account/${acct.id}`)}>
                      <IonLabel>
                        <h2>{acct.name}</h2>
                        <p>{acct.type}</p>
                      </IonLabel>
                      {isCredit ? (
                        <div style={{ textAlign: 'right' }}>
                          <IonNote color="danger">Owed: {formatMoney(acct.balance, currency)}</IonNote>
                          <br />
                          <IonNote>Avail: {formatMoney(available, currency)}</IonNote>
                        </div>
                      ) : (
                        <IonBadge color="success">{formatMoney(acct.balance, currency)}</IonBadge>
                      )}
                    </IonItem>
                    <IonItemOptions side="end">
                      <IonItemOption color="primary" onClick={() => openEdit(acct.id)}>Edit</IonItemOption>
                      <IonItemOption color="danger" onClick={() => setCloseTarget({ id: acct.id, name: acct.name })}>Close</IonItemOption>
                    </IonItemOptions>
                  </IonItemSliding>
                );
              })}
              {activeAccounts.length === 0 && (
                <IonItem><IonLabel><IonNote>No active accounts.</IonNote></IonLabel></IonItem>
              )}
            </IonList>
          </IonCardContent>
        </IonCard>

        {closedAccounts.length > 0 && (
          <IonCard>
            <IonCardHeader><IonCardTitle>Closed Accounts</IonCardTitle></IonCardHeader>
            <IonCardContent style={{ padding: 0 }}>
              <IonList inset={false}>
                {closedAccounts.map(acct => (
                  <IonItem key={acct.id} button detail onClick={() => history.push(`/account/${acct.id}`)}>
                    <IonLabel color="medium">
                      <h2>{acct.name}</h2>
                      <p>{acct.type} (closed)</p>
                    </IonLabel>
                    <IonNote>{formatMoney(acct.balance, currency)}</IonNote>
                  </IonItem>
                ))}
              </IonList>
            </IonCardContent>
          </IonCard>
        )}

        <div style={{ padding: '0 16px' }}>
          <IonButton expand="block" onClick={() => setShowCreate(true)}>Add Account</IonButton>
          <IonButton expand="block" fill="outline" onClick={() => {
            if (activeAccounts.length >= 2) {
              setTfFromId(activeAccounts[0].id); setTfToId(activeAccounts[1].id);
            }
            setShowTransfer(true);
          }}>
            <IonIcon slot="start" icon={swapHorizontal} /> Transfer
          </IonButton>
        </div>

        {/* Create Modal */}
        <IonModal isOpen={showCreate} onDidDismiss={() => { setShowCreate(false); resetCreate(); }}>
          <IonHeader><IonToolbar>
            <IonTitle>New Account</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setShowCreate(false)}>Cancel</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem>
                <IonInput label="Name" labelPlacement="stacked" placeholder="e.g. Main Checking"
                  value={createName} onIonInput={e => setCreateName(String(e.detail.value ?? ''))} />
              </IonItem>
              <IonItem>
                <IonSelect label="Type" labelPlacement="stacked" value={createType}
                  onIonChange={e => setCreateType(e.detail.value)}>
                  <IonSelectOption value="cash">Cash</IonSelectOption>
                  <IonSelectOption value="debit-checking">Debit / Checking</IonSelectOption>
                  <IonSelectOption value="savings">Savings</IonSelectOption>
                  <IonSelectOption value="credit-card">Credit Card</IonSelectOption>
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonInput label="Opening Balance" labelPlacement="stacked" type="number" inputMode="decimal"
                  value={createBalance} onIonInput={e => setCreateBalance(String(e.detail.value ?? '0'))} />
              </IonItem>
              {createType === 'credit-card' && (
                <IonItem>
                  <IonInput label="Credit Limit" labelPlacement="stacked" type="number" inputMode="decimal"
                    value={createCreditLimit} onIonInput={e => setCreateCreditLimit(String(e.detail.value ?? ''))} />
                </IonItem>
              )}
              <IonItem lines="none">
                <IonButton expand="block" onClick={() => void handleCreate()}>Create Account</IonButton>
              </IonItem>
            </IonList>
          </IonContent>
        </IonModal>

        {/* Edit Modal */}
        <IonModal isOpen={showEdit} onDidDismiss={() => setShowEdit(false)}>
          <IonHeader><IonToolbar>
            <IonTitle>Edit Account</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setShowEdit(false)}>Cancel</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem>
                <IonInput label="Name" labelPlacement="stacked" value={editName}
                  onIonInput={e => setEditName(String(e.detail.value ?? ''))} />
              </IonItem>
              {editIsCredit && (
                <IonItem>
                  <IonInput label="Credit Limit" labelPlacement="stacked" type="number" inputMode="decimal"
                    value={editCreditLimit} onIonInput={e => setEditCreditLimit(String(e.detail.value ?? ''))} />
                </IonItem>
              )}
              <IonItem lines="none">
                <IonButton expand="block" onClick={() => void handleEdit()}>Save Changes</IonButton>
              </IonItem>
            </IonList>
          </IonContent>
        </IonModal>

        {/* Transfer Modal */}
        <IonModal isOpen={showTransfer} onDidDismiss={() => { setShowTransfer(false); setOverdraftWarning(''); }}>
          <IonHeader><IonToolbar>
            <IonTitle>Transfer</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setShowTransfer(false)}>Cancel</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem>
                <IonInput label="Amount" labelPlacement="stacked" type="number" inputMode="decimal"
                  placeholder="0.00" value={tfAmount} onIonInput={e => setTfAmount(String(e.detail.value ?? ''))} />
              </IonItem>
              <IonItem>
                <IonSelect label="From" labelPlacement="stacked" value={tfFromId}
                  onIonChange={e => setTfFromId(e.detail.value)}>
                  {activeAccounts.map(a => (
                    <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonSelect label="To" labelPlacement="stacked" value={tfToId}
                  onIonChange={e => setTfToId(e.detail.value)}>
                  {activeAccounts.filter(a => a.id !== tfFromId).map(a => (
                    <IonSelectOption key={a.id} value={a.id}>{a.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonInput label="Date" labelPlacement="stacked" type="date" value={tfDate}
                  onIonInput={e => setTfDate(String(e.detail.value ?? today()))} />
              </IonItem>
              <IonItem>
                <IonInput label="Note" labelPlacement="stacked" placeholder="Optional"
                  value={tfNote} onIonInput={e => setTfNote(String(e.detail.value ?? ''))} />
              </IonItem>
              <IonItem lines="none">
                <IonButton expand="block" onClick={() => void handleTransfer()}>Transfer</IonButton>
              </IonItem>
            </IonList>
          </IonContent>
        </IonModal>

        <IonAlert isOpen={Boolean(alertMsg)} onDidDismiss={() => setAlertMsg('')}
          header="Error" message={alertMsg} buttons={['OK']} />

        <IonAlert isOpen={Boolean(closeTarget)} onDidDismiss={() => setCloseTarget(null)}
          header="Close Account?"
          message={`Close "${closeTarget?.name ?? ''}"? This cannot be undone. Historical data is preserved but the account won't appear in new transactions.`}
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Close Account', role: 'destructive', handler: () => { void handleClose(); } },
          ]} />

        <IonAlert isOpen={Boolean(overdraftWarning)} onDidDismiss={() => setOverdraftWarning('')}
          header="Overdraft Warning" message={overdraftWarning}
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Continue', handler: () => { setOverdraftWarning('confirmed'); void handleTransfer(); } },
          ]} />
      </IonContent>
    </IonPage>
  );
};

export default Accounts;
