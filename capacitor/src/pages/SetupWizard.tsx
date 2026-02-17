import React, { useState } from 'react';
import {
  IonPage, IonContent, IonButton, IonItem, IonLabel, IonInput,
  IonSelect, IonSelectOption, IonList, IonText, IonProgressBar,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSearchbar,
} from '@ionic/react';
import { useAppContext } from '../context/AppContext';
import { db } from '../services/database';
import { getCurrencyList } from '../utils/currency';
import { today } from '../utils/dates';
import { CurrencyCode, AccountType, RecurrenceFrequency } from '../models/types';

const SetupWizard: React.FC = () => {
  const { refreshData } = useAppContext();
  const [step, setStep] = useState(1);

  // Step 1 state
  const [currency, setCurrency] = useState<CurrencyCode | ''>('');
  const [currencySearch, setCurrencySearch] = useState('');

  // Step 2 state
  const [acctName, setAcctName] = useState('');
  const [acctType, setAcctType] = useState<AccountType>('debit-checking');
  const [acctBalance, setAcctBalance] = useState('0');
  const [acctCreditLimit, setAcctCreditLimit] = useState('');
  const [acctError, setAcctError] = useState('');

  // Step 3 state
  const [showRecurring, setShowRecurring] = useState(false);
  const [recAmount, setRecAmount] = useState('');
  const [recCategory, setRecCategory] = useState('default-salary');
  const [recSource, setRecSource] = useState('');
  const [recFrequency, setRecFrequency] = useState<RecurrenceFrequency>('monthly');
  const [recDay, setRecDay] = useState('1');
  const [recStartDate, setRecStartDate] = useState(today());
  const [createdAccountId, setCreatedAccountId] = useState('');

  const currencies = getCurrencyList();
  const filtered = currencies.filter(c =>
    currencySearch === '' ||
    c.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
    c.name.toLowerCase().includes(currencySearch.toLowerCase())
  );

  async function handleCreateAccount() {
    if (!acctName.trim()) { setAcctError('Name is required'); return; }
    const balanceCents = Math.round(parseFloat(acctBalance || '0') * 100);
    if (isNaN(balanceCents)) { setAcctError('Invalid balance'); return; }
    const creditLimitCents = acctType === 'credit-card'
      ? Math.round(parseFloat(acctCreditLimit || '0') * 100) : null;

    const acct = await db.createAccount({
      name: acctName.trim(), type: acctType,
      balance: balanceCents, creditLimit: creditLimitCents,
    });
    setCreatedAccountId(acct.id);
    setStep(3);
  }

  async function handleSaveRecurring() {
    const amountCents = Math.round(parseFloat(recAmount) * 100);
    if (isNaN(amountCents) || amountCents <= 0) return;
    await db.createRecurringRule({
      amount: amountCents,
      accountId: createdAccountId,
      categoryId: recCategory,
      merchant: recSource,
      type: 'income',
      frequency: recFrequency,
      dayOfRecurrence: parseInt(recDay) || 1,
      startDate: recStartDate,
      endDate: null,
      status: 'active',
    });
    setShowRecurring(false);
    setRecAmount(''); setRecSource('');
  }

  async function handleFinish() {
    if (!currency) return;
    await db.saveSettings({ currency: currency as CurrencyCode, setupComplete: true });
    await refreshData();
  }

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <IonProgressBar value={step / 3} />
        <div style={{ maxWidth: 500, margin: '0 auto', paddingTop: 24 }}>
          {step === 1 && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Select Your Currency</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonText color="medium"><p>This cannot be changed later.</p></IonText>
                <IonSearchbar
                  value={currencySearch}
                  onIonInput={e => setCurrencySearch(e.detail.value ?? '')}
                  placeholder="Search currencies..."
                />
                <IonList style={{ maxHeight: 300, overflow: 'auto' }}>
                  {filtered.map(c => (
                    <IonItem
                      key={c.code}
                      button
                      color={currency === c.code ? 'primary' : undefined}
                      onClick={() => setCurrency(c.code)}
                    >
                      <IonLabel>{c.code} — {c.symbol}</IonLabel>
                      <IonLabel slot="end" color="medium">{c.name}</IonLabel>
                    </IonItem>
                  ))}
                </IonList>
                <IonButton expand="block" disabled={!currency} onClick={() => setStep(2)} style={{ marginTop: 16 }}>
                  Continue
                </IonButton>
              </IonCardContent>
            </IonCard>
          )}

          {step === 2 && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Create Your First Account</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonText color="medium"><p>Start tracking your money.</p></IonText>
                <IonList>
                  <IonItem>
                    <IonInput label="Account Name" labelPlacement="stacked" placeholder="e.g. Main Checking"
                      value={acctName} onIonInput={e => setAcctName(e.detail.value ?? '')} />
                  </IonItem>
                  <IonItem>
                    <IonSelect label="Type" labelPlacement="stacked" value={acctType}
                      onIonChange={e => setAcctType(e.detail.value)}>
                      <IonSelectOption value="cash">Cash</IonSelectOption>
                      <IonSelectOption value="debit-checking">Debit / Checking</IonSelectOption>
                      <IonSelectOption value="savings">Savings</IonSelectOption>
                      <IonSelectOption value="credit-card">Credit Card</IonSelectOption>
                    </IonSelect>
                  </IonItem>
                  <IonItem>
                    <IonInput label="Opening Balance" labelPlacement="stacked" type="number" inputMode="decimal"
                      value={acctBalance} onIonInput={e => setAcctBalance(e.detail.value ?? '0')} />
                  </IonItem>
                  {acctType === 'credit-card' && (
                    <IonItem>
                      <IonInput label="Credit Limit" labelPlacement="stacked" type="number" inputMode="decimal"
                        value={acctCreditLimit} onIonInput={e => setAcctCreditLimit(e.detail.value ?? '')} />
                    </IonItem>
                  )}
                </IonList>
                {acctError && <IonText color="danger"><p>{acctError}</p></IonText>}
                <IonButton expand="block" onClick={handleCreateAccount} style={{ marginTop: 16 }}>
                  Create Account &amp; Continue
                </IonButton>
              </IonCardContent>
            </IonCard>
          )}

          {step === 3 && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Recurring Income (Optional)</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonText color="medium"><p>Do you have regular income like a paycheck?</p></IonText>
                {!showRecurring ? (
                  <div>
                    <IonButton expand="block" onClick={() => setShowRecurring(true)}>Set Up Recurring Income</IonButton>
                    <IonButton expand="block" fill="outline" onClick={handleFinish} style={{ marginTop: 8 }}>
                      Skip for Now
                    </IonButton>
                  </div>
                ) : (
                  <IonList>
                    <IonItem>
                      <IonInput label="Amount" labelPlacement="stacked" type="number" inputMode="decimal"
                        value={recAmount} onIonInput={e => setRecAmount(e.detail.value ?? '')} />
                    </IonItem>
                    <IonItem>
                      <IonSelect label="Category" labelPlacement="stacked" value={recCategory}
                        onIonChange={e => setRecCategory(e.detail.value)}>
                        <IonSelectOption value="default-salary">Salary</IonSelectOption>
                        <IonSelectOption value="default-freelance">Freelance</IonSelectOption>
                        <IonSelectOption value="default-gift">Gift</IonSelectOption>
                        <IonSelectOption value="default-refund">Refund</IonSelectOption>
                        <IonSelectOption value="default-investment">Investment</IonSelectOption>
                        <IonSelectOption value="default-other-income">Other</IonSelectOption>
                      </IonSelect>
                    </IonItem>
                    <IonItem>
                      <IonInput label="Source" labelPlacement="stacked" placeholder="e.g. Employer Inc."
                        value={recSource} onIonInput={e => setRecSource(e.detail.value ?? '')} />
                    </IonItem>
                    <IonItem>
                      <IonSelect label="Frequency" labelPlacement="stacked" value={recFrequency}
                        onIonChange={e => setRecFrequency(e.detail.value)}>
                        <IonSelectOption value="weekly">Weekly</IonSelectOption>
                        <IonSelectOption value="bi-weekly">Bi-Weekly</IonSelectOption>
                        <IonSelectOption value="monthly">Monthly</IonSelectOption>
                      </IonSelect>
                    </IonItem>
                    <IonItem>
                      <IonInput label="Day of Recurrence" labelPlacement="stacked" type="number"
                        value={recDay} onIonInput={e => setRecDay(e.detail.value ?? '1')} />
                    </IonItem>
                    <IonItem>
                      <IonInput label="Start Date" labelPlacement="stacked" type="date"
                        value={recStartDate} onIonInput={e => setRecStartDate(e.detail.value ?? today())} />
                    </IonItem>
                    <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                      <IonButton expand="block" onClick={handleSaveRecurring} style={{ flex: 1 }}>Save</IonButton>
                      <IonButton expand="block" fill="outline" onClick={handleFinish} style={{ flex: 1 }}>Done</IonButton>
                    </div>
                  </IonList>
                )}
              </IonCardContent>
            </IonCard>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default SetupWizard;
