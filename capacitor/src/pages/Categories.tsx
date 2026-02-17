import React, { useMemo, useState } from 'react';
import {
  IonAlert,
  IonButton,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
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
  IonReorder,
  IonReorderGroup,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import type { ItemReorderEventDetail } from '@ionic/core';
import {
  cart, car, home, restaurant, cash, briefcase, film, fitness, flash, bag,
  school, card, gift, trendingUp, helpCircle, ellipsisHorizontal,
} from 'ionicons/icons';

import { useAppContext } from '../context/AppContext';
import { db } from '../services/database';
import type { Category, CategoryType } from '../models/types';

const COLOR_PALETTE = [
  '#8B5E3C', '#2E8B57', '#1F6AA5', '#C1662A', '#7B3FA1', '#D64550',
  '#2A9D8F', '#AA4E8A', '#4C6EDB', '#6C757D', '#495057', '#157347',
  '#0C63E7', '#B02A37', '#055160', '#664D03',
];

const ICON_OPTIONS: Array<{ name: string; icon: string }> = [
  { name: 'cart', icon: cart }, { name: 'car', icon: car }, { name: 'home', icon: home },
  { name: 'restaurant', icon: restaurant }, { name: 'cash', icon: cash }, { name: 'briefcase', icon: briefcase },
  { name: 'film', icon: film }, { name: 'fitness', icon: fitness }, { name: 'flash', icon: flash },
  { name: 'bag', icon: bag }, { name: 'school', icon: school }, { name: 'card', icon: card },
  { name: 'gift', icon: gift }, { name: 'trending-up', icon: trendingUp },
  { name: 'help-circle', icon: helpCircle }, { name: 'ellipsis-horizontal', icon: ellipsisHorizontal },
];

const iconLookup = new Map(ICON_OPTIONS.map(o => [o.name, o.icon]));

const Categories: React.FC = () => {
  const { categories, refreshData } = useAppContext();

  const expenseCats = useMemo(
    () => categories.filter(c => c.type === 'expense').sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );
  const incomeCats = useMemo(
    () => categories.filter(c => c.type === 'income').sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<CategoryType>('expense');
  const [newColor, setNewColor] = useState(COLOR_PALETTE[0]);
  const [newIcon, setNewIcon] = useState('cart');

  const [renameTarget, setRenameTarget] = useState<Category | null>(null);
  const [renameName, setRenameName] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteTxCount, setDeleteTxCount] = useState(0);
  const [deleteHasBudget, setDeleteHasBudget] = useState(false);
  const [reassignToId, setReassignToId] = useState('');
  const [showReassign, setShowReassign] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [alertMsg, setAlertMsg] = useState('');

  const resetCreate = (): void => {
    setNewName(''); setNewType('expense'); setNewColor(COLOR_PALETTE[0]); setNewIcon('cart');
  };

  const handleCreate = async (): Promise<void> => {
    const name = newName.trim();
    if (!name) { setAlertMsg('Category name is required.'); return; }
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      setAlertMsg('A category with this name already exists.'); return;
    }
    const maxOrder = categories.filter(c => c.type === newType).reduce((max, c) => Math.max(max, c.sortOrder), -1);
    await db.createCategory({
      name, type: newType, color: newColor, icon: newIcon,
      keywords: [name.toLowerCase()], sortOrder: maxOrder + 1,
    });
    await refreshData();
    setShowCreate(false);
    resetCreate();
  };

  const handleRename = async (): Promise<void> => {
    if (!renameTarget) return;
    const name = renameName.trim();
    if (!name) { setAlertMsg('Name cannot be empty.'); return; }
    if (categories.some(c => c.id !== renameTarget.id && c.name.toLowerCase() === name.toLowerCase())) {
      setAlertMsg('A category with this name already exists.'); return;
    }
    await db.updateCategory(renameTarget.id, { name, keywords: [name.toLowerCase()] });
    await refreshData();
    setRenameTarget(null);
  };

  const initiateDelete = async (cat: Category): Promise<void> => {
    const count = await db.getCategoryTransactionCount(cat.id);
    const budgets = await db.getBudgetRules();
    const hasBudget = budgets.some(b => b.categoryId === cat.id);
    setDeleteTarget(cat);
    setDeleteTxCount(count);
    setDeleteHasBudget(hasBudget);

    if (count > 0) {
      const sametype = categories.filter(c => c.type === cat.type && c.id !== cat.id);
      setReassignToId(sametype[0]?.id ?? '');
      setShowReassign(true);
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const handleReassignAndDelete = async (): Promise<void> => {
    if (!deleteTarget || !reassignToId) return;
    await db.reassignCategory(deleteTarget.id, reassignToId);
    await db.deleteCategory(deleteTarget.id);
    await refreshData();
    setShowReassign(false);
    setDeleteTarget(null);
  };

  const handleDeleteDirect = async (): Promise<void> => {
    if (!deleteTarget) return;
    await db.deleteCategory(deleteTarget.id);
    await refreshData();
    setShowDeleteConfirm(false);
    setDeleteTarget(null);
  };

  const handleReorder = async (event: CustomEvent<ItemReorderEventDetail>, type: CategoryType): Promise<void> => {
    const cats = type === 'expense' ? [...expenseCats] : [...incomeCats];
    const item = cats.splice(event.detail.from, 1)[0];
    cats.splice(event.detail.to, 0, item);
    event.detail.complete();
    await db.reorderCategories(cats.map(c => c.id));
    await refreshData();
  };

  const renderCategoryList = (cats: Category[], type: CategoryType): React.ReactNode => (
    <IonReorderGroup disabled={false} onIonItemReorder={e => void handleReorder(e, type)}>
      {cats.map(cat => (
        <IonItemSliding key={cat.id}>
          <IonItem>
            <IonReorder slot="start" />
            <span style={{
              width: 20, height: 20, borderRadius: '50%', backgroundColor: cat.color,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginRight: 10, flexShrink: 0,
            }}>
              <IonIcon icon={iconLookup.get(cat.icon) ?? cash} style={{ fontSize: 12, color: '#fff' }} />
            </span>
            <IonLabel>{cat.name}</IonLabel>
          </IonItem>
          <IonItemOptions side="end">
            <IonItemOption color="primary" onClick={() => {
              setRenameTarget(cat);
              setRenameName(cat.name);
            }}>
              Rename
            </IonItemOption>
            <IonItemOption color="danger" onClick={() => void initiateDelete(cat)}>
              Delete
            </IonItemOption>
          </IonItemOptions>
        </IonItemSliding>
      ))}
    </IonReorderGroup>
  );

  const sameTypeForReassign = deleteTarget
    ? categories.filter(c => c.type === deleteTarget.type && c.id !== deleteTarget.id)
    : [];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/accounts" /></IonButtons>
          <IonTitle>Categories</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div style={{ padding: '0 16px 8px' }}>
          <IonButton expand="block" onClick={() => setShowCreate(true)}>Add Category</IonButton>
        </div>

        <IonCard>
          <IonCardHeader><IonCardTitle>Expense Categories</IonCardTitle></IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {expenseCats.length === 0 && <IonItem><IonLabel><IonNote>None</IonNote></IonLabel></IonItem>}
              {renderCategoryList(expenseCats, 'expense')}
            </IonList>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader><IonCardTitle>Income Categories</IonCardTitle></IonCardHeader>
          <IonCardContent style={{ padding: 0 }}>
            <IonList inset={false}>
              {incomeCats.length === 0 && <IonItem><IonLabel><IonNote>None</IonNote></IonLabel></IonItem>}
              {renderCategoryList(incomeCats, 'income')}
            </IonList>
          </IonCardContent>
        </IonCard>

        <IonModal isOpen={showCreate} onDidDismiss={() => { setShowCreate(false); resetCreate(); }}>
          <IonHeader><IonToolbar>
            <IonTitle>New Category</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setShowCreate(false)}>Cancel</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem>
                <IonInput label="Name" labelPlacement="stacked" placeholder="Category name"
                  value={newName} onIonInput={e => setNewName(String(e.detail.value ?? ''))} />
              </IonItem>
              <IonItem>
                <IonSelect label="Type" labelPlacement="stacked" value={newType}
                  onIonChange={e => setNewType(e.detail.value)}>
                  <IonSelectOption value="expense">Expense</IonSelectOption>
                  <IonSelectOption value="income">Income</IonSelectOption>
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">Color</IonLabel>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '8px 0' }}>
                  {COLOR_PALETTE.map(c => (
                    <div key={c} onClick={() => setNewColor(c)} style={{
                      width: 32, height: 32, borderRadius: '50%', backgroundColor: c, cursor: 'pointer',
                      border: newColor === c ? '3px solid #000' : '2px solid transparent',
                    }} />
                  ))}
                </div>
              </IonItem>
              <IonItem>
                <IonSelect label="Icon" labelPlacement="stacked" value={newIcon}
                  onIonChange={e => setNewIcon(e.detail.value)}>
                  {ICON_OPTIONS.map(o => (
                    <IonSelectOption key={o.name} value={o.name}>{o.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem lines="none">
                <IonButton expand="block" onClick={() => void handleCreate()}>Create</IonButton>
              </IonItem>
            </IonList>
          </IonContent>
        </IonModal>

        <IonAlert
          isOpen={Boolean(renameTarget)}
          onDidDismiss={() => setRenameTarget(null)}
          header="Rename Category"
          inputs={[{ name: 'name', type: 'text', value: renameName, placeholder: 'Category name' }]}
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Save', handler: (data: Record<string, string>) => {
              setRenameName(data['name'] ?? '');
              setTimeout(() => { void handleRename(); }, 0);
            }},
          ]}
        />

        <IonModal isOpen={showReassign} onDidDismiss={() => setShowReassign(false)}>
          <IonHeader><IonToolbar>
            <IonTitle>Reassign Transactions</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setShowReassign(false)}>Cancel</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          <IonContent>
            <IonList inset>
              <IonItem lines="none">
                <IonLabel className="ion-text-wrap">
                  <p>"{deleteTarget?.name}" is used by {deleteTxCount} transaction{deleteTxCount !== 1 ? 's' : ''}.
                  Choose a replacement category.</p>
                </IonLabel>
              </IonItem>
              <IonItem>
                <IonSelect label="Move to" labelPlacement="stacked" value={reassignToId}
                  onIonChange={e => setReassignToId(e.detail.value)}>
                  {sameTypeForReassign.map(c => (
                    <IonSelectOption key={c.id} value={c.id}>{c.name}</IonSelectOption>
                  ))}
                </IonSelect>
              </IonItem>
              <IonItem lines="none">
                <IonButton expand="block" color="danger" disabled={!reassignToId}
                  onClick={() => void handleReassignAndDelete()}>
                  Reassign &amp; Delete
                </IonButton>
              </IonItem>
            </IonList>
          </IonContent>
        </IonModal>

        <IonAlert isOpen={showDeleteConfirm} onDidDismiss={() => setShowDeleteConfirm(false)}
          header="Delete Category?"
          message={
            deleteHasBudget
              ? `"${deleteTarget?.name}" has a budget set. Deleting will remove the budget. Continue?`
              : `Delete "${deleteTarget?.name}"? This cannot be undone.`
          }
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Delete', role: 'destructive', handler: () => { void handleDeleteDirect(); } },
          ]}
        />

        <IonAlert isOpen={Boolean(alertMsg)} onDidDismiss={() => setAlertMsg('')}
          header="Error" message={alertMsg} buttons={['OK']} />
      </IonContent>
    </IonPage>
  );
};

export default Categories;
