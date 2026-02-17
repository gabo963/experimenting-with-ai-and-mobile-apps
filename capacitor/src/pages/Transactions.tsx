import {
  IonAlert,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCheckbox,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type { Account, AppSettings, Category, Transaction, TransactionType } from '../models/types';
import { db } from '../services/database';
import { formatMoney, parseMoney } from '../utils/currency';
import {
  currentMonth,
  format,
  formatDateDisplay,
  getMonthFromDate,
  isDateInRange,
  subMonths,
  today,
} from '../utils/dates';

type DateRangePreset = 'this-month' | 'last-month' | 'last-3-months' | 'custom';

interface EditState {
  id: string;
  date: string;
  type: TransactionType;
  amountInput: string;
  merchant: string;
  note: string;
  accountId: string;
  toAccountId: string;
  categoryId: string;
}

const truncate = (value: string, max = 44): string => {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, max - 3)}...`;
};

const Transactions: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [searchText, setSearchText] = useState('');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('this-month');
  const [customStartDate, setCustomStartDate] = useState(today());
  const [customEndDate, setCustomEndDate] = useState(today());
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<TransactionType[]>(['expense', 'income', 'transfer']);

  const [showFilters, setShowFilters] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);

  const currency = settings?.currency ?? 'USD';

  const refreshData = async (): Promise<void> => {
    const [nextSettings, nextTransactions, nextAccounts, nextCategories] = await Promise.all([
      db.getSettings(),
      db.getTransactions(),
      db.getAccounts(),
      db.getCategories(),
    ]);
    setSettings(nextSettings);
    setTransactions(nextTransactions);
    setAccounts(nextAccounts);
    setCategories(nextCategories);
  };

  useEffect(() => {
    void refreshData();
  }, []);

  const accountById = useMemo(() => {
    return new Map(accounts.map((account) => [account.id, account]));
  }, [accounts]);

  const categoryById = useMemo(() => {
    return new Map(categories.map((category) => [category.id, category]));
  }, [categories]);

  const selectedTransaction = useMemo(() => {
    return transactions.find((tx) => tx.id === selectedTxId) ?? null;
  }, [selectedTxId, transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return [...transactions]
      .filter((tx) => selectedTypes.includes(tx.type))
      .filter((tx) => {
        if (selectedCategoryIds.length === 0) {
          return true;
        }
        const categoryId = tx.lineItems[0]?.categoryId;
        return categoryId ? selectedCategoryIds.includes(categoryId) : false;
      })
      .filter((tx) => {
        if (selectedAccountIds.length === 0) {
          return true;
        }
        const fromSelected = selectedAccountIds.includes(tx.accountId);
        const toSelected = tx.toAccountId ? selectedAccountIds.includes(tx.toAccountId) : false;
        return fromSelected || toSelected;
      })
      .filter((tx) => {
        if (datePreset === 'this-month') {
          return getMonthFromDate(tx.date) === currentMonth();
        }
        if (datePreset === 'last-month') {
          const lastMonth = format(subMonths(new Date(), 1), 'yyyy-MM');
          return getMonthFromDate(tx.date) === lastMonth;
        }
        if (datePreset === 'last-3-months') {
          const start = format(subMonths(new Date(), 2), 'yyyy-MM-01');
          return isDateInRange(tx.date, start, today());
        }
        return isDateInRange(tx.date, customStartDate, customEndDate);
      })
      .filter((tx) => {
        if (!query) {
          return true;
        }
        return tx.merchant.toLowerCase().includes(query) || tx.note.toLowerCase().includes(query);
      })
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));
  }, [
    customEndDate,
    customStartDate,
    datePreset,
    searchText,
    selectedAccountIds,
    selectedCategoryIds,
    selectedTypes,
    transactions,
  ]);

  const openDetails = (tx: Transaction): void => {
    setSelectedTxId(tx.id);
    setShowDetails(true);
  };

  const openEdit = (): void => {
    if (!selectedTransaction) {
      return;
    }

    setEditState({
      id: selectedTransaction.id,
      date: selectedTransaction.date,
      type: selectedTransaction.type,
      amountInput: (selectedTransaction.amount / 100).toFixed(2),
      merchant: selectedTransaction.merchant,
      note: selectedTransaction.note,
      accountId: selectedTransaction.accountId,
      toAccountId: selectedTransaction.toAccountId ?? '',
      categoryId: selectedTransaction.lineItems[0]?.categoryId ?? '',
    });
    setShowEdit(true);
  };

  const saveEdit = async (): Promise<void> => {
    if (!editState) {
      return;
    }

    const amount = parseMoney(editState.amountInput, currency);
    if (!Number.isFinite(amount) || amount <= 0) {
      setValidationMessage('Please enter a valid positive amount.');
      return;
    }

    if (!editState.accountId) {
      setValidationMessage('Please choose an account.');
      return;
    }

    if (editState.type === 'transfer' && !editState.toAccountId) {
      setValidationMessage('Please choose the transfer destination account.');
      return;
    }

    if (editState.type !== 'transfer' && !editState.categoryId) {
      setValidationMessage('Please choose a category.');
      return;
    }

    const payload: Partial<Omit<Transaction, 'id'>> = {
      amount,
      date: editState.date,
      type: editState.type,
      merchant: editState.merchant.trim(),
      note: editState.note.trim(),
      accountId: editState.accountId,
      toAccountId: editState.type === 'transfer' ? editState.toAccountId : null,
      lineItems:
        editState.type === 'transfer'
          ? []
          : [{ id: uuidv4(), amount, categoryId: editState.categoryId }],
    };

    await db.updateTransaction(editState.id, payload);
    await refreshData();
    setShowEdit(false);
    setShowDetails(false);
    setSelectedTxId(null);
    setEditState(null);
  };

  const deleteSelected = async (): Promise<void> => {
    if (!selectedTxId) {
      return;
    }
    await db.deleteTransaction(selectedTxId);
    await refreshData();
    setDeleteAlertOpen(false);
    setShowDetails(false);
    setSelectedTxId(null);
  };

  const toggleSelection = (current: string[], id: string, checked: boolean): string[] => {
    if (checked) {
      return current.includes(id) ? current : [...current, id];
    }
    return current.filter((value) => value !== id);
  };

  const toggleType = (type: TransactionType, checked: boolean): void => {
    setSelectedTypes((current) => {
      if (checked) {
        return current.includes(type) ? current : [...current, type];
      }
      return current.filter((value) => value !== type);
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Transactions</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setShowFilters(true)}>Filters</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonSearchbar
          value={searchText}
          onIonInput={(event) => setSearchText(event.detail.value ?? '')}
          placeholder="Search merchant or note"
        />

        <IonList inset>
          {filteredTransactions.map((tx) => {
            const account = accountById.get(tx.accountId);
            const toAccount = tx.toAccountId ? accountById.get(tx.toAccountId) : undefined;
            const category = tx.lineItems[0] ? categoryById.get(tx.lineItems[0].categoryId) : undefined;
            const label = tx.type === 'transfer'
              ? `Transfer: ${account?.name ?? 'Unknown'} -> ${toAccount?.name ?? 'Unknown'}`
              : truncate(tx.merchant || tx.note || 'Transaction');

            return (
              <IonItem key={tx.id} button detail onClick={() => openDetails(tx)}>
                <IonLabel>
                  <h3>{label}</h3>
                  <p>{formatDateDisplay(tx.date)}</p>
                  <p>{account?.name ?? 'Unknown account'}</p>
                </IonLabel>
                <div style={{ textAlign: 'right' }}>
                  {category ? (
                    <IonChip>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          backgroundColor: category.color,
                          display: 'inline-block',
                          marginRight: 6,
                        }}
                      />
                      <IonLabel>{category.name}</IonLabel>
                    </IonChip>
                  ) : null}
                  <IonBadge color={tx.type === 'expense' ? 'danger' : tx.type === 'income' ? 'success' : 'medium'}>
                    {formatMoney(tx.amount, currency)}
                  </IonBadge>
                </div>
              </IonItem>
            );
          })}

          {filteredTransactions.length === 0 ? (
            <IonItem>
              <IonLabel>No matching transactions.</IonLabel>
            </IonItem>
          ) : null}
        </IonList>

        <IonModal isOpen={showFilters} onDidDismiss={() => setShowFilters(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Filters</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowFilters(false)}>Done</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem>
                <IonLabel>Date range</IonLabel>
                <IonSelect value={datePreset} onIonChange={(event) => setDatePreset(event.detail.value)}>
                  <IonSelectOption value="this-month">This month</IonSelectOption>
                  <IonSelectOption value="last-month">Last month</IonSelectOption>
                  <IonSelectOption value="last-3-months">Last 3 months</IonSelectOption>
                  <IonSelectOption value="custom">Custom</IonSelectOption>
                </IonSelect>
              </IonItem>

              {datePreset === 'custom' ? (
                <>
                  <IonItem>
                    <IonLabel position="stacked">Start date</IonLabel>
                    <IonInput
                      type="date"
                      value={customStartDate}
                      onIonInput={(event) => setCustomStartDate(String(event.detail.value ?? today()))}
                    />
                  </IonItem>
                  <IonItem>
                    <IonLabel position="stacked">End date</IonLabel>
                    <IonInput
                      type="date"
                      value={customEndDate}
                      onIonInput={(event) => setCustomEndDate(String(event.detail.value ?? today()))}
                    />
                  </IonItem>
                </>
              ) : null}

              <IonCard>
                <IonCardContent>
                  <strong>Category</strong>
                  {categories.map((category) => (
                    <IonItem key={category.id} lines="none">
                      <IonCheckbox
                        slot="start"
                        checked={selectedCategoryIds.includes(category.id)}
                        onIonChange={(event) =>
                          setSelectedCategoryIds((current) =>
                            toggleSelection(current, category.id, Boolean(event.detail.checked))
                          )
                        }
                      />
                      <IonLabel>{category.name}</IonLabel>
                    </IonItem>
                  ))}
                </IonCardContent>
              </IonCard>

              <IonCard>
                <IonCardContent>
                  <strong>Account</strong>
                  {accounts.map((account) => (
                    <IonItem key={account.id} lines="none">
                      <IonCheckbox
                        slot="start"
                        checked={selectedAccountIds.includes(account.id)}
                        onIonChange={(event) =>
                          setSelectedAccountIds((current) =>
                            toggleSelection(current, account.id, Boolean(event.detail.checked))
                          )
                        }
                      />
                      <IonLabel>{account.name}</IonLabel>
                    </IonItem>
                  ))}
                </IonCardContent>
              </IonCard>

              <IonCard>
                <IonCardContent>
                  <strong>Transaction type</strong>
                  {(['expense', 'income', 'transfer'] as TransactionType[]).map((type) => (
                    <IonItem key={type} lines="none">
                      <IonCheckbox
                        slot="start"
                        checked={selectedTypes.includes(type)}
                        onIonChange={(event) => toggleType(type, Boolean(event.detail.checked))}
                      />
                      <IonLabel style={{ textTransform: 'capitalize' }}>{type}</IonLabel>
                    </IonItem>
                  ))}
                </IonCardContent>
              </IonCard>
            </IonList>
          </IonContent>
        </IonModal>

        <IonModal isOpen={showDetails} onDidDismiss={() => setShowDetails(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Transaction details</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowDetails(false)}>Close</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            {selectedTransaction ? (
              <IonList inset>
                <IonItem>
                  <IonLabel>Date</IonLabel>
                  <IonLabel slot="end">{formatDateDisplay(selectedTransaction.date)}</IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>Amount</IonLabel>
                  <IonLabel slot="end">{formatMoney(selectedTransaction.amount, currency)}</IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>Type</IonLabel>
                  <IonLabel slot="end" style={{ textTransform: 'capitalize' }}>
                    {selectedTransaction.type}
                  </IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>Merchant</IonLabel>
                  <IonLabel slot="end">{selectedTransaction.merchant || '-'}</IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>Note</IonLabel>
                  <IonLabel slot="end">{selectedTransaction.note || '-'}</IonLabel>
                </IonItem>
                <IonItem>
                  <IonLabel>Account</IonLabel>
                  <IonLabel slot="end">{accountById.get(selectedTransaction.accountId)?.name ?? '-'}</IonLabel>
                </IonItem>
                {selectedTransaction.type === 'transfer' ? (
                  <IonItem>
                    <IonLabel>Transfer destination</IonLabel>
                    <IonLabel slot="end">
                      {selectedTransaction.toAccountId
                        ? accountById.get(selectedTransaction.toAccountId)?.name ?? '-'
                        : '-'}
                    </IonLabel>
                  </IonItem>
                ) : null}
                <IonItem lines="none">
                  <IonButton expand="block" onClick={openEdit}>
                    Edit
                  </IonButton>
                </IonItem>
                <IonItem lines="none">
                  <IonButton expand="block" color="danger" onClick={() => setDeleteAlertOpen(true)}>
                    Delete
                  </IonButton>
                </IonItem>
              </IonList>
            ) : null}
          </IonContent>
        </IonModal>

        <IonModal isOpen={showEdit} onDidDismiss={() => setShowEdit(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Edit transaction</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowEdit(false)}>Cancel</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            {editState ? (
              <IonList inset>
                <IonItem>
                  <IonLabel position="stacked">Date</IonLabel>
                  <IonInput
                    type="date"
                    value={editState.date}
                    onIonInput={(event) =>
                      setEditState((current) =>
                        current ? { ...current, date: String(event.detail.value ?? current.date) } : current
                      )
                    }
                  />
                </IonItem>
                <IonItem>
                  <IonLabel>Type</IonLabel>
                  <IonSelect
                    value={editState.type}
                    onIonChange={(event) =>
                      setEditState((current) =>
                        current ? { ...current, type: event.detail.value as TransactionType } : current
                      )
                    }
                  >
                    <IonSelectOption value="expense">Expense</IonSelectOption>
                    <IonSelectOption value="income">Income</IonSelectOption>
                    <IonSelectOption value="transfer">Transfer</IonSelectOption>
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Amount</IonLabel>
                  <IonInput
                    value={editState.amountInput}
                    onIonInput={(event) =>
                      setEditState((current) =>
                        current
                          ? { ...current, amountInput: String(event.detail.value ?? current.amountInput) }
                          : current
                      )
                    }
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Merchant</IonLabel>
                  <IonInput
                    value={editState.merchant}
                    onIonInput={(event) =>
                      setEditState((current) =>
                        current ? { ...current, merchant: String(event.detail.value ?? current.merchant) } : current
                      )
                    }
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Note</IonLabel>
                  <IonInput
                    value={editState.note}
                    onIonInput={(event) =>
                      setEditState((current) =>
                        current ? { ...current, note: String(event.detail.value ?? current.note) } : current
                      )
                    }
                  />
                </IonItem>
                <IonItem>
                  <IonLabel>From account</IonLabel>
                  <IonSelect
                    value={editState.accountId}
                    onIonChange={(event) =>
                      setEditState((current) =>
                        current ? { ...current, accountId: String(event.detail.value) } : current
                      )
                    }
                  >
                    {accounts.map((account) => (
                      <IonSelectOption key={account.id} value={account.id}>
                        {account.name}
                      </IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                {editState.type === 'transfer' ? (
                  <IonItem>
                    <IonLabel>To account</IonLabel>
                    <IonSelect
                      value={editState.toAccountId}
                      onIonChange={(event) =>
                        setEditState((current) =>
                          current ? { ...current, toAccountId: String(event.detail.value) } : current
                        )
                      }
                    >
                      {accounts
                        .filter((account) => account.id !== editState.accountId)
                        .map((account) => (
                          <IonSelectOption key={account.id} value={account.id}>
                            {account.name}
                          </IonSelectOption>
                        ))}
                    </IonSelect>
                  </IonItem>
                ) : (
                  <IonItem>
                    <IonLabel>Category</IonLabel>
                    <IonSelect
                      value={editState.categoryId}
                      onIonChange={(event) =>
                        setEditState((current) =>
                          current ? { ...current, categoryId: String(event.detail.value) } : current
                        )
                      }
                    >
                      {categories
                        .filter((category) => category.type === editState.type)
                        .map((category) => (
                          <IonSelectOption key={category.id} value={category.id}>
                            {category.name}
                          </IonSelectOption>
                        ))}
                    </IonSelect>
                  </IonItem>
                )}
                <IonItem lines="none">
                  <IonButton expand="block" onClick={() => void saveEdit()}>
                    Save changes
                  </IonButton>
                </IonItem>
              </IonList>
            ) : null}
          </IonContent>
        </IonModal>

        <IonAlert
          isOpen={deleteAlertOpen}
          onDidDismiss={() => setDeleteAlertOpen(false)}
          header="Delete this transaction?"
          message="This will reverse its effect on your account balance."
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            {
              text: 'Delete',
              role: 'destructive',
              handler: () => {
                void deleteSelected();
              },
            },
          ]}
        />

        <IonAlert
          isOpen={Boolean(validationMessage)}
          onDidDismiss={() => setValidationMessage('')}
          header="Validation"
          message={validationMessage}
          buttons={['OK']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Transactions;
