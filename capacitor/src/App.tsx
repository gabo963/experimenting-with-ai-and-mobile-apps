import { Redirect, Route } from 'react-router-dom';
import {
  IonApp, IonRouterOutlet, IonTabs, IonTabBar, IonTabButton,
  IonIcon, IonLabel, IonSpinner, setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { home, list, addCircle, wallet, barChart } from 'ionicons/icons';

import { AppProvider, useAppContext } from './context/AppContext';
import SetupWizard from './pages/SetupWizard';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import AddTransaction from './pages/AddTransaction';
import Budgets from './pages/Budgets';
import Analytics from './pages/Analytics';
import Accounts from './pages/Accounts';
import AccountDetail from './pages/AccountDetail';
import Categories from './pages/Categories';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';
import './App.css';

setupIonicReact();

function AppContent() {
  const { settings, loading } = useAppContext();

  if (loading) {
    return (
      <IonApp>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <IonSpinner name="crescent" />
        </div>
      </IonApp>
    );
  }

  if (!settings?.setupComplete) {
    return (
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/setup" component={SetupWizard} exact />
          <Redirect to="/setup" />
        </IonRouterOutlet>
      </IonReactRouter>
    );
  }

  return (
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route path="/dashboard" component={Dashboard} exact />
          <Route path="/transactions" component={Transactions} exact />
          <Route path="/add" component={AddTransaction} exact />
          <Route path="/budgets" component={Budgets} exact />
          <Route path="/analytics" component={Analytics} exact />
          <Route path="/accounts" component={Accounts} exact />
          <Route path="/account/:id" component={AccountDetail} exact />
          <Route path="/categories" component={Categories} exact />
          <Redirect exact from="/" to="/dashboard" />
        </IonRouterOutlet>
        <IonTabBar slot="bottom">
          <IonTabButton tab="dashboard" href="/dashboard">
            <IonIcon icon={home} />
            <IonLabel>Home</IonLabel>
          </IonTabButton>
          <IonTabButton tab="transactions" href="/transactions">
            <IonIcon icon={list} />
            <IonLabel>History</IonLabel>
          </IonTabButton>
          <IonTabButton tab="add" href="/add" className="add-tab-btn">
            <IonIcon icon={addCircle} />
            <IonLabel>Add</IonLabel>
          </IonTabButton>
          <IonTabButton tab="budgets" href="/budgets">
            <IonIcon icon={wallet} />
            <IonLabel>Budgets</IonLabel>
          </IonTabButton>
          <IonTabButton tab="analytics" href="/analytics">
            <IonIcon icon={barChart} />
            <IonLabel>Stats</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonReactRouter>
  );
}

const App: React.FC = () => (
  <IonApp>
    <AppProvider>
      <AppContent />
    </AppProvider>
  </IonApp>
);

export default App;
