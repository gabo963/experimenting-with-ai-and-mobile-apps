# Source Context: react-native

> This file contains the project's source code for evaluation.
> Use it for feature scoring and code quality assessment.
> Only use the Read tool for files not included here.

## Project Structure
```
.
├── __tests__
│   └── App.test.tsx
├── android
│   ├── app
│   │   ├── src
│   │   │   └── main
│   │   ├── build.gradle
│   │   ├── debug.keystore
│   │   └── proguard-rules.pro
│   ├── gradle
│   │   └── wrapper
│   │       ├── gradle-wrapper.jar
│   │       └── gradle-wrapper.properties
│   ├── build.gradle
│   ├── gradle.properties
│   ├── gradlew
│   ├── gradlew.bat
│   └── settings.gradle
├── ios
│   ├── MoneyApp
│   │   ├── Images.xcassets
│   │   │   ├── AppIcon.appiconset
│   │   │   └── Contents.json
│   │   ├── AppDelegate.swift
│   │   ├── Info.plist
│   │   ├── LaunchScreen.storyboard
│   │   └── PrivacyInfo.xcprivacy
│   ├── MoneyApp.xcodeproj
│   │   ├── project.xcworkspace
│   │   │   └── xcshareddata
│   │   ├── xcshareddata
│   │   │   └── xcschemes
│   │   └── project.pbxproj
│   ├── MoneyApp.xcworkspace
│   │   ├── xcshareddata
│   │   │   └── swiftpm
│   │   └── contents.xcworkspacedata
│   ├── Podfile
│   └── Podfile.lock
├── src
│   ├── components
│   │   ├── charts
│   │   ├── common
│   │   └── forms
│   ├── data
│   │   └── defaultCategories.ts
│   ├── navigation
│   │   └── AppNavigator.tsx
│   ├── screens
│   │   ├── Accounts
│   │   │   ├── AccountDetailScreen.tsx
│   │   │   └── AccountFormScreen.tsx
│   │   ├── Add
│   │   │   └── AddScreen.tsx
│   │   ├── Analytics
│   │   │   └── AnalyticsScreen.tsx
│   │   ├── Budgets
│   │   │   ├── BudgetFormScreen.tsx
│   │   │   └── BudgetsScreen.tsx
│   │   ├── Categories
│   │   │   ├── CategoryFormScreen.tsx
│   │   │   └── CategoryReassignScreen.tsx
│   │   ├── Dashboard
│   │   │   └── DashboardScreen.tsx
│   │   ├── RecurringRules
│   │   │   ├── RecurringRuleFormScreen.tsx
│   │   │   └── RecurringRulesListScreen.tsx
│   │   ├── Setup
│   │   │   └── SetupScreen.tsx
│   │   └── Transactions
│   │       ├── TransactionDetailScreen.tsx
│   │       ├── TransactionFormScreen.tsx
│   │       └── TransactionsScreen.tsx
│   ├── services
│   │   └── shorthandParser.ts
│   ├── store
│   │   ├── storage.ts
│   │   └── useStore.ts
│   ├── types
│   │   └── index.ts
│   └── utils
│       ├── currency.ts
│       ├── dates.ts
│       └── id.ts
├── app.json
├── App.tsx
├── babel.config.js
├── Gemfile
├── Gemfile.lock
├── index.js
├── jest.config.js
├── metro.config.js
├── package-lock.json
├── package.json
├── README.md
└── tsconfig.json

41 directories, 56 files
```

## Configuration Files

### package.json
```
{
  "name": "MoneyApp",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "android": "react-native run-android",
    "ios": "react-native run-ios",
    "lint": "eslint .",
    "start": "react-native start",
    "test": "jest"
  },
  "dependencies": {
    "@react-native-community/datetimepicker": "^8.6.0",
    "@react-native/new-app-screen": "0.84.0",
    "@react-navigation/bottom-tabs": "^7.14.0",
    "@react-navigation/native": "^7.1.28",
    "@react-navigation/native-stack": "^7.13.0",
    "react": "19.2.3",
    "react-native": "0.84.0",
    "react-native-gesture-handler": "^2.30.0",
    "react-native-get-random-values": "^2.0.0",
    "react-native-mmkv": "^2.12.2",
    "react-native-safe-area-context": "^5.5.2",
    "react-native-screens": "^4.23.0",
    "react-native-svg": "^15.15.3",
    "react-native-vector-icons": "^10.3.0",
    "uuid": "^13.0.0",
    "zustand": "^5.0.11"
  },
  "devDependencies": {
    "@babel/core": "^7.25.2",
    "@babel/preset-env": "^7.25.3",
    "@babel/runtime": "^7.25.0",
    "@react-native-community/cli": "20.1.0",
    "@react-native-community/cli-platform-android": "20.1.0",
    "@react-native-community/cli-platform-ios": "20.1.0",
    "@react-native/babel-preset": "0.84.0",
    "@react-native/eslint-config": "0.84.0",
    "@react-native/metro-config": "0.84.0",
    "@react-native/typescript-config": "0.84.0",
    "@types/jest": "^29.5.13",
    "@types/react": "^19.2.0",
    "@types/react-native-vector-icons": "^6.4.18",
    "@types/react-test-renderer": "^19.1.0",
    "@types/uuid": "^11.0.0",
    "eslint": "^8.19.0",
    "jest": "^29.6.3",
    "prettier": "2.8.8",
    "react-test-renderer": "19.2.3",
    "typescript": "^5.8.3"
  },
  "engines": {
    "node": ">= 22.11.0"
  }
}
```

### tsconfig.json
```
{
  "extends": "@react-native/typescript-config",
  "compilerOptions": {
    "types": ["jest"]
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["**/node_modules", "**/Pods"]
}
```

### app.json
```
{
  "name": "MoneyApp",
  "displayName": "MoneyApp"
}
```

### babel.config.js
```
module.exports = {
  presets: ['module:@react-native/babel-preset'],
};
```

### metro.config.js
```
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
```

## Source Code

### .eslintrc.js
```javascript
module.exports = {
  root: true,
  extends: '@react-native',
};
```

### .prettierrc.js
```javascript
module.exports = {
  arrowParens: 'avoid',
  singleQuote: true,
  trailingComma: 'all',
};
```

### android/app/src/main/java/com/moneyapp/MainActivity.kt
```kotlin
package com.moneyapp

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "MoneyApp"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
```

### android/app/src/main/java/com/moneyapp/MainApplication.kt
```kotlin
package com.moneyapp

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
```

### App.tsx
```typescript
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';

function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
```

### babel.config.js
```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
};
```

### index.js
```javascript
/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
```

### ios/MoneyApp/AppDelegate.swift
```swift
import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "MoneyApp",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
```

### jest.config.js
```javascript
module.exports = {
  preset: 'react-native',
};
```

### metro.config.js
```javascript
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
```

### src/data/defaultCategories.ts
```typescript
import { Category } from '../types';
import { generateId } from '../utils/id';

export function createDefaultCategories(): Category[] {
  const expenseCategories: Array<{ name: string; icon: string; color: string; keywords: string[] }> = [
    { name: 'Housing', icon: 'home', color: '#4A90D9', keywords: ['housing', 'rent', 'mortgage', 'property'] },
    { name: 'Groceries', icon: 'cart', color: '#50C878', keywords: ['groceries', 'grocery', 'groc', 'food'] },
    { name: 'Transport', icon: 'car', color: '#FF8C00', keywords: ['transport', 'gas', 'uber', 'lyft', 'transit', 'taxi', 'bus'] },
    { name: 'Dining Out', icon: 'restaurant', color: '#FF6B6B', keywords: ['dining', 'restaurant', 'coffee', 'cafe', 'eat', 'lunch', 'dinner', 'breakfast'] },
    { name: 'Entertainment', icon: 'film', color: '#9B59B6', keywords: ['entertainment', 'movies', 'concert', 'hobby', 'fun', 'game'] },
    { name: 'Health', icon: 'heart', color: '#E74C3C', keywords: ['health', 'medical', 'pharmacy', 'fitness', 'gym', 'doctor'] },
    { name: 'Utilities', icon: 'flash', color: '#F39C12', keywords: ['utilities', 'electricity', 'water', 'internet', 'phone', 'electric', 'wifi'] },
    { name: 'Shopping', icon: 'bag', color: '#E91E63', keywords: ['shopping', 'clothing', 'clothes', 'electronics', 'retail'] },
    { name: 'Education', icon: 'school', color: '#3F51B5', keywords: ['education', 'tuition', 'books', 'course', 'school', 'class'] },
    { name: 'Subscriptions', icon: 'refresh', color: '#00BCD4', keywords: ['subscriptions', 'subscription', 'streaming', 'membership', 'netflix', 'spotify'] },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6', keywords: ['other', 'misc', 'miscellaneous'] },
  ];

  const incomeCategories: Array<{ name: string; icon: string; color: string; keywords: string[] }> = [
    { name: 'Salary', icon: 'briefcase', color: '#27AE60', keywords: ['salary', 'paycheck', 'wages'] },
    { name: 'Freelance', icon: 'laptop', color: '#2ECC71', keywords: ['freelance', 'contract', 'gig'] },
    { name: 'Gift', icon: 'gift', color: '#E91E63', keywords: ['gift'] },
    { name: 'Refund', icon: 'return-down-back', color: '#3498DB', keywords: ['refund', 'return', 'reimbursement'] },
    { name: 'Investment', icon: 'trending-up', color: '#8E44AD', keywords: ['investment', 'dividend', 'interest', 'capital'] },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6', keywords: ['other'] },
  ];

  const categories: Category[] = [];

  expenseCategories.forEach((cat, index) => {
    categories.push({
      id: generateId(),
      name: cat.name,
      type: 'expense',
      icon: cat.icon,
      color: cat.color,
      keywords: cat.keywords,
      sortOrder: index,
      isDefault: true,
    });
  });

  incomeCategories.forEach((cat, index) => {
    categories.push({
      id: generateId(),
      name: cat.name,
      type: 'income',
      icon: cat.icon,
      color: cat.color,
      keywords: cat.keywords,
      sortOrder: index,
      isDefault: true,
    });
  });

  return categories;
}
```

### src/navigation/AppNavigator.tsx
```typescript
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import { RootStackParamList, MainTabParamList } from '../types';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/currency';

import SetupScreen from '../screens/Setup/SetupScreen';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import TransactionsScreen from '../screens/Transactions/TransactionsScreen';
import AddScreen from '../screens/Add/AddScreen';
import BudgetsScreen from '../screens/Budgets/BudgetsScreen';
import AnalyticsScreen from '../screens/Analytics/AnalyticsScreen';
import AccountDetailScreen from '../screens/Accounts/AccountDetailScreen';
import AccountFormScreen from '../screens/Accounts/AccountFormScreen';
import CategoryFormScreen from '../screens/Categories/CategoryFormScreen';
import CategoryReassignScreen from '../screens/Categories/CategoryReassignScreen';
import TransactionDetailScreen from '../screens/Transactions/TransactionDetailScreen';
import TransactionFormScreen from '../screens/Transactions/TransactionFormScreen';
import RecurringRuleFormScreen from '../screens/RecurringRules/RecurringRuleFormScreen';
import RecurringRulesListScreen from '../screens/RecurringRules/RecurringRulesListScreen';
import BudgetFormScreen from '../screens/Budgets/BudgetFormScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home';
          if (route.name === 'Dashboard') { iconName = focused ? 'home' : 'home-outline'; }
          else if (route.name === 'Transactions') { iconName = focused ? 'list' : 'list-outline'; }
          else if (route.name === 'Add') { iconName = focused ? 'add-circle' : 'add-circle-outline'; }
          else if (route.name === 'Budgets') { iconName = focused ? 'pie-chart' : 'pie-chart-outline'; }
          else if (route.name === 'Analytics') { iconName = focused ? 'stats-chart' : 'stats-chart-outline'; }
          return <Icon name={iconName} size={route.name === 'Add' ? 32 : size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: { paddingBottom: 5, height: 60 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen
        name="Add"
        component={AddScreen}
        options={{
          tabBarLabel: 'Add',
          tabBarIconStyle: { marginTop: -4 },
        }}
      />
      <Tab.Screen name="Budgets" component={BudgetsScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const settings = useStore((s) => s.settings);
  const processRecurringRules = useStore((s) => s.processRecurringRules);
  const [processed, setProcessed] = useState(false);

  useEffect(() => {
    if (settings.setupCompleted && !processed) {
      const results = processRecurringRules();
      setProcessed(true);
      if (results.length > 0) {
        const currency = settings.currency!;
        const summary = results.map(
          (r) => `${r.ruleName} ${formatCurrency(r.amount, currency)} on ${r.date}`
        ).join('\n');
        Alert.alert(
          `Created ${results.length} recurring transaction${results.length > 1 ? 's' : ''}`,
          summary,
        );
      }
    }
  }, [settings.setupCompleted, processed, processRecurringRules, settings.currency]);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!settings.setupCompleted ? (
          <Stack.Screen name="Setup" component={SetupScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="AccountDetail" component={AccountDetailScreen} options={{ headerShown: true, title: 'Account' }} />
            <Stack.Screen name="AccountForm" component={AccountFormScreen} options={{ headerShown: true, title: 'Account' }} />
            <Stack.Screen name="CategoryForm" component={CategoryFormScreen} options={{ headerShown: true, title: 'Category' }} />
            <Stack.Screen name="CategoryReassign" component={CategoryReassignScreen} options={{ headerShown: true, title: 'Reassign Category' }} />
            <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ headerShown: true, title: 'Transaction' }} />
            <Stack.Screen name="TransactionForm" component={TransactionFormScreen} options={{ headerShown: true, title: 'Transaction' }} />
            <Stack.Screen name="RecurringRuleForm" component={RecurringRuleFormScreen} options={{ headerShown: true, title: 'Recurring Rule' }} />
            <Stack.Screen name="RecurringRulesList" component={RecurringRulesListScreen} options={{ headerShown: true, title: 'Recurring Rules' }} />
            <Stack.Screen name="BudgetForm" component={BudgetFormScreen} options={{ headerShown: true, title: 'Set Budget' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

### src/screens/Accounts/AccountDetailScreen.tsx
```typescript
import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { formatDisplayDate } from '../../utils/dates';
import { RootStackParamList, CurrencyCode } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  cash: 'Cash',
  'debit-checking': 'Checking',
  savings: 'Savings',
  'credit-card': 'Credit Card',
};

const ACCOUNT_TYPE_ICONS: Record<string, string> = {
  cash: 'cash-outline',
  'debit-checking': 'card-outline',
  savings: 'wallet-outline',
  'credit-card': 'card-outline',
};

const TYPE_INDICATOR_ICONS: Record<string, string> = {
  expense: 'arrow-up-outline',
  income: 'arrow-down-outline',
  transfer: 'swap-horizontal-outline',
};

export default function AccountDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'AccountDetail'>>();
  const { accountId } = route.params;

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const accounts = useStore((s) => s.accounts);

  const account = useMemo(
    () => accounts.find((a) => a.id === accountId),
    [accounts, accountId],
  );

  const transactions = useMemo(() => {
    return useStore.getState().getTransactionsForAccount(accountId);
  }, [accountId]);

  if (!account) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Icon name="alert-circle-outline" size={48} color="#C7C7CC" />
          <Text style={styles.emptyTitle}>Account Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCreditCard = account.type === 'credit-card';
  const availableCredit = isCreditCard ? account.creditLimit - account.balance : 0;
  const utilizationPercent = isCreditCard && account.creditLimit > 0
    ? Math.min((account.balance / account.creditLimit) * 100, 100)
    : 0;

  const handleEdit = () => {
    navigation.navigate('AccountForm', { accountId: account.id });
  };

  const handleClose = () => {
    Alert.alert(
      'Close Account',
      `Are you sure you want to close "${account.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close Account',
          style: 'destructive',
          onPress: () => {
            const success = useStore.getState().closeAccount(account.id);
            if (success) {
              navigation.goBack();
            } else {
              Alert.alert('Cannot Close', 'Cannot close last active account.');
            }
          },
        },
      ],
    );
  };

  const renderTransaction = ({ item: tx }: { item: typeof transactions[0] }) => {
    const lineItem = tx.lineItems[0];
    const category = lineItem
      ? useStore.getState().getCategoryById(lineItem.categoryId)
      : undefined;

    const isExpense = tx.type === 'expense';
    const isIncome = tx.type === 'income';
    const amountColor = isExpense ? '#FF3B30' : isIncome ? '#34C759' : '#007AFF';
    const amountPrefix = isExpense ? '-' : isIncome ? '+' : '';
    const displayAmount = currency
      ? `${amountPrefix}${formatCurrency(tx.amount, currency)}`
      : '--';

    return (
      <TouchableOpacity
        style={styles.txRow}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
      >
        <View style={[
          styles.txIconWrap,
          { backgroundColor: category ? `${category.color}18` : '#F2F2F7' },
        ]}>
          <Icon
            name={category?.icon || TYPE_INDICATOR_ICONS[tx.type] || 'receipt-outline'}
            size={18}
            color={category?.color || '#8E8E93'}
          />
        </View>
        <View style={styles.txInfo}>
          <Text style={styles.txMerchant} numberOfLines={1}>
            {tx.merchant || tx.note || category?.name || 'Transaction'}
          </Text>
          <Text style={styles.txMeta}>
            {formatDisplayDate(tx.date)}
            {category ? ` \u00B7 ${category.name}` : ''}
          </Text>
        </View>
        <View style={styles.txRight}>
          <Text style={[styles.txAmount, { color: amountColor }]}>
            {displayAmount}
          </Text>
          <View style={[styles.txTypeBadge, { backgroundColor: `${amountColor}14` }]}>
            <Icon name={TYPE_INDICATOR_ICONS[tx.type] || 'receipt-outline'} size={10} color={amountColor} />
            <Text style={[styles.txTypeLabel, { color: amountColor }]}>
              {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const ListHeader = () => (
    <>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <View style={styles.headerSpacer} />
        <TouchableOpacity style={styles.editBtn} onPress={handleEdit} activeOpacity={0.7}>
          <Icon name="create-outline" size={18} color="#007AFF" />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {isCreditCard ? (
        <View style={styles.creditHero}>
          <View style={styles.creditCardVisual}>
            <View style={styles.creditCardTop}>
              <View style={styles.creditCardChip}>
                <Icon name="card-outline" size={24} color="rgba(255,255,255,0.9)" />
              </View>
              <Text style={styles.creditCardType}>
                {ACCOUNT_TYPE_LABELS[account.type]}
              </Text>
            </View>
            <Text style={styles.creditCardName}>{account.name}</Text>
            <View style={styles.creditCardBottom}>
              <View style={styles.creditStat}>
                <Text style={styles.creditStatLabel}>Balance Owed</Text>
                <Text style={styles.creditStatValue}>
                  {currency ? formatCurrency(account.balance, currency) : '--'}
                </Text>
              </View>
              <View style={styles.creditStatDivider} />
              <View style={styles.creditStat}>
                <Text style={styles.creditStatLabel}>Credit Limit</Text>
                <Text style={styles.creditStatValue}>
                  {currency ? formatCurrency(account.creditLimit, currency) : '--'}
                </Text>
              </View>
            </View>
            <View style={styles.utilizationBarBg}>
              <View style={[
                styles.utilizationBarFill,
                {
                  width: `${utilizationPercent}%`,
                  backgroundColor: utilizationPercent > 75
                    ? '#FF6B6B'
                    : utilizationPercent > 50
                    ? '#FFB84D'
                    : 'rgba(255,255,255,0.7)',
                },
              ]} />
            </View>
            <View style={styles.availableRow}>
              <Text style={styles.availableLabel}>Available Credit</Text>
              <Text style={styles.availableValue}>
                {currency ? formatCurrency(availableCredit, currency) : '--'}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.balanceHero}>
          <View style={[
            styles.heroIconWrap,
            { backgroundColor: '#007AFF18' },
          ]}>
            <Icon
              name={ACCOUNT_TYPE_ICONS[account.type] || 'wallet-outline'}
              size={28}
              color="#007AFF"
            />
          </View>
          <Text style={styles.heroName}>{account.name}</Text>
          <Text style={styles.heroType}>{ACCOUNT_TYPE_LABELS[account.type]}</Text>
          <Text style={[
            styles.heroBalance,
            { color: account.balance >= 0 ? '#1C1C1E' : '#FF3B30' },
          ]}>
            {currency ? formatCurrency(account.balance, currency) : '--'}
          </Text>
          <Text style={styles.heroBalanceLabel}>Current Balance</Text>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Transactions</Text>
        <View style={styles.txCountBadge}>
          <Text style={styles.txCountText}>{transactions.length}</Text>
        </View>
      </View>
    </>
  );

  const ListEmpty = () => (
    <View style={styles.emptyTx}>
      <Icon name="receipt-outline" size={36} color="#C7C7CC" />
      <Text style={styles.emptyTxTitle}>No Transactions</Text>
      <Text style={styles.emptyTxSub}>Transactions for this account will appear here</Text>
    </View>
  );

  const ListFooter = () => (
    <View style={styles.footerZone}>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={handleClose}
        activeOpacity={0.7}
      >
        <Icon name="close-circle-outline" size={18} color="#FF3B30" />
        <Text style={styles.closeBtnText}>Close Account</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    paddingBottom: 40,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3A3A3C',
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerSpacer: {
    flex: 1,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },

  balanceHero: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  heroType: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    marginBottom: 16,
  },
  heroBalance: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1.5,
    marginBottom: 2,
  },
  heroBalanceLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  creditHero: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  creditCardVisual: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    padding: 24,
    overflow: 'hidden',
  },
  creditCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  creditCardChip: {
    width: 42,
    height: 32,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditCardType: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  creditCardName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginBottom: 24,
  },
  creditCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  creditStat: {
    flex: 1,
  },
  creditStatLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  creditStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  creditStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 16,
  },
  utilizationBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  utilizationBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  availableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availableLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  availableValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  txCountBadge: {
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  txCountText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },

  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  txIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txMerchant: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  txMeta: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '600',
  },
  txTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
    marginTop: 3,
  },
  txTypeLabel: {
    fontSize: 10,
    fontWeight: '600',
  },

  emptyTx: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  emptyTxTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginTop: 10,
  },
  emptyTxSub: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },

  footerZone: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 20,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FF3B3040',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
```

### src/screens/Accounts/AccountFormScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { toCents } from '../../utils/currency';
import { RootStackParamList, CurrencyCode, AccountType } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPES: Array<{ value: AccountType; label: string; icon: string }> = [
  { value: 'cash', label: 'Cash', icon: 'cash-outline' },
  { value: 'debit-checking', label: 'Checking', icon: 'card-outline' },
  { value: 'savings', label: 'Savings', icon: 'wallet-outline' },
  { value: 'credit-card', label: 'Credit Card', icon: 'card-outline' },
];

export default function AccountFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'AccountForm'>>();
  const editingId = route.params?.accountId;

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const existingAccount = useMemo(() => {
    if (!editingId) return undefined;
    return useStore.getState().getAccountById(editingId);
  }, [editingId]);

  const isEditing = !!existingAccount;

  const [name, setName] = useState(existingAccount?.name || '');
  const [accountType, setAccountType] = useState<AccountType>(existingAccount?.type || 'debit-checking');
  const [openingBalance, setOpeningBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState(
    existingAccount?.type === 'credit-card' && existingAccount.creditLimit > 0
      ? String(existingAccount.creditLimit / 100)
      : '',
  );
  const [showTypePicker, setShowTypePicker] = useState(false);

  const isCreditCard = isEditing ? existingAccount?.type === 'credit-card' : accountType === 'credit-card';

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter an account name.');
      return;
    }

    if (isEditing && existingAccount) {
      const updates: { name?: string; creditLimit?: number } = {
        name: name.trim(),
      };
      if (existingAccount.type === 'credit-card') {
        const limitNum = parseFloat(creditLimit) || 0;
        if (limitNum <= 0) {
          Alert.alert('Credit Limit', 'Please enter a valid credit limit.');
          return;
        }
        updates.creditLimit = toCents(limitNum, currency);
      }
      useStore.getState().updateAccount(existingAccount.id, updates);
      navigation.goBack();
      return;
    }

    const balanceNum = parseFloat(openingBalance) || 0;
    if (accountType === 'credit-card') {
      const limitNum = parseFloat(creditLimit) || 0;
      if (limitNum <= 0) {
        Alert.alert('Credit Limit', 'Please enter a valid credit limit for your credit card.');
        return;
      }
      useStore.getState().createAccount(
        name.trim(),
        accountType,
        toCents(balanceNum, currency),
        toCents(limitNum, currency),
      );
    } else {
      useStore.getState().createAccount(
        name.trim(),
        accountType,
        toCents(balanceNum, currency),
      );
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Account' : 'New Account'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Account Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Main Checking"
            placeholderTextColor="#C7C7CC"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus={!isEditing}
          />

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Account Type</Text>
              <TouchableOpacity
                style={styles.pickerBtn}
                onPress={() => setShowTypePicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.pickerBtnInner}>
                  <Icon
                    name={ACCOUNT_TYPES.find((t) => t.value === accountType)?.icon || 'wallet-outline'}
                    size={18}
                    color="#007AFF"
                  />
                  <Text style={styles.pickerBtnText}>
                    {ACCOUNT_TYPES.find((t) => t.value === accountType)?.label}
                  </Text>
                </View>
                <Icon name="chevron-down" size={16} color="#8E8E93" />
              </TouchableOpacity>
            </>
          )}

          {isEditing && (
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyLabel}>Account Type</Text>
              <View style={styles.readOnlyValue}>
                <Icon
                  name={ACCOUNT_TYPES.find((t) => t.value === existingAccount?.type)?.icon || 'wallet-outline'}
                  size={16}
                  color="#8E8E93"
                />
                <Text style={styles.readOnlyText}>
                  {ACCOUNT_TYPES.find((t) => t.value === existingAccount?.type)?.label}
                </Text>
              </View>
            </View>
          )}

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Opening Balance</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#C7C7CC"
                value={openingBalance}
                onChangeText={setOpeningBalance}
                keyboardType="decimal-pad"
              />
            </>
          )}

          {isCreditCard && (
            <>
              <Text style={styles.fieldLabel}>Credit Limit</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#C7C7CC"
                value={creditLimit}
                onChangeText={setCreditLimit}
                keyboardType="decimal-pad"
              />
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !name.trim() && styles.saveBtnDisabled]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={!name.trim()}
        >
          <Icon name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Account'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showTypePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTypePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowTypePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Account Type</Text>
            {ACCOUNT_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.modalOption,
                  accountType === type.value && styles.modalOptionSelected,
                ]}
                onPress={() => {
                  setAccountType(type.value);
                  setShowTypePicker(false);
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.modalOptionIcon,
                  accountType === type.value && styles.modalOptionIconSelected,
                ]}>
                  <Icon
                    name={type.icon}
                    size={20}
                    color={accountType === type.value ? '#007AFF' : '#8E8E93'}
                  />
                </View>
                <Text style={[
                  styles.modalOptionText,
                  accountType === type.value && styles.modalOptionTextSelected,
                ]}>
                  {type.label}
                </Text>
                {accountType === type.value && (
                  <Icon name="checkmark-circle" size={22} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  headerRight: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 20,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  pickerBtn: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  pickerBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickerBtnText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },

  readOnlyField: {
    marginTop: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
  },
  readOnlyLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  readOnlyValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readOnlyText: {
    fontSize: 15,
    color: '#3A3A3C',
    fontWeight: '500',
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    gap: 8,
  },
  saveBtnDisabled: {
    backgroundColor: '#B0D4FF',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  modalOptionSelected: {
    backgroundColor: '#EBF5FF',
  },
  modalOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  modalOptionIconSelected: {
    backgroundColor: '#007AFF18',
  },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  modalOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
```

### src/screens/Add/AddScreen.tsx
```typescript
import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Modal,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents, fromCents, getCurrencyConfig } from '../../utils/currency';
import { today, formatDisplayDate, getCurrentMonth } from '../../utils/dates';
import { parseShorthand } from '../../services/shorthandParser';
import { CurrencyCode, TransactionType, Category, Account, TransactionLineItem } from '../../types';

type Tab = 'expense' | 'income' | 'transfer';

interface SplitItem {
  id: string;
  amount: string;
  categoryId: string;
}

interface PickerOption {
  id: string;
  label: string;
  subtitle?: string;
  iconName?: string;
  iconColor?: string;
}

const TAB_CONFIG: { key: Tab; label: string; icon: string }[] = [
  { key: 'expense', label: 'Expense', icon: 'trending-up-outline' },
  { key: 'income', label: 'Income', icon: 'trending-down-outline' },
  { key: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline' },
];

const TAB_ACCENT: Record<Tab, string> = {
  expense: '#FF3B30',
  income: '#34C759',
  transfer: '#5856D6',
};

function SelectionModal({
  visible,
  title,
  options,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: PickerOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.subtitle?.toLowerCase().includes(q),
    );
  }, [options, search]);

  const handleClose = useCallback(() => {
    setSearch('');
    onClose();
  }, [onClose]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={mStyles.overlay}>
        <TouchableOpacity style={mStyles.backdrop} activeOpacity={1} onPress={handleClose} />
        <View style={mStyles.sheet}>
          <View style={mStyles.handle} />
          <View style={mStyles.header}>
            <Text style={mStyles.title}>{title}</Text>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Icon name="close-circle" size={28} color="#8E8E93" />
            </TouchableOpacity>
          </View>
          {options.length > 6 && (
            <View style={mStyles.searchWrap}>
              <Icon name="search-outline" size={17} color="#8E8E93" style={{ marginRight: 8 }} />
              <TextInput
                style={mStyles.searchInput}
                placeholder="Search..."
                placeholderTextColor="#C7C7CC"
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
              />
            </View>
          )}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const selected = item.id === selectedId;
              return (
                <TouchableOpacity
                  style={[mStyles.option, selected && mStyles.optionActive]}
                  onPress={() => {
                    onSelect(item.id);
                    handleClose();
                  }}
                  activeOpacity={0.6}
                >
                  {item.iconName && (
                    <View style={[mStyles.optionIcon, { backgroundColor: (item.iconColor || '#007AFF') + '18' }]}>
                      <Icon name={item.iconName} size={18} color={item.iconColor || '#007AFF'} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[mStyles.optionLabel, selected && { color: '#007AFF' }]}>
                      {item.label}
                    </Text>
                    {item.subtitle ? <Text style={mStyles.optionSub}>{item.subtitle}</Text> : null}
                  </View>
                  {selected && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Text style={{ color: '#8E8E93', fontSize: 15 }}>No results found</Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const mStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '72%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    marginHorizontal: 20,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#1C1C1E',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  optionActive: { backgroundColor: '#F2F2F7' },
  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionLabel: { fontSize: 16, fontWeight: '500', color: '#1C1C1E' },
  optionSub: { fontSize: 13, color: '#8E8E93', marginTop: 1 },
});

let splitIdCounter = 0;
function nextSplitId(): string {
  splitIdCounter += 1;
  return `split_${splitIdCounter}`;
}

export default function AddScreen() {
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const accounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);
  const transactions = useStore((s) => s.transactions);
  const createTransaction = useStore((s) => s.createTransaction);

  const activeAccounts = useMemo(
    () => accounts.filter((a) => a.status === 'active'),
    [accounts],
  );

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const incomeCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const merchantHistory = useMemo(() => {
    const merchants = new Set<string>();
    transactions.forEach((t) => {
      if (t.merchant) {
        merchants.add(t.merchant);
      }
    });
    return Array.from(merchants).sort();
  }, [transactions]);

  const currencyConfig = useMemo(() => (currency ? getCurrencyConfig(currency) : null), [currency]);
  const currencySymbol = currencyConfig?.symbol ?? '$';

  const categoryUsageCount = useMemo(() => {
    const counts: Record<string, number> = {};
    (transactions || []).forEach((t) => {
      (t.lineItems || []).forEach((li) => {
        counts[li.categoryId] = (counts[li.categoryId] || 0) + 1;
      });
    });
    return counts;
  }, [transactions]);

  const [activeTab, setActiveTab] = useState<Tab>('expense');
  const [showSaved, setShowSaved] = useState(false);
  const savedOpacity = useRef(new Animated.Value(0)).current;

  const [shorthandInput, setShorthandInput] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expAccountId, setExpAccountId] = useState(activeAccounts[0]?.id || '');
  const [expCategoryId, setExpCategoryId] = useState('');
  const [expDate] = useState(today());
  const [expMerchant, setExpMerchant] = useState('');
  const [expNote, setExpNote] = useState('');
  const [isSplit, setIsSplit] = useState(false);
  const [splitItems, setSplitItems] = useState<SplitItem[]>([]);

  const [incAmount, setIncAmount] = useState('');
  const [incAccountId, setIncAccountId] = useState(activeAccounts[0]?.id || '');
  const [incCategoryId, setIncCategoryId] = useState('');
  const [incDate] = useState(today());
  const [incSource, setIncSource] = useState('');
  const [incNote, setIncNote] = useState('');

  const [xfrFromId, setXfrFromId] = useState('');
  const [xfrToId, setXfrToId] = useState('');
  const [xfrAmount, setXfrAmount] = useState('');
  const [xfrDate] = useState(today());
  const [xfrNote, setXfrNote] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalOptions, setModalOptions] = useState<PickerOption[]>([]);
  const [modalSelectedId, setModalSelectedId] = useState('');
  const [modalOnSelect, setModalOnSelect] = useState<(id: string) => void>(() => () => {});

  const [showMerchantSuggestions, setShowMerchantSuggestions] = useState(false);

  const filteredMerchants = useMemo(() => {
    if (!expMerchant.trim()) return [];
    const lower = expMerchant.toLowerCase();
    return merchantHistory
      .filter((m) => m.toLowerCase().includes(lower) && m.toLowerCase() !== lower)
      .slice(0, 5);
  }, [expMerchant, merchantHistory]);

  const accountOptions: PickerOption[] = useMemo(
    () =>
      activeAccounts.map((a) => ({
        id: a.id,
        label: a.name,
        subtitle: `${a.type.replace('-', ' ')} • ${formatCurrency(a.balance, currency)}`,
      })),
    [activeAccounts, currency],
  );

  const expenseCatOptions: PickerOption[] = useMemo(
    () =>
      expenseCategories.map((c) => ({
        id: c.id,
        label: c.name,
        iconName: c.icon,
        iconColor: c.color,
      })),
    [expenseCategories],
  );

  const incomeCatOptions: PickerOption[] = useMemo(
    () =>
      incomeCategories.map((c) => ({
        id: c.id,
        label: c.name,
        iconName: c.icon,
        iconColor: c.color,
      })),
    [incomeCategories],
  );

  const openPicker = useCallback(
    (title: string, options: PickerOption[], selectedId: string, onSelect: (id: string) => void) => {
      setModalTitle(title);
      setModalOptions(options);
      setModalSelectedId(selectedId);
      setModalOnSelect(() => onSelect);
      setModalVisible(true);
    },
    [],
  );

  const flashSaved = useCallback(() => {
    setShowSaved(true);
    Animated.sequence([
      Animated.timing(savedOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1200),
      Animated.timing(savedOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowSaved(false));
  }, [savedOpacity]);

  const resetExpense = useCallback(() => {
    setShorthandInput('');
    setExpAmount('');
    setExpAccountId(activeAccounts[0]?.id || '');
    setExpCategoryId('');
    setExpMerchant('');
    setExpNote('');
    setIsSplit(false);
    setSplitItems([]);
  }, [activeAccounts]);

  const resetIncome = useCallback(() => {
    setIncAmount('');
    setIncAccountId(activeAccounts[0]?.id || '');
    setIncCategoryId('');
    setIncSource('');
    setIncNote('');
  }, [activeAccounts]);

  const resetTransfer = useCallback(() => {
    setXfrFromId('');
    setXfrToId('');
    setXfrAmount('');
    setXfrNote('');
  }, []);

  const handleShorthand = useCallback(() => {
    if (!shorthandInput.trim()) return;
    const allCategories = [...expenseCategories, ...incomeCategories];
    const parsed = parseShorthand(shorthandInput, allCategories, activeAccounts, merchantHistory, categoryUsageCount);
    if (parsed.amount > 0) {
      setExpAmount(fromCents(parsed.amount, currency).toString());
    }
    if (parsed.categoryId) setExpCategoryId(parsed.categoryId);
    if (parsed.accountId) setExpAccountId(parsed.accountId);
    if (parsed.merchant) setExpMerchant(parsed.merchant);
    if (parsed.note) setExpNote(parsed.note);
    setShorthandInput('');
  }, [shorthandInput, expenseCategories, incomeCategories, activeAccounts, merchantHistory, categoryUsageCount, currency]);

  const toggleSplit = useCallback(() => {
    if (!isSplit) {
      const amt = expAmount || '0';
      const initial: SplitItem[] = [
        { id: nextSplitId(), amount: amt, categoryId: expCategoryId },
        { id: nextSplitId(), amount: '', categoryId: '' },
      ];
      setSplitItems(initial);
      setIsSplit(true);
    } else {
      setIsSplit(false);
      setSplitItems([]);
    }
  }, [isSplit, expAmount, expCategoryId]);

  const addSplitItem = useCallback(() => {
    setSplitItems((prev) => [...prev, { id: nextSplitId(), amount: '', categoryId: '' }]);
  }, []);

  const updateSplitItem = useCallback((id: string, field: 'amount' | 'categoryId', value: string) => {
    setSplitItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }, []);

  const removeSplitItem = useCallback((id: string) => {
    setSplitItems((prev) => (prev.length <= 2 ? prev : prev.filter((item) => item.id !== id)));
  }, []);

  const splitTotal = useMemo(() => {
    return splitItems.reduce((sum, item) => {
      const val = parseFloat(item.amount);
      return sum + (isNaN(val) ? 0 : toCents(val, currency));
    }, 0);
  }, [splitItems, currency]);

  const expAmountCents = useMemo(() => {
    const val = parseFloat(expAmount);
    return isNaN(val) ? 0 : toCents(val, currency);
  }, [expAmount, currency]);

  const checkBudgetAndSave = useCallback(
    (amountCents: number, categoryId: string, onContinue: () => void) => {
      const budget = useStore.getState().getBudgetForCategory(categoryId, getCurrentMonth());
      if (!budget) return onContinue();

      const spent = useStore.getState().getSpentForCategory(categoryId, getCurrentMonth());
      if (spent + amountCents > budget.monthlyLimit) {
        const overBy = spent + amountCents - budget.monthlyLimit;
        const catName = expenseCategories.find((c) => c.id === categoryId)?.name || 'this category';
        Alert.alert(
          'Over Budget',
          `This expense will put ${catName} over budget by ${formatCurrency(overBy, currency)}. Continue?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Save', onPress: onContinue },
          ],
        );
      } else {
        onContinue();
      }
    },
    [expenseCategories, currency],
  );

  const checkAccountAndSave = useCallback(
    (accountId: string, amountCents: number, onContinue: () => void) => {
      const account = activeAccounts.find((a) => a.id === accountId);
      if (!account) return onContinue();

      if (account.type === 'credit-card') {
        if (account.creditLimit > 0 && account.balance + amountCents > account.creditLimit) {
          const overBy = account.balance + amountCents - account.creditLimit;
          Alert.alert(
            'Credit Limit',
            `This will exceed your credit limit by ${formatCurrency(overBy, currency)}. Continue?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Save', onPress: onContinue },
            ],
          );
          return;
        }
      } else {
        if (account.balance - amountCents < 0) {
          const deficit = amountCents - account.balance;
          Alert.alert(
            'Overdraft Warning',
            `This will overdraw your account. Balance will be -${formatCurrency(deficit, currency)}. Continue?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Save', onPress: onContinue },
            ],
          );
          return;
        }
      }
      onContinue();
    },
    [activeAccounts, currency],
  );

  const saveExpense = useCallback(() => {
    const amountVal = parseFloat(expAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!expAccountId) {
      Alert.alert('Missing Account', 'Please select an account.');
      return;
    }

    const amountCents = toCents(amountVal, currency);

    if (isSplit) {
      const hasEmptyCategory = splitItems.some((si) => !si.categoryId);
      if (hasEmptyCategory) {
        Alert.alert('Missing Category', 'Each split item needs a category.');
        return;
      }
      const hasEmptyAmount = splitItems.some((si) => {
        const v = parseFloat(si.amount);
        return isNaN(v) || v <= 0;
      });
      if (hasEmptyAmount) {
        Alert.alert('Missing Amount', 'Each split item needs an amount greater than zero.');
        return;
      }
      if (splitTotal !== amountCents) {
        Alert.alert(
          'Split Mismatch',
          `Split items total ${formatCurrency(splitTotal, currency)} but transaction is ${formatCurrency(amountCents, currency)}.`,
        );
        return;
      }
    } else {
      if (!expCategoryId) {
        Alert.alert('Missing Category', 'Please select a category.');
        return;
      }
    }

    const lineItems = isSplit
      ? splitItems.map((si) => ({
          amount: toCents(parseFloat(si.amount), currency),
          categoryId: si.categoryId,
        }))
      : [{ amount: amountCents, categoryId: expCategoryId }];

    const primaryCategoryId = isSplit ? splitItems[0].categoryId : expCategoryId;
    const primaryAmount = isSplit ? toCents(parseFloat(splitItems[0].amount), currency) : amountCents;

    const doSave = () => {
      createTransaction({
        amount: amountCents,
        date: expDate,
        type: 'expense',
        note: expNote,
        merchant: expMerchant,
        sourceAccountId: expAccountId,
        destinationAccountId: null,
        lineItems,
      });
      flashSaved();
      resetExpense();
    };

    checkBudgetAndSave(primaryAmount, primaryCategoryId, () => {
      checkAccountAndSave(expAccountId, amountCents, doSave);
    });
  }, [
    expAmount, expAccountId, expCategoryId, expDate, expMerchant, expNote,
    isSplit, splitItems, splitTotal, currency, createTransaction,
    flashSaved, resetExpense, checkBudgetAndSave, checkAccountAndSave,
  ]);

  const saveIncome = useCallback(() => {
    const amountVal = parseFloat(incAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!incAccountId) {
      Alert.alert('Missing Account', 'Please select a destination account.');
      return;
    }
    if (!incCategoryId) {
      Alert.alert('Missing Category', 'Please select a category.');
      return;
    }

    const amountCents = toCents(amountVal, currency);
    createTransaction({
      amount: amountCents,
      date: incDate,
      type: 'income',
      note: incNote,
      merchant: incSource,
      sourceAccountId: null,
      destinationAccountId: incAccountId,
      lineItems: [{ amount: amountCents, categoryId: incCategoryId }],
    });
    flashSaved();
    resetIncome();
  }, [incAmount, incAccountId, incCategoryId, incDate, incSource, incNote, currency, createTransaction, flashSaved, resetIncome]);

  const saveTransfer = useCallback(() => {
    const amountVal = parseFloat(xfrAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Missing Amount', 'Please enter an amount greater than zero.');
      return;
    }
    if (!xfrFromId) {
      Alert.alert('Missing Account', 'Please select a source account.');
      return;
    }
    if (!xfrToId) {
      Alert.alert('Missing Account', 'Please select a destination account.');
      return;
    }
    if (xfrFromId === xfrToId) {
      Alert.alert('Same Account', 'Source and destination accounts must be different.');
      return;
    }

    const amountCents = toCents(amountVal, currency);

    const doSave = () => {
      createTransaction({
        amount: amountCents,
        date: xfrDate,
        type: 'transfer',
        note: xfrNote,
        merchant: '',
        sourceAccountId: xfrFromId,
        destinationAccountId: xfrToId,
        lineItems: [],
      });
      flashSaved();
      resetTransfer();
    };

    checkAccountAndSave(xfrFromId, amountCents, doSave);
  }, [xfrAmount, xfrFromId, xfrToId, xfrDate, xfrNote, currency, createTransaction, flashSaved, resetTransfer, checkAccountAndSave]);

  const getAccountName = useCallback(
    (id: string) => activeAccounts.find((a) => a.id === id)?.name || 'Select account',
    [activeAccounts],
  );

  const getCategoryName = useCallback(
    (id: string, type: 'expense' | 'income') => {
      const list = type === 'expense' ? expenseCategories : incomeCategories;
      return list.find((c) => c.id === id)?.name || 'Select category';
    },
    [expenseCategories, incomeCategories],
  );

  const getCategoryInfo = useCallback(
    (id: string) => {
      const cat = [...expenseCategories, ...incomeCategories].find((c) => c.id === id);
      return cat ? { icon: cat.icon, color: cat.color } : null;
    },
    [expenseCategories, incomeCategories],
  );

  const accent = TAB_ACCENT[activeTab];

  const renderAmountInput = (value: string, onChange: (v: string) => void, autoFocus?: boolean) => (
    <View style={s.amountContainer}>
      <Text style={[s.amountSymbol, { color: accent }]}>{currencySymbol}</Text>
      <TextInput
        style={[s.amountInput, { color: accent }]}
        value={value}
        onChangeText={onChange}
        placeholder="0"
        placeholderTextColor={accent + '40'}
        keyboardType="decimal-pad"
        autoFocus={autoFocus}
        returnKeyType="done"
        maxLength={12}
      />
    </View>
  );

  const renderDropdown = (
    label: string,
    displayValue: string,
    iconName: string,
    onPress: () => void,
    catInfo?: { icon: string; color: string } | null,
  ) => (
    <TouchableOpacity style={s.field} onPress={onPress} activeOpacity={0.6}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: (catInfo?.color || '#8E8E93') + '15' }]}>
          <Icon name={catInfo?.icon || iconName} size={18} color={catInfo?.color || '#8E8E93'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <Text
            style={[
              s.fieldValue,
              displayValue.startsWith('Select') && { color: '#C7C7CC' },
            ]}
            numberOfLines={1}
          >
            {displayValue}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color="#C7C7CC" />
      </View>
    </TouchableOpacity>
  );

  const renderDateField = (dateStr: string) => (
    <View style={s.field}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: '#FF950015' }]}>
          <Icon name="calendar-outline" size={18} color="#FF9500" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>Date</Text>
          <Text style={s.fieldValue}>{formatDisplayDate(dateStr)}</Text>
        </View>
      </View>
    </View>
  );

  const renderTextInput = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    iconName: string,
    iconColor: string,
    placeholder: string,
    extra?: React.ReactNode,
  ) => (
    <View style={s.field}>
      <View style={s.fieldRow}>
        <View style={[s.fieldIcon, { backgroundColor: iconColor + '15' }]}>
          <Icon name={iconName} size={18} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <TextInput
            style={s.fieldTextInput}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor="#C7C7CC"
            autoCorrect={false}
          />
        </View>
      </View>
      {extra}
    </View>
  );

  const renderExpenseTab = () => (
    <>
      <View style={s.shorthandWrap}>
        <Icon name="flash-outline" size={18} color="#8E8E93" style={{ marginRight: 10 }} />
        <TextInput
          style={s.shorthandInput}
          value={shorthandInput}
          onChangeText={setShorthandInput}
          placeholder='$45 groceries at Walmart'
          placeholderTextColor="#C7C7CC"
          returnKeyType="go"
          onSubmitEditing={handleShorthand}
          autoCorrect={false}
        />
      </View>

      {renderAmountInput(expAmount, setExpAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'Account',
          getAccountName(expAccountId),
          'wallet-outline',
          () => openPicker('Select Account', accountOptions, expAccountId, setExpAccountId),
        )}

        <View style={s.separator} />

        {renderDropdown(
          'Category',
          getCategoryName(expCategoryId, 'expense'),
          'grid-outline',
          () => openPicker('Select Category', expenseCatOptions, expCategoryId, setExpCategoryId),
          getCategoryInfo(expCategoryId),
        )}

        <View style={s.separator} />
        {renderDateField(expDate)}

        <View style={s.separator} />

        <View style={s.field}>
          <View style={s.fieldRow}>
            <View style={[s.fieldIcon, { backgroundColor: '#AF52DE15' }]}>
              <Icon name="storefront-outline" size={18} color="#AF52DE" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.fieldLabel}>Merchant</Text>
              <TextInput
                style={s.fieldTextInput}
                value={expMerchant}
                onChangeText={(val) => {
                  setExpMerchant(val);
                  setShowMerchantSuggestions(true);
                }}
                placeholder="e.g. Walmart"
                placeholderTextColor="#C7C7CC"
                autoCorrect={false}
                onBlur={() => setTimeout(() => setShowMerchantSuggestions(false), 200)}
              />
            </View>
          </View>
          {showMerchantSuggestions && filteredMerchants.length > 0 && (
            <View style={s.suggestionsWrap}>
              {filteredMerchants.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={s.suggestionItem}
                  onPress={() => {
                    setExpMerchant(m);
                    setShowMerchantSuggestions(false);
                  }}
                >
                  <Icon name="time-outline" size={14} color="#8E8E93" style={{ marginRight: 8 }} />
                  <Text style={s.suggestionText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={s.separator} />

        {renderTextInput('Note', expNote, setExpNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <TouchableOpacity
        style={[s.splitToggle, isSplit && { backgroundColor: accent + '12', borderColor: accent + '30' }]}
        onPress={toggleSplit}
        activeOpacity={0.6}
      >
        <Icon name={isSplit ? 'git-branch' : 'git-branch-outline'} size={20} color={isSplit ? accent : '#8E8E93'} />
        <Text style={[s.splitToggleText, isSplit && { color: accent }]}>
          {isSplit ? 'Split Active' : 'Split Transaction'}
        </Text>
        {isSplit && (
          <View style={[s.splitBadge, { backgroundColor: accent }]}>
            <Text style={s.splitBadgeText}>{splitItems.length}</Text>
          </View>
        )}
      </TouchableOpacity>

      {isSplit && (
        <View style={s.splitCard}>
          <View style={s.splitHeader}>
            <Text style={s.splitHeaderLabel}>Total</Text>
            <Text style={s.splitHeaderAmount}>{formatCurrency(expAmountCents, currency)}</Text>
          </View>

          {splitItems.map((item, index) => {
            const catInfo = getCategoryInfo(item.categoryId);
            return (
              <View key={item.id} style={s.splitRow}>
                <View style={s.splitRowHeader}>
                  <Text style={s.splitRowIndex}>{index + 1}</Text>
                  {splitItems.length > 2 && (
                    <TouchableOpacity onPress={() => removeSplitItem(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Icon name="close-circle" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                  )}
                </View>
                <View style={s.splitRowFields}>
                  <View style={s.splitAmountWrap}>
                    <Text style={s.splitAmountSymbol}>{currencySymbol}</Text>
                    <TextInput
                      style={s.splitAmountInput}
                      value={item.amount}
                      onChangeText={(val) => updateSplitItem(item.id, 'amount', val)}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor="#C7C7CC"
                    />
                  </View>
                  <TouchableOpacity
                    style={s.splitCategoryBtn}
                    onPress={() =>
                      openPicker('Category', expenseCatOptions, item.categoryId, (id) =>
                        updateSplitItem(item.id, 'categoryId', id),
                      )
                    }
                    activeOpacity={0.6}
                  >
                    {catInfo && (
                      <View style={[s.splitCatDot, { backgroundColor: catInfo.color }]} />
                    )}
                    <Text
                      style={[s.splitCategoryText, !item.categoryId && { color: '#C7C7CC' }]}
                      numberOfLines={1}
                    >
                      {getCategoryName(item.categoryId, 'expense')}
                    </Text>
                    <Icon name="chevron-down" size={14} color="#C7C7CC" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <TouchableOpacity style={s.addSplitBtn} onPress={addSplitItem} activeOpacity={0.6}>
            <Icon name="add-circle-outline" size={20} color="#007AFF" />
            <Text style={s.addSplitText}>Add line item</Text>
          </TouchableOpacity>

          <View style={s.splitFooter}>
            <Text style={s.splitFooterLabel}>Allocated</Text>
            <Text
              style={[
                s.splitFooterAmount,
                splitTotal === expAmountCents ? { color: '#34C759' } : { color: '#FF3B30' },
              ]}
            >
              {formatCurrency(splitTotal, currency)}
            </Text>
          </View>
          {splitTotal !== expAmountCents && (
            <Text style={s.splitDiff}>
              {splitTotal < expAmountCents
                ? `${formatCurrency(expAmountCents - splitTotal, currency)} remaining`
                : `${formatCurrency(splitTotal - expAmountCents, currency)} over`}
            </Text>
          )}
        </View>
      )}

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveExpense}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.saveAnotherBtn, { borderColor: accent }]}
          onPress={saveExpense}
          activeOpacity={0.7}
        >
          <Icon name="add-circle-outline" size={20} color={accent} />
          <Text style={[s.saveAnotherText, { color: accent }]}>Save & Add Another</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderIncomeTab = () => (
    <>
      {renderAmountInput(incAmount, setIncAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'Destination Account',
          getAccountName(incAccountId),
          'wallet-outline',
          () => openPicker('Select Account', accountOptions, incAccountId, setIncAccountId),
        )}

        <View style={s.separator} />

        {renderDropdown(
          'Category',
          getCategoryName(incCategoryId, 'income'),
          'grid-outline',
          () => openPicker('Select Category', incomeCatOptions, incCategoryId, setIncCategoryId),
          getCategoryInfo(incCategoryId),
        )}

        <View style={s.separator} />
        {renderDateField(incDate)}

        <View style={s.separator} />

        {renderTextInput('Source', incSource, setIncSource, 'business-outline', '#34C759', 'e.g. Employer Inc.')}

        <View style={s.separator} />

        {renderTextInput('Note', incNote, setIncNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveIncome}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderTransferTab = () => (
    <>
      {renderAmountInput(xfrAmount, setXfrAmount, true)}

      <View style={s.card}>
        {renderDropdown(
          'From Account',
          getAccountName(xfrFromId),
          'arrow-up-circle-outline',
          () => openPicker('From Account', accountOptions, xfrFromId, setXfrFromId),
        )}

        <View style={s.transferArrowWrap}>
          <View style={s.transferArrowLine} />
          <View style={[s.transferArrowCircle, { backgroundColor: accent }]}>
            <Icon name="arrow-down" size={16} color="#FFFFFF" />
          </View>
          <View style={s.transferArrowLine} />
        </View>

        {renderDropdown(
          'To Account',
          getAccountName(xfrToId),
          'arrow-down-circle-outline',
          () => openPicker(
            'To Account',
            accountOptions.filter((a) => a.id !== xfrFromId),
            xfrToId,
            setXfrToId,
          ),
        )}

        <View style={s.separator} />
        {renderDateField(xfrDate)}

        <View style={s.separator} />

        {renderTextInput('Note', xfrNote, setXfrNote, 'create-outline', '#007AFF', 'Optional note')}
      </View>

      <View style={s.actionRow}>
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: accent }]}
          onPress={saveTransfer}
          activeOpacity={0.7}
        >
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={s.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.segmentWrap}>
            {TAB_CONFIG.map((tab) => {
              const active = activeTab === tab.key;
              const tabColor = TAB_ACCENT[tab.key];
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    s.segment,
                    active && { backgroundColor: tabColor + '14', borderColor: tabColor + '40' },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.6}
                >
                  <Icon
                    name={tab.icon}
                    size={18}
                    color={active ? tabColor : '#8E8E93'}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[s.segmentText, active && { color: tabColor, fontWeight: '700' }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {activeTab === 'expense' && renderExpenseTab()}
          {activeTab === 'income' && renderIncomeTab()}
          {activeTab === 'transfer' && renderTransferTab()}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={modalVisible}
        title={modalTitle}
        options={modalOptions}
        selectedId={modalSelectedId}
        onSelect={modalOnSelect}
        onClose={() => setModalVisible(false)}
      />

      {showSaved && (
        <Animated.View style={[s.toast, { opacity: savedOpacity }]} pointerEvents="none">
          <Icon name="checkmark-circle" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={s.toastText}>Saved!</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },

  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  amountSymbol: {
    fontSize: 32,
    fontWeight: '300',
    marginRight: 4,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '700',
    minWidth: 80,
    textAlign: 'center',
    letterSpacing: -1,
    padding: 0,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
    marginLeft: 64,
  },

  field: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  fieldTextInput: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    padding: 0,
    margin: 0,
  },

  suggestionsWrap: {
    marginLeft: 48,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
    paddingTop: 6,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  suggestionText: {
    fontSize: 15,
    color: '#3A3A3C',
  },

  shorthandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  shorthandInput: {
    flex: 1,
    fontSize: 15,
    color: '#1C1C1E',
    padding: 0,
  },

  splitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
    marginBottom: 14,
  },
  splitToggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 8,
  },
  splitBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  splitBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  splitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
  },
  splitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  splitHeaderLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  splitHeaderAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
  },

  splitRow: {
    marginBottom: 12,
    backgroundColor: '#F9F9FB',
    borderRadius: 10,
    padding: 12,
  },
  splitRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  splitRowIndex: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
  },
  splitRowFields: {
    flexDirection: 'row',
    gap: 10,
  },
  splitAmountWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  splitAmountSymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
    marginRight: 4,
  },
  splitAmountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    paddingVertical: 8,
  },
  splitCategoryBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  splitCatDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  splitCategoryText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
  },

  addSplitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 2,
    marginBottom: 12,
  },
  addSplitText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 6,
  },

  splitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
  },
  splitFooterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  splitFooterAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  splitDiff: {
    textAlign: 'right',
    fontSize: 13,
    color: '#FF3B30',
    fontWeight: '500',
    marginTop: 4,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  saveBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  saveAnotherBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
  },
  saveAnotherText: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 6,
  },

  transferArrowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  transferArrowLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
  },
  transferArrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },

  toast: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  toastText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
```

### src/screens/Analytics/AnalyticsScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Modal, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { getCurrentMonth, getStartOfMonth, getEndOfMonth, getNMonthsAgo, getMonthFromDate, getMonthsInRange, formatDisplayDate } from '../../utils/dates';
import { CurrencyCode, Transaction, Category, Account } from '../../types';

type AnalyticsTab = 'category' | 'income-expense' | 'trends' | 'account';
type TimePeriodKey = 'this-month' | 'last-month' | 'last-3' | 'last-6' | 'last-12';

const TABS: { key: AnalyticsTab; label: string; icon: string }[] = [
  { key: 'category', label: 'Categories', icon: 'grid-outline' },
  { key: 'income-expense', label: 'Inc vs Exp', icon: 'swap-vertical-outline' },
  { key: 'trends', label: 'Trends', icon: 'trending-up-outline' },
  { key: 'account', label: 'Accounts', icon: 'wallet-outline' },
];

const TIME_PERIODS: { key: TimePeriodKey; label: string; months: number }[] = [
  { key: 'this-month', label: 'This Month', months: 0 },
  { key: 'last-month', label: 'Last Month', months: 1 },
  { key: 'last-3', label: '3 Months', months: 3 },
  { key: 'last-6', label: '6 Months', months: 6 },
  { key: 'last-12', label: '12 Months', months: 12 },
];

function formatMonthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[m - 1]} ${year}`;
}

function formatMonthShort(month: string): string {
  const [, m] = month.split('-').map(Number);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return monthNames[m - 1];
}

function getDateRangeForPeriod(periodKey: TimePeriodKey): { start: string; end: string } {
  const currentMonth = getCurrentMonth();
  if (periodKey === 'this-month') {
    return { start: getStartOfMonth(currentMonth), end: getEndOfMonth(currentMonth) };
  }
  if (periodKey === 'last-month') {
    const lastMonth = getNMonthsAgo(1);
    return { start: getStartOfMonth(lastMonth), end: getEndOfMonth(lastMonth) };
  }
  const monthsBack = periodKey === 'last-3' ? 2 : periodKey === 'last-6' ? 5 : 11;
  const startMonth = getNMonthsAgo(monthsBack);
  return { start: getStartOfMonth(startMonth), end: getEndOfMonth(currentMonth) };
}

export default function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('category');
  const [timePeriod, setTimePeriod] = useState<TimePeriodKey>('this-month');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountPickerVisible, setAccountPickerVisible] = useState(false);

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);
  const allAccounts = useStore((s) => s.accounts);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const activeAccounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              activeOpacity={0.7}
              onPress={() => setActiveTab(tab.key)}
            >
              <Icon
                name={tab.icon}
                size={16}
                color={isActive ? '#FFFFFF' : '#8E8E93'}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'category' && (
          <SpendingByCategory
            transactions={transactions}
            categories={expenseCategories}
            currency={currency}
            timePeriod={timePeriod}
            onTimePeriodChange={setTimePeriod}
          />
        )}
        {activeTab === 'income-expense' && (
          <IncomeVsExpenses
            transactions={transactions}
            currency={currency}
          />
        )}
        {activeTab === 'trends' && (
          <SpendingTrends
            transactions={transactions}
            currency={currency}
          />
        )}
        {activeTab === 'account' && (
          <PerAccountBreakdown
            transactions={transactions}
            accounts={allAccounts}
            activeAccounts={activeAccounts}
            currency={currency}
            selectedAccountId={selectedAccountId}
            onSelectAccount={setSelectedAccountId}
            pickerVisible={accountPickerVisible}
            onTogglePicker={setAccountPickerVisible}
          />
        )}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TimePeriodSelector({
  selected,
  onChange,
}: {
  selected: TimePeriodKey;
  onChange: (key: TimePeriodKey) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.periodRow}
    >
      {TIME_PERIODS.map((period) => {
        const isActive = selected === period.key;
        return (
          <TouchableOpacity
            key={period.key}
            style={[styles.periodPill, isActive && styles.periodPillActive]}
            activeOpacity={0.7}
            onPress={() => onChange(period.key)}
          >
            <Text style={[styles.periodText, isActive && styles.periodTextActive]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function HorizontalBar({
  label,
  amount,
  maxAmount,
  color,
  currency: curr,
  percentage,
  icon,
}: {
  label: string;
  amount: number;
  maxAmount: number;
  color: string;
  currency: CurrencyCode;
  percentage?: number;
  icon?: string;
}) {
  const widthPct = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
  return (
    <View style={styles.barRow}>
      <View style={styles.barLabelRow}>
        {icon && (
          <View style={[styles.barIcon, { backgroundColor: `${color}18` }]}>
            <Icon name={icon} size={14} color={color} />
          </View>
        )}
        <Text style={styles.barLabel} numberOfLines={1}>{label}</Text>
        {percentage !== undefined && (
          <Text style={styles.barPercent}>{percentage.toFixed(1)}%</Text>
        )}
      </View>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${Math.max(widthPct, 2)}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.barAmount}>{formatCurrency(amount, curr)}</Text>
    </View>
  );
}

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIconWrap}>
        <Icon name={icon} size={36} color="#C7C7CC" />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

function SpendingByCategory({
  transactions,
  categories,
  currency: curr,
  timePeriod,
  onTimePeriodChange,
}: {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyCode;
  timePeriod: TimePeriodKey;
  onTimePeriodChange: (key: TimePeriodKey) => void;
}) {
  const data = useMemo(() => {
    const { start, end } = getDateRangeForPeriod(timePeriod);
    const filtered = transactions.filter(
      (tx) => tx.type === 'expense' && tx.date >= start && tx.date <= end
    );

    const categoryTotals: Record<string, number> = {};
    for (const tx of filtered) {
      for (const li of tx.lineItems) {
        categoryTotals[li.categoryId] = (categoryTotals[li.categoryId] || 0) + li.amount;
      }
    }

    const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

    const items = Object.entries(categoryTotals)
      .map(([categoryId, amount]) => {
        const cat = useStore.getState().getCategoryById(categoryId);
        return {
          categoryId,
          name: cat?.name || 'Unknown',
          color: cat?.color || '#8E8E93',
          icon: cat?.icon || 'help-circle-outline',
          amount,
          percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return { items, totalSpent };
  }, [transactions, timePeriod]);

  const maxAmount = data.items.length > 0 ? data.items[0].amount : 0;

  return (
    <View>
      <TimePeriodSelector selected={timePeriod} onChange={onTimePeriodChange} />

      <View style={styles.summaryCard}>
        <View style={styles.summaryIconRow}>
          <View style={styles.summaryIconCircle}>
            <Icon name="pie-chart-outline" size={18} color="#007AFF" />
          </View>
          <Text style={styles.summaryLabel}>Total Spending</Text>
        </View>
        <Text style={styles.summaryValue}>
          {curr ? formatCurrency(data.totalSpent, curr) : '--'}
        </Text>
        <View style={styles.summaryAccent} />
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>By Category</Text>
        {data.items.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="No expenses"
            subtitle="No expense transactions found for this period"
          />
        ) : (
          data.items.map((item) => (
            <HorizontalBar
              key={item.categoryId}
              label={item.name}
              amount={item.amount}
              maxAmount={maxAmount}
              color={item.color}
              currency={curr}
              percentage={item.percentage}
              icon={item.icon}
            />
          ))
        )}
      </View>
    </View>
  );
}

function IncomeVsExpenses({
  transactions,
  currency: curr,
}: {
  transactions: Transaction[];
  currency: CurrencyCode;
}) {
  const data = useMemo(() => {
    const currentMonth = getCurrentMonth();
    const startMonth = getNMonthsAgo(11);
    const months = getMonthsInRange(startMonth, currentMonth);

    return months.map((month) => {
      const start = getStartOfMonth(month);
      const end = getEndOfMonth(month);
      const monthTxs = transactions.filter(
        (tx) => tx.type !== 'transfer' && tx.date >= start && tx.date <= end
      );

      let income = 0;
      let expenses = 0;
      for (const tx of monthTxs) {
        if (tx.type === 'income') income += tx.amount;
        if (tx.type === 'expense') expenses += tx.amount;
      }

      return { month, income, expenses, net: income - expenses };
    });
  }, [transactions]);

  const maxVal = Math.max(...data.map((d) => Math.max(d.income, d.expenses)), 1);
  const totalIncome = data.reduce((s, d) => s + d.income, 0);
  const totalExpenses = data.reduce((s, d) => s + d.expenses, 0);
  const totalNet = totalIncome - totalExpenses;

  return (
    <View>
      <View style={styles.summaryRow}>
        <View style={[styles.miniSummary, { borderLeftColor: '#34C759' }]}>
          <Text style={styles.miniLabel}>Total Income</Text>
          <Text style={[styles.miniValue, { color: '#34C759' }]}>
            {curr ? formatCurrency(totalIncome, curr) : '--'}
          </Text>
        </View>
        <View style={[styles.miniSummary, { borderLeftColor: '#FF3B30' }]}>
          <Text style={styles.miniLabel}>Total Expenses</Text>
          <Text style={[styles.miniValue, { color: '#FF3B30' }]}>
            {curr ? formatCurrency(totalExpenses, curr) : '--'}
          </Text>
        </View>
      </View>

      <View style={styles.netBanner}>
        <Icon
          name={totalNet >= 0 ? 'trending-up' : 'trending-down'}
          size={20}
          color={totalNet >= 0 ? '#34C759' : '#FF3B30'}
        />
        <Text style={styles.netBannerLabel}>Net (12 months)</Text>
        <Text style={[styles.netBannerValue, { color: totalNet >= 0 ? '#34C759' : '#FF3B30' }]}>
          {curr ? formatCurrency(Math.abs(totalNet), curr) : '--'}
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Monthly Breakdown</Text>
        {data.length === 0 ? (
          <EmptyState
            icon="bar-chart-outline"
            title="No data"
            subtitle="No transactions found in the last 12 months"
          />
        ) : (
          data.map((item) => {
            const incWidth = maxVal > 0 ? (item.income / maxVal) * 100 : 0;
            const expWidth = maxVal > 0 ? (item.expenses / maxVal) * 100 : 0;
            return (
              <View key={item.month} style={styles.monthRow}>
                <Text style={styles.monthLabel}>{formatMonthShort(item.month)}</Text>
                <View style={styles.monthBars}>
                  <View style={styles.dualBarWrap}>
                    <View style={styles.barTrackSmall}>
                      <View
                        style={[
                          styles.barFillSmall,
                          { width: `${Math.max(incWidth, 1)}%`, backgroundColor: '#34C759' },
                        ]}
                      />
                    </View>
                    <View style={styles.barTrackSmall}>
                      <View
                        style={[
                          styles.barFillSmall,
                          { width: `${Math.max(expWidth, 1)}%`, backgroundColor: '#FF3B30' },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.monthAmounts}>
                    <Text style={styles.monthAmountGreen}>
                      {curr ? formatCurrency(item.income, curr) : '--'}
                    </Text>
                    <Text style={styles.monthAmountRed}>
                      {curr ? formatCurrency(item.expenses, curr) : '--'}
                    </Text>
                  </View>
                </View>
                <View style={styles.monthNetWrap}>
                  <Text
                    style={[
                      styles.monthNet,
                      { color: item.net >= 0 ? '#34C759' : '#FF3B30' },
                    ]}
                  >
                    {item.net >= 0 ? '+' : ''}{curr ? formatCurrency(item.net, curr) : '--'}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

function SpendingTrends({
  transactions,
  currency: curr,
}: {
  transactions: Transaction[];
  currency: CurrencyCode;
}) {
  const data = useMemo(() => {
    const currentMonth = getCurrentMonth();
    const startMonth = getNMonthsAgo(11);
    const months = getMonthsInRange(startMonth, currentMonth);

    return months.map((month) => {
      const start = getStartOfMonth(month);
      const end = getEndOfMonth(month);
      let total = 0;
      for (const tx of transactions) {
        if (tx.type === 'expense' && tx.date >= start && tx.date <= end) {
          total += tx.amount;
        }
      }
      return { month, amount: total };
    });
  }, [transactions]);

  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const current = data.length > 0 ? data[data.length - 1] : null;
  const previous = data.length > 1 ? data[data.length - 2] : null;

  let changePercent = 0;
  let changeDirection: 'up' | 'down' | 'stable' = 'stable';
  if (current && previous && previous.amount > 0) {
    changePercent = ((current.amount - previous.amount) / previous.amount) * 100;
    if (changePercent > 5) changeDirection = 'up';
    else if (changePercent < -5) changeDirection = 'down';
  }

  const trendIcon = changeDirection === 'up' ? 'arrow-up' : changeDirection === 'down' ? 'arrow-down' : 'remove';
  const trendColor = changeDirection === 'up' ? '#FF3B30' : changeDirection === 'down' ? '#34C759' : '#8E8E93';
  const trendLabel = changeDirection === 'up' ? 'Spending up' : changeDirection === 'down' ? 'Spending down' : 'Spending stable';

  return (
    <View>
      {current && previous && (
        <View style={styles.trendHeader}>
          <View style={[styles.trendIndicator, { backgroundColor: `${trendColor}14` }]}>
            <Icon name={trendIcon} size={18} color={trendColor} />
          </View>
          <View style={styles.trendInfo}>
            <Text style={[styles.trendDirection, { color: trendColor }]}>
              {trendLabel}
            </Text>
            <Text style={styles.trendDetail}>
              {changeDirection !== 'stable'
                ? `${Math.abs(changePercent).toFixed(1)}% vs last month`
                : 'Within 5% of last month'}
            </Text>
          </View>
        </View>
      )}

      {current && previous && (
        <View style={styles.comparisonRow}>
          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>This Month</Text>
            <Text style={styles.comparisonValue}>
              {curr ? formatCurrency(current.amount, curr) : '--'}
            </Text>
          </View>
          <View style={styles.comparisonDivider} />
          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>Last Month</Text>
            <Text style={styles.comparisonValue}>
              {curr ? formatCurrency(previous.amount, curr) : '--'}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Monthly Spending</Text>
        {data.every((d) => d.amount === 0) ? (
          <EmptyState
            icon="trending-up-outline"
            title="No spending data"
            subtitle="Start tracking expenses to see trends"
          />
        ) : (
          data.map((item, index) => {
            const prevItem = index > 0 ? data[index - 1] : null;
            let itemChange: 'up' | 'down' | 'stable' | null = null;
            if (prevItem && prevItem.amount > 0) {
              const pct = ((item.amount - prevItem.amount) / prevItem.amount) * 100;
              if (pct > 5) itemChange = 'up';
              else if (pct < -5) itemChange = 'down';
              else itemChange = 'stable';
            }
            const widthPct = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;

            return (
              <View key={item.month} style={styles.trendRow}>
                <View style={styles.trendRowLeft}>
                  <Text style={styles.trendMonth}>{formatMonthLabel(item.month)}</Text>
                  {itemChange && (
                    <Icon
                      name={
                        itemChange === 'up'
                          ? 'caret-up'
                          : itemChange === 'down'
                          ? 'caret-down'
                          : 'remove-outline'
                      }
                      size={12}
                      color={
                        itemChange === 'up'
                          ? '#FF3B30'
                          : itemChange === 'down'
                          ? '#34C759'
                          : '#C7C7CC'
                      }
                    />
                  )}
                </View>
                <View style={styles.trendBarArea}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(widthPct, 2)}%`,
                          backgroundColor: item.amount > 0 ? '#FF9500' : '#E5E5EA',
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.trendAmount}>
                  {curr ? formatCurrency(item.amount, curr) : '--'}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

function PerAccountBreakdown({
  transactions,
  accounts,
  activeAccounts,
  currency: curr,
  selectedAccountId,
  onSelectAccount,
  pickerVisible,
  onTogglePicker,
}: {
  transactions: Transaction[];
  accounts: Account[];
  activeAccounts: Account[];
  currency: CurrencyCode;
  selectedAccountId: string | null;
  onSelectAccount: (id: string | null) => void;
  pickerVisible: boolean;
  onTogglePicker: (v: boolean) => void;
}) {
  const selectedAccount = selectedAccountId
    ? accounts.find((a) => a.id === selectedAccountId)
    : null;

  const { accountTxs, inflows, outflows, netChange } = useMemo(() => {
    if (!selectedAccountId) {
      return { accountTxs: [] as Transaction[], inflows: 0, outflows: 0, netChange: 0 };
    }

    const filtered = transactions
      .filter(
        (tx) =>
          tx.sourceAccountId === selectedAccountId ||
          tx.destinationAccountId === selectedAccountId
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

    let inf = 0;
    let outf = 0;
    for (const tx of filtered) {
      if (tx.type === 'income' && tx.destinationAccountId === selectedAccountId) {
        inf += tx.amount;
      } else if (tx.type === 'expense' && tx.sourceAccountId === selectedAccountId) {
        outf += tx.amount;
      } else if (tx.type === 'transfer') {
        if (tx.destinationAccountId === selectedAccountId) inf += tx.amount;
        if (tx.sourceAccountId === selectedAccountId) outf += tx.amount;
      }
    }

    return { accountTxs: filtered, inflows: inf, outflows: outf, netChange: inf - outf };
  }, [transactions, selectedAccountId]);

  return (
    <View>
      <TouchableOpacity
        style={styles.accountSelector}
        activeOpacity={0.7}
        onPress={() => onTogglePicker(true)}
      >
        <View style={styles.accountSelectorLeft}>
          <Icon name="wallet-outline" size={20} color="#007AFF" />
          <Text style={styles.accountSelectorText}>
            {selectedAccount ? selectedAccount.name : 'Select an account'}
          </Text>
        </View>
        <Icon name="chevron-down" size={18} color="#8E8E93" />
      </TouchableOpacity>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => onTogglePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => onTogglePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choose Account</Text>
            <FlatList
              data={activeAccounts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalOption,
                    item.id === selectedAccountId && styles.modalOptionSelected,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelectAccount(item.id);
                    onTogglePicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      item.id === selectedAccountId && styles.modalOptionTextSelected,
                    ]}
                  >
                    {item.name}
                  </Text>
                  {item.id === selectedAccountId && (
                    <Icon name="checkmark" size={18} color="#007AFF" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.modalEmptyText}>No active accounts</Text>
              }
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {!selectedAccountId ? (
        <EmptyState
          icon="analytics-outline"
          title="Select an account"
          subtitle="Choose an account above to see its breakdown"
        />
      ) : (
        <>
          <View style={styles.metricsRow}>
            <View style={[styles.metricCard, { borderTopColor: '#34C759' }]}>
              <Icon name="arrow-down-circle-outline" size={20} color="#34C759" />
              <Text style={styles.metricLabel}>Inflows</Text>
              <Text style={[styles.metricValue, { color: '#34C759' }]}>
                {curr ? formatCurrency(inflows, curr) : '--'}
              </Text>
            </View>
            <View style={[styles.metricCard, { borderTopColor: '#FF3B30' }]}>
              <Icon name="arrow-up-circle-outline" size={20} color="#FF3B30" />
              <Text style={styles.metricLabel}>Outflows</Text>
              <Text style={[styles.metricValue, { color: '#FF3B30' }]}>
                {curr ? formatCurrency(outflows, curr) : '--'}
              </Text>
            </View>
            <View style={[styles.metricCard, { borderTopColor: netChange >= 0 ? '#34C759' : '#FF3B30' }]}>
              <Icon
                name={netChange >= 0 ? 'trending-up' : 'trending-down'}
                size={20}
                color={netChange >= 0 ? '#34C759' : '#FF3B30'}
              />
              <Text style={styles.metricLabel}>Net</Text>
              <Text
                style={[
                  styles.metricValue,
                  { color: netChange >= 0 ? '#34C759' : '#FF3B30' },
                ]}
              >
                {curr ? formatCurrency(netChange, curr) : '--'}
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>Transactions</Text>
              <Text style={styles.cardCount}>{accountTxs.length}</Text>
            </View>
            {accountTxs.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title="No transactions"
                subtitle="This account has no transactions yet"
              />
            ) : (
              accountTxs.slice(0, 50).map((tx) => {
                const lineItem = tx.lineItems[0];
                const category = lineItem
                  ? useStore.getState().getCategoryById(lineItem.categoryId)
                  : undefined;
                const isExpense = tx.type === 'expense';
                const isIncome = tx.type === 'income';
                const isTransfer = tx.type === 'transfer';
                const amountColor = isExpense ? '#FF3B30' : isIncome ? '#34C759' : '#007AFF';

                let prefix = '';
                if (isIncome || (isTransfer && tx.destinationAccountId === selectedAccountId)) {
                  prefix = '+';
                } else {
                  prefix = '-';
                }

                return (
                  <View key={tx.id} style={styles.txRow}>
                    <View
                      style={[
                        styles.txIcon,
                        {
                          backgroundColor: category
                            ? `${category.color}18`
                            : isTransfer
                            ? '#007AFF18'
                            : '#F2F2F7',
                        },
                      ]}
                    >
                      <Icon
                        name={
                          isTransfer
                            ? 'swap-horizontal-outline'
                            : category?.icon || 'help-circle-outline'
                        }
                        size={16}
                        color={isTransfer ? '#007AFF' : category?.color || '#8E8E93'}
                      />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={styles.txMerchant} numberOfLines={1}>
                        {tx.merchant || tx.note || category?.name || 'Transaction'}
                      </Text>
                      <Text style={styles.txDate}>{formatDisplayDate(tx.date)}</Text>
                    </View>
                    <Text style={[styles.txAmount, { color: amountColor }]}>
                      {prefix}{curr ? formatCurrency(tx.amount, curr) : '--'}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#E5E5EA',
    borderRadius: 12,
    padding: 3,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  tabItemActive: {
    backgroundColor: '#1C1C1E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  periodRow: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  periodPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  periodPillActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  periodText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  summaryIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(0,122,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  summaryAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FF9500',
  },
  sectionCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  barRow: {
    marginBottom: 14,
  },
  barLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  barIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  barPercent: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  barTrack: {
    height: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3A3A3C',
    fontVariant: ['tabular-nums'],
  },
  emptyCard: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 12,
    marginBottom: 12,
  },
  miniSummary: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  miniValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  netBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  netBannerLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  netBannerValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  monthRow: {
    marginBottom: 16,
  },
  monthLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  monthBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dualBarWrap: {
    flex: 1,
    gap: 4,
  },
  barTrackSmall: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFillSmall: {
    height: '100%',
    borderRadius: 3,
  },
  monthAmounts: {
    width: 90,
    alignItems: 'flex-end',
  },
  monthAmountGreen: {
    fontSize: 11,
    fontWeight: '600',
    color: '#34C759',
    fontVariant: ['tabular-nums'],
  },
  monthAmountRed: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FF3B30',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  monthNetWrap: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  monthNet: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  trendIndicator: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendInfo: {
    flex: 1,
  },
  trendDirection: {
    fontSize: 16,
    fontWeight: '700',
  },
  trendDetail: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  comparisonRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  comparisonItem: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  comparisonDivider: {
    width: 1,
    backgroundColor: '#F2F2F7',
    marginVertical: 12,
  },
  comparisonLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  comparisonValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    fontVariant: ['tabular-nums'],
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  trendRowLeft: {
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendMonth: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  trendBarArea: {
    flex: 1,
  },
  trendAmount: {
    width: 80,
    fontSize: 13,
    fontWeight: '700',
    color: '#3A3A3C',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  accountSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  accountSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accountSelectorText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    paddingBottom: 40,
    paddingHorizontal: 20,
    maxHeight: '60%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E5EA',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  modalOptionSelected: {
    backgroundColor: '#F2F2F7',
    marginHorizontal: -4,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  modalOptionTextSelected: {
    fontWeight: '600',
    color: '#007AFF',
  },
  modalEmptyText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    paddingVertical: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 6,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F2F2F7',
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txMerchant: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  txDate: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 1,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    fontVariant: ['tabular-nums'],
  },
  bottomSpacer: {
    height: 20,
  },
});
```

### src/screens/Budgets/BudgetFormScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FormRouteProp = RouteProp<RootStackParamList, 'BudgetForm'>;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatMonthDisplay(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}

export default function BudgetFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<FormRouteProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();
  const paramCategoryId = route.params?.categoryId;

  const existingRule = useMemo(() => {
    if (!paramCategoryId) return undefined;
    return useStore.getState().getBudgetForCategory(paramCategoryId, currentMonth);
  }, [paramCategoryId, currentMonth]);

  const isEditing = !!existingRule;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    paramCategoryId || null,
  );
  const [amountText, setAmountText] = useState(() => {
    if (existingRule) {
      const val = existingRule.monthlyLimit / 100;
      return val.toString();
    }
    return '';
  });
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const availableCategories = useMemo(() => {
    if (isEditing) return expenseCategories;
    return expenseCategories.filter((cat) => {
      const hasBudget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      return !hasBudget;
    });
  }, [expenseCategories, currentMonth, isEditing]);

  const selectedCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return expenseCategories.find((c) => c.id === selectedCategoryId) || null;
  }, [selectedCategoryId, expenseCategories]);

  const currentSpent = useMemo(() => {
    if (!selectedCategoryId) return 0;
    return useStore.getState().getSpentForCategory(selectedCategoryId, currentMonth);
  }, [selectedCategoryId, currentMonth]);

  const handleSave = () => {
    if (!selectedCategoryId) {
      Alert.alert('Select Category', 'Please choose an expense category for this budget.');
      return;
    }
    const parsed = parseFloat(amountText);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid monthly limit greater than zero.');
      return;
    }

    const limitCents = toCents(parsed, currency);
    useStore.getState().setBudgetRule(selectedCategoryId, limitCents, currentMonth);
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingRule) return;
    Alert.alert(
      'Remove Budget',
      `Remove the budget for ${selectedCategory?.name || 'this category'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteBudgetRule(existingRule.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.pickerItem}
      activeOpacity={0.6}
      onPress={() => {
        setSelectedCategoryId(item.id);
        setShowCategoryPicker(false);
      }}
    >
      <View style={[styles.pickerItemIcon, { backgroundColor: `${item.color}18` }]}>
        <Icon name={item.icon} size={18} color={item.color} />
      </View>
      <Text style={styles.pickerItemText}>{item.name}</Text>
      {selectedCategoryId === item.id && (
        <Icon name="checkmark" size={20} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.monthBadge}>
          <Icon name="calendar-outline" size={14} color="#8E8E93" />
          <Text style={styles.monthBadgeText}>{formatMonthDisplay(currentMonth)}</Text>
        </View>

        <Text style={styles.fieldLabel}>Category</Text>
        <TouchableOpacity
          style={[
            styles.dropdownButton,
            isEditing && styles.dropdownDisabled,
          ]}
          activeOpacity={isEditing ? 1 : 0.7}
          onPress={() => { if (!isEditing) setShowCategoryPicker(true); }}
        >
          {selectedCategory ? (
            <View style={styles.dropdownSelected}>
              <View style={[styles.dropdownIcon, { backgroundColor: `${selectedCategory.color}18` }]}>
                <Icon name={selectedCategory.icon} size={16} color={selectedCategory.color} />
              </View>
              <Text style={styles.dropdownSelectedText}>{selectedCategory.name}</Text>
            </View>
          ) : (
            <Text style={styles.dropdownPlaceholder}>Select a category</Text>
          )}
          {!isEditing && <Icon name="chevron-expand-outline" size={18} color="#C7C7CC" />}
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>Monthly Limit</Text>
        <View style={styles.amountInputWrap}>
          <TextInput
            style={styles.amountInput}
            value={amountText}
            onChangeText={setAmountText}
            placeholder="0.00"
            placeholderTextColor="#C7C7CC"
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>

        {selectedCategoryId && currentSpent > 0 && (
          <View style={styles.spentInfo}>
            <Icon name="information-circle-outline" size={16} color="#8E8E93" />
            <Text style={styles.spentInfoText}>
              Already spent {currency ? formatCurrency(currentSpent, currency) : '--'} this month
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!selectedCategoryId || !amountText) && styles.saveButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={!selectedCategoryId || !amountText}
        >
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Budget' : 'Save Budget'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={handleDelete}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteButtonText}>Remove Budget</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showCategoryPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity
              onPress={() => setShowCategoryPicker(false)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icon name="close-circle" size={28} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
          {availableCategories.length === 0 ? (
            <View style={styles.modalEmpty}>
              <Icon name="checkmark-done-circle-outline" size={40} color="#34C759" />
              <Text style={styles.modalEmptyTitle}>All categories budgeted</Text>
              <Text style={styles.modalEmptySubtitle}>
                Every expense category already has a budget this month
              </Text>
            </View>
          ) : (
            <FlatList
              data={availableCategories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  monthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 28,
  },
  monthBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  dropdownDisabled: {
    opacity: 0.7,
  },
  dropdownSelected: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dropdownSelectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#C7C7CC',
  },
  amountInputWrap: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  amountInput: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingVertical: 16,
    letterSpacing: -0.5,
  },
  spentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  spentInfoText: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  modalEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalEmptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 12,
  },
  modalEmptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  pickerList: {
    padding: 12,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  pickerItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  pickerItemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
});
```

### src/screens/Budgets/BudgetsScreen.tsx
```typescript
import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, BudgetStatus } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatMonthDisplay(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}

function getStatusColor(status: BudgetStatus): string {
  switch (status) {
    case 'over-budget': return '#FF3B30';
    case 'warning': return '#FF9500';
    default: return '#34C759';
  }
}

function getStatus(percentage: number): BudgetStatus {
  if (percentage >= 100) return 'over-budget';
  if (percentage >= 80) return 'warning';
  return 'normal';
}

interface BudgetedItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
  limit: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
  ruleId: string;
}

interface UnbudgetedItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
}

export default function BudgetsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const categories = useStore((s) => s.categories);
  const budgetRules = useStore((s) => s.budgetRules);

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();

  const { budgeted, unbudgeted, totalBudgeted, totalSpent } = useMemo(() => {
    const budgetedItems: BudgetedItem[] = [];
    const unbudgetedItems: UnbudgetedItem[] = [];
    let sumBudgeted = 0;
    let sumSpent = 0;

    for (const cat of expenseCategories) {
      const budget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      const spent = useStore.getState().getSpentForCategory(cat.id, currentMonth);

      if (budget) {
        const remaining = budget.monthlyLimit - spent;
        const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
        budgetedItems.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
          limit: budget.monthlyLimit,
          remaining,
          percentage,
          status: getStatus(percentage),
          ruleId: budget.id,
        });
        sumBudgeted += budget.monthlyLimit;
        sumSpent += spent;
      } else if (spent > 0) {
        unbudgetedItems.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
        });
      }
    }

    budgetedItems.sort((a, b) => {
      const aOver = a.status === 'over-budget' ? 1 : 0;
      const bOver = b.status === 'over-budget' ? 1 : 0;
      if (aOver !== bOver) return bOver - aOver;
      return b.percentage - a.percentage;
    });

    unbudgetedItems.sort((a, b) => b.spent - a.spent);

    return {
      budgeted: budgetedItems,
      unbudgeted: unbudgetedItems,
      totalBudgeted: sumBudgeted,
      totalSpent: sumSpent,
    };
  }, [expenseCategories, budgetRules, currentMonth]);

  const overallPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
  const overallStatus = getStatus(overallPercentage);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Budgets</Text>
          <Text style={styles.monthLabel}>{formatMonthDisplay(currentMonth)}</Text>
        </View>

        {budgeted.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Spent</Text>
                <Text style={styles.summaryValue}>
                  {currency ? formatCurrency(totalSpent, currency) : '--'}
                </Text>
              </View>
              <View style={styles.summaryRight}>
                <Text style={styles.summaryLabel}>Budgeted</Text>
                <Text style={styles.summaryValue}>
                  {currency ? formatCurrency(totalBudgeted, currency) : '--'}
                </Text>
              </View>
            </View>
            <View style={styles.summaryBarTrack}>
              <View
                style={[
                  styles.summaryBarFill,
                  {
                    width: `${Math.min(overallPercentage, 100)}%`,
                    backgroundColor: getStatusColor(overallStatus),
                  },
                ]}
              />
            </View>
            <Text style={[styles.summaryPercent, { color: getStatusColor(overallStatus) }]}>
              {Math.round(overallPercentage)}% used
            </Text>
          </View>
        )}

        {budgeted.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Budgeted Categories</Text>
              <Text style={styles.sectionCount}>{budgeted.length}</Text>
            </View>
            {budgeted.map((item) => {
              const barColor = getStatusColor(item.status);
              const barWidth = Math.min(item.percentage, 100);
              const isOver = item.status === 'over-budget';
              const overAmount = isOver ? item.spent - item.limit : 0;

              return (
                <TouchableOpacity
                  key={item.categoryId}
                  style={styles.budgetCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('BudgetForm', { categoryId: item.categoryId })}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardLeft}>
                      <View style={[styles.iconBubble, { backgroundColor: `${item.categoryColor}18` }]}>
                        <Icon name={item.categoryIcon} size={18} color={item.categoryColor} />
                      </View>
                      <Text style={styles.cardCategoryName}>{item.categoryName}</Text>
                    </View>
                    <Text style={[styles.cardPercentage, { color: barColor }]}>
                      {Math.round(item.percentage)}%
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[styles.progressFill, { width: `${barWidth}%`, backgroundColor: barColor }]}
                    />
                  </View>

                  <View style={styles.cardBottom}>
                    <Text style={styles.cardSpentText}>
                      {currency ? formatCurrency(item.spent, currency) : '--'}
                      <Text style={styles.cardLimitText}>
                        {' / '}{currency ? formatCurrency(item.limit, currency) : '--'}
                      </Text>
                    </Text>
                    {isOver ? (
                      <Text style={[styles.cardRemainingText, { color: '#FF3B30' }]}>
                        Over by {currency ? formatCurrency(overAmount, currency) : '--'}
                      </Text>
                    ) : (
                      <Text style={styles.cardRemainingText}>
                        {currency ? formatCurrency(item.remaining, currency) : '--'} remaining
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {unbudgeted.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Unbudgeted Spending</Text>
              <Text style={styles.sectionCount}>{unbudgeted.length}</Text>
            </View>
            {unbudgeted.map((item) => (
              <View key={item.categoryId} style={styles.unbudgetedCard}>
                <View style={styles.unbudgetedLeft}>
                  <View style={[styles.iconBubble, { backgroundColor: `${item.categoryColor}18` }]}>
                    <Icon name={item.categoryIcon} size={18} color={item.categoryColor} />
                  </View>
                  <View style={styles.unbudgetedInfo}>
                    <Text style={styles.cardCategoryName}>{item.categoryName}</Text>
                    <Text style={styles.unbudgetedSpent}>
                      {currency ? formatCurrency(item.spent, currency) : '--'} spent
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.setBudgetButton}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('BudgetForm', { categoryId: item.categoryId })}
                >
                  <Text style={styles.setBudgetText}>Set Budget</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {budgeted.length === 0 && unbudgeted.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Icon name="pie-chart-outline" size={40} color="#C7C7CC" />
            </View>
            <Text style={styles.emptyTitle}>No budgets yet</Text>
            <Text style={styles.emptySubtitle}>
              Set monthly limits for your expense categories to track spending
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('BudgetForm', {})}
      >
        <Icon name="add" size={22} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add Budget</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  monthLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#8E8E93',
    marginTop: 2,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  summaryBarTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  summaryBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  summaryPercent: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  budgetCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardCategoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  cardPercentage: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSpentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  cardLimitText: {
    fontWeight: '400',
    color: '#8E8E93',
  },
  cardRemainingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E8E93',
  },
  unbudgetedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  unbudgetedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  unbudgetedInfo: {
    flex: 1,
  },
  unbudgetedSpent: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  setBudgetButton: {
    backgroundColor: '#007AFF12',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    marginLeft: 12,
  },
  setBudgetText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
```

### src/screens/Categories/CategoryFormScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { RootStackParamList, CategoryType, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const COLOR_PRESETS = [
  '#4A90D9', '#50C878', '#FF8C00', '#FF6B6B', '#9B59B6',
  '#E74C3C', '#F39C12', '#E91E63', '#3F51B5', '#00BCD4',
  '#27AE60', '#2ECC71', '#8E44AD', '#3498DB', '#95A5A6',
  '#1ABC9C', '#D35400', '#C0392B', '#7F8C8D', '#2C3E50',
];

const ICON_PRESETS = [
  'home', 'cart', 'car', 'restaurant', 'film',
  'heart', 'flash', 'bag', 'school', 'refresh',
  'briefcase', 'laptop', 'gift', 'return-down-back', 'trending-up',
  'ellipsis-horizontal', 'cash', 'card', 'airplane', 'basketball',
  'beer', 'book', 'build', 'bus', 'cafe',
  'call', 'camera', 'cut', 'fitness', 'game-controller',
  'medical', 'musical-notes', 'paw', 'pizza', 'shirt',
  'train', 'water',
];

export default function CategoryFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'CategoryForm'>>();
  const editingId = route.params?.categoryId;
  const defaultType = route.params?.type || 'expense';

  const existingCategory = useMemo(() => {
    if (!editingId) return undefined;
    return useStore.getState().getCategoryById(editingId);
  }, [editingId]);

  const isEditing = !!existingCategory;

  const [name, setName] = useState(existingCategory?.name || '');
  const [categoryType, setCategoryType] = useState<CategoryType>(
    existingCategory?.type || defaultType,
  );
  const [selectedColor, setSelectedColor] = useState(
    existingCategory?.color || COLOR_PRESETS[0],
  );
  const [selectedIcon, setSelectedIcon] = useState(
    existingCategory?.icon || ICON_PRESETS[0],
  );

  const allCategories = useStore((s) => [
    ...s.getCategoriesByType('expense'),
    ...s.getCategoriesByType('income'),
  ]);

  const nameIsUnique = useMemo(() => {
    const trimmed = name.trim().toLowerCase();
    if (!trimmed) return true;
    return !allCategories.some(
      (c) => c.name.toLowerCase() === trimmed && c.id !== editingId,
    );
  }, [name, allCategories, editingId]);

  const canSave = name.trim().length > 0 && nameIsUnique;

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a category name.');
      return;
    }
    if (!nameIsUnique) {
      Alert.alert('Duplicate Name', 'A category with this name already exists.');
      return;
    }

    if (isEditing && existingCategory) {
      useStore.getState().updateCategory(existingCategory.id, {
        name: name.trim(),
        icon: selectedIcon,
        color: selectedColor,
        keywords: [name.trim().toLowerCase()],
      });
    } else {
      useStore.getState().createCategory(
        name.trim(),
        categoryType,
        selectedIcon,
        selectedColor,
        [name.trim().toLowerCase()],
      );
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingCategory) return;

    const txCount = useStore.getState().getTransactionCountForCategory(existingCategory.id);
    if (txCount > 0) {
      navigation.navigate('CategoryReassign', { categoryId: existingCategory.id });
      return;
    }

    const budget = useStore.getState().getBudgetForCategory(existingCategory.id);
    const budgetWarning = budget
      ? '\n\nThis category has a budget set. Deleting will remove the budget.'
      : '';

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${existingCategory.name}"?${budgetWarning}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteCategory(existingCategory.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Category' : 'New Category'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.previewCard}>
          <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
            <Icon name={selectedIcon} size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.previewName}>{name.trim() || 'Category Name'}</Text>
          <View style={[styles.previewBadge, {
            backgroundColor: categoryType === 'expense' ? '#FF3B3014' : '#34C75914',
          }]}>
            <Text style={[styles.previewBadgeText, {
              color: categoryType === 'expense' ? '#FF3B30' : '#34C759',
            }]}>
              {categoryType === 'expense' ? 'Expense' : 'Income'}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            style={[styles.input, !nameIsUnique && styles.inputError]}
            placeholder="e.g. Groceries"
            placeholderTextColor="#C7C7CC"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus={!isEditing}
          />
          {!nameIsUnique && (
            <Text style={styles.errorText}>A category with this name already exists</Text>
          )}

          {!isEditing && (
            <>
              <Text style={styles.fieldLabel}>Type</Text>
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    categoryType === 'expense' && styles.typeOptionActiveExpense,
                  ]}
                  onPress={() => setCategoryType('expense')}
                  activeOpacity={0.7}
                >
                  <Icon
                    name="arrow-up-circle"
                    size={18}
                    color={categoryType === 'expense' ? '#FF3B30' : '#8E8E93'}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    categoryType === 'expense' && styles.typeOptionTextActiveExpense,
                  ]}>
                    Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    categoryType === 'income' && styles.typeOptionActiveIncome,
                  ]}
                  onPress={() => setCategoryType('income')}
                  activeOpacity={0.7}
                >
                  <Icon
                    name="arrow-down-circle"
                    size={18}
                    color={categoryType === 'income' ? '#34C759' : '#8E8E93'}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    categoryType === 'income' && styles.typeOptionTextActiveIncome,
                  ]}>
                    Income
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {isEditing && (
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyLabel}>Type</Text>
              <View style={styles.readOnlyValue}>
                <Icon
                  name={existingCategory?.type === 'expense' ? 'arrow-up-circle' : 'arrow-down-circle'}
                  size={16}
                  color="#8E8E93"
                />
                <Text style={styles.readOnlyText}>
                  {existingCategory?.type === 'expense' ? 'Expense' : 'Income'}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Color</Text>
          <View style={styles.colorGrid}>
            {COLOR_PRESETS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSwatchSelected,
                ]}
                onPress={() => setSelectedColor(color)}
                activeOpacity={0.7}
              >
                {selectedColor === color && (
                  <Icon name="checkmark" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Icon</Text>
          <View style={styles.iconGrid}>
            {ICON_PRESETS.map((iconName) => (
              <TouchableOpacity
                key={iconName}
                style={[
                  styles.iconCell,
                  selectedIcon === iconName && { backgroundColor: `${selectedColor}18`, borderColor: selectedColor },
                ]}
                onPress={() => setSelectedIcon(iconName)}
                activeOpacity={0.7}
              >
                <Icon
                  name={iconName}
                  size={22}
                  color={selectedIcon === iconName ? selectedColor : '#6E6E73'}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={!canSave}
        >
          <Icon name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Category'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.7}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteBtnText}>Delete Category</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  headerRight: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  previewCard: {
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 20,
  },
  previewIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  previewName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  previewBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    fontWeight: '500',
    marginTop: 6,
    paddingHorizontal: 4,
  },

  typeToggle: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5EA',
    backgroundColor: '#FAFAFA',
  },
  typeOptionActiveExpense: {
    borderColor: '#FF3B30',
    backgroundColor: '#FF3B3010',
  },
  typeOptionActiveIncome: {
    borderColor: '#34C759',
    backgroundColor: '#34C75910',
  },
  typeOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  typeOptionTextActiveExpense: {
    color: '#FF3B30',
  },
  typeOptionTextActiveIncome: {
    color: '#34C759',
  },

  readOnlyField: {
    marginTop: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
  },
  readOnlyLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  readOnlyValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readOnlyText: {
    fontSize: 15,
    color: '#3A3A3C',
    fontWeight: '500',
  },

  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },

  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F2F7',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    gap: 8,
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  saveBtnDisabled: {
    backgroundColor: '#B0D4FF',
    shadowOpacity: 0,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
```

### src/screens/Categories/CategoryReassignScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { RootStackParamList, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CategoryReassignScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'CategoryReassign'>>();
  const { categoryId } = route.params;

  const category = useMemo(
    () => useStore.getState().getCategoryById(categoryId),
    [categoryId],
  );

  const transactionCount = useMemo(
    () => useStore.getState().getTransactionCountForCategory(categoryId),
    [categoryId],
  );

  const otherCategories = useStore((s) => {
    if (!category) return [];
    return s.getCategoriesByType(category.type).filter((c) => c.id !== categoryId);
  });

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const selectedCategory = useMemo(
    () => otherCategories.find((c) => c.id === selectedCategoryId) || null,
    [selectedCategoryId, otherCategories],
  );

  const handleReassignAndDelete = () => {
    if (!selectedCategoryId) {
      Alert.alert('Select Category', 'Please choose a category to reassign transactions to.');
      return;
    }

    Alert.alert(
      'Reassign & Delete',
      `Move ${transactionCount} transaction${transactionCount === 1 ? '' : 's'} to "${selectedCategory?.name}" and delete "${category?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reassign & Delete',
          style: 'destructive',
          onPress: () => {
            const success = useStore.getState().deleteCategory(categoryId, selectedCategoryId);
            if (success) {
              navigation.popToTop();
            } else {
              Alert.alert('Error', 'Failed to reassign and delete. Please try again.');
            }
          },
        },
      ],
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategoryId === item.id && styles.categoryItemSelected,
      ]}
      activeOpacity={0.6}
      onPress={() => {
        setSelectedCategoryId(item.id);
        setShowPicker(false);
      }}
    >
      <View style={[styles.categoryIcon, { backgroundColor: `${item.color}18` }]}>
        <Icon name={item.icon} size={18} color={item.color} />
      </View>
      <Text style={[
        styles.categoryItemText,
        selectedCategoryId === item.id && styles.categoryItemTextSelected,
      ]}>
        {item.name}
      </Text>
      {selectedCategoryId === item.id && (
        <Icon name="checkmark-circle" size={22} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  if (!category) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Category not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reassign Transactions</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        <View style={styles.warningCard}>
          <View style={styles.warningIconWrap}>
            <Icon name="swap-horizontal" size={28} color="#FF9500" />
          </View>
          <Text style={styles.warningTitle}>
            {transactionCount} transaction{transactionCount === 1 ? '' : 's'} need{transactionCount === 1 ? 's' : ''} a new home
          </Text>
          <Text style={styles.warningSubtitle}>
            Before deleting{' '}
            <Text style={{ fontWeight: '700', color: category.color }}>
              {category.name}
            </Text>
            , choose where to move its transactions.
          </Text>
        </View>

        <View style={styles.reassignSection}>
          <View style={styles.flowRow}>
            <View style={styles.flowItem}>
              <View style={[styles.flowIcon, { backgroundColor: category.color }]}>
                <Icon name={category.icon} size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.flowLabel} numberOfLines={1}>{category.name}</Text>
            </View>

            <View style={styles.flowArrow}>
              <Icon name="arrow-forward" size={20} color="#C7C7CC" />
            </View>

            <View style={styles.flowItem}>
              {selectedCategory ? (
                <>
                  <View style={[styles.flowIcon, { backgroundColor: selectedCategory.color }]}>
                    <Icon name={selectedCategory.icon} size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.flowLabel} numberOfLines={1}>{selectedCategory.name}</Text>
                </>
              ) : (
                <>
                  <View style={[styles.flowIcon, { backgroundColor: '#E5E5EA' }]}>
                    <Icon name="help" size={20} color="#8E8E93" />
                  </View>
                  <Text style={[styles.flowLabel, { color: '#C7C7CC' }]}>Select</Text>
                </>
              )}
            </View>
          </View>
        </View>

        <Text style={styles.fieldLabel}>Move to</Text>
        <TouchableOpacity
          style={styles.dropdownButton}
          activeOpacity={0.7}
          onPress={() => setShowPicker(true)}
        >
          {selectedCategory ? (
            <View style={styles.dropdownSelected}>
              <View style={[styles.dropdownIcon, { backgroundColor: `${selectedCategory.color}18` }]}>
                <Icon name={selectedCategory.icon} size={16} color={selectedCategory.color} />
              </View>
              <Text style={styles.dropdownSelectedText}>{selectedCategory.name}</Text>
            </View>
          ) : (
            <Text style={styles.dropdownPlaceholder}>Choose a category…</Text>
          )}
          <Icon name="chevron-expand-outline" size={18} color="#C7C7CC" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.reassignBtn,
            !selectedCategoryId && styles.reassignBtnDisabled,
          ]}
          onPress={handleReassignAndDelete}
          activeOpacity={0.8}
          disabled={!selectedCategoryId}
        >
          <Icon name="swap-horizontal" size={20} color="#FFFFFF" />
          <Text style={styles.reassignBtnText}>Reassign & Delete</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity
              onPress={() => setShowPicker(false)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icon name="close-circle" size={28} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
          {otherCategories.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="alert-circle-outline" size={40} color="#FF9500" />
              <Text style={styles.emptyTitle}>No other categories</Text>
              <Text style={styles.emptySubtitle}>
                Create another {category.type} category first before reassigning.
              </Text>
            </View>
          ) : (
            <FlatList
              data={otherCategories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  headerRight: {
    width: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },

  warningCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  warningIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FF950014',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  warningSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '400',
  },

  reassignSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  flowIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  flowArrow: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  dropdownSelected: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dropdownSelectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#C7C7CC',
  },

  reassignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: '#FF3B30',
    borderRadius: 14,
    gap: 8,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  reassignBtnDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  reassignBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 12,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },

  modalContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  pickerList: {
    padding: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  categoryItemSelected: {
    backgroundColor: '#EBF5FF',
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  categoryItemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  categoryItemTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
});
```

### src/screens/Dashboard/DashboardScreen.tsx
```typescript
import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { formatDisplayDate, getCurrentMonth } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  cash: 'Cash',
  'debit-checking': 'Checking',
  savings: 'Savings',
  'credit-card': 'Credit Card',
};

const ACCOUNT_TYPE_ICONS: Record<string, string> = {
  cash: 'cash-outline',
  'debit-checking': 'card-outline',
  savings: 'wallet-outline',
  'credit-card': 'card-outline',
};

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);

  const netWorth = useMemo(() => {
    return allAccounts
      .filter((a) => a.status === 'active')
      .reduce((total, account) => {
        if (account.type === 'credit-card') {
          return total - account.balance;
        }
        return total + account.balance;
      }, 0);
  }, [allAccounts]);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const recentTransactions = useMemo(
    () => [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
    [transactions],
  );

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const currentMonth = getCurrentMonth();

  const budgetAlerts = useMemo(() => {
    const alerts: Array<{
      categoryId: string;
      categoryName: string;
      categoryIcon: string;
      categoryColor: string;
      spent: number;
      limit: number;
      percentage: number;
    }> = [];

    for (const cat of expenseCategories) {
      const budget = useStore.getState().getBudgetForCategory(cat.id, currentMonth);
      if (!budget) continue;
      const spent = useStore.getState().getSpentForCategory(cat.id, currentMonth);
      const percentage = budget.monthlyLimit > 0 ? (spent / budget.monthlyLimit) * 100 : 0;
      if (percentage >= 80) {
        alerts.push({
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          spent,
          limit: budget.monthlyLimit,
          percentage,
        });
      }
    }

    return alerts.sort((a, b) => b.percentage - a.percentage);
  }, [expenseCategories, currentMonth]);

  const navigateToTab = (tab: keyof MainTabParamList) => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate(tab);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Overview</Text>
        </View>

        <View style={styles.netWorthCard}>
          <View style={styles.netWorthLabelRow}>
            <Icon name="analytics-outline" size={16} color="rgba(255,255,255,0.7)" />
            <Text style={styles.netWorthLabel}>Net Worth</Text>
          </View>
          <Text style={styles.netWorthValue}>
            {currency ? formatCurrency(netWorth, currency) : '--'}
          </Text>
          <View style={styles.netWorthAccentLine} />
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Accounts</Text>
            <Text style={styles.sectionCount}>{accounts.length}</Text>
          </View>
          {accounts.map((account) => (
            <TouchableOpacity
              key={account.id}
              style={styles.accountCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('AccountDetail', { accountId: account.id })}
            >
              <View style={styles.accountLeft}>
                <View style={[
                  styles.accountIconContainer,
                  account.type === 'credit-card' && styles.accountIconCredit,
                ]}>
                  <Icon
                    name={ACCOUNT_TYPE_ICONS[account.type] || 'wallet-outline'}
                    size={18}
                    color={account.type === 'credit-card' ? '#FF3B30' : '#007AFF'}
                  />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.name}</Text>
                  <Text style={styles.accountType}>{ACCOUNT_TYPE_LABELS[account.type] || account.type}</Text>
                </View>
              </View>
              <View style={styles.accountRight}>
                {account.type === 'credit-card' ? (
                  <>
                    <Text style={[styles.accountBalance, { color: '#FF3B30' }]}>
                      {currency ? formatCurrency(-account.balance, currency) : '--'}
                    </Text>
                    <Text style={styles.creditDetail}>
                      {currency
                        ? `${formatCurrency(account.creditLimit - account.balance, currency)} available`
                        : '--'}
                    </Text>
                  </>
                ) : (
                  <Text style={[
                    styles.accountBalance,
                    { color: account.balance >= 0 ? '#1C1C1E' : '#FF3B30' },
                  ]}>
                    {currency ? formatCurrency(account.balance, currency) : '--'}
                  </Text>
                )}
              </View>
              <Icon name="chevron-forward" size={16} color="#C7C7CC" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Budget Alerts</Text>
            {budgetAlerts.length > 0 && (
              <View style={styles.alertBadge}>
                <Text style={styles.alertBadgeText}>{budgetAlerts.length}</Text>
              </View>
            )}
          </View>
          {budgetAlerts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="checkmark-circle-outline" size={32} color="#34C759" />
              <Text style={styles.emptyText}>No budget alerts</Text>
              <Text style={styles.emptySubtext}>All categories within budget</Text>
            </View>
          ) : (
            budgetAlerts.map((alert) => {
              const isOver = alert.percentage >= 100;
              const barColor = isOver ? '#FF3B30' : '#FF9500';
              const barWidth = Math.min(alert.percentage, 100);

              return (
                <TouchableOpacity
                  key={alert.categoryId}
                  style={styles.budgetAlertCard}
                  activeOpacity={0.7}
                  onPress={() => navigateToTab('Budgets')}
                >
                  <View style={styles.budgetAlertTop}>
                    <View style={styles.budgetAlertLeft}>
                      <View style={[styles.categoryDot, { backgroundColor: alert.categoryColor }]}>
                        <Icon name={alert.categoryIcon} size={12} color="#FFFFFF" />
                      </View>
                      <Text style={styles.budgetCategoryName}>{alert.categoryName}</Text>
                    </View>
                    <View style={styles.budgetAlertRight}>
                      <Text style={[styles.budgetPercentage, { color: barColor }]}>
                        {Math.round(alert.percentage)}%
                      </Text>
                    </View>
                  </View>
                  <View style={styles.progressBarBackground}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${barWidth}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                  <View style={styles.budgetAlertBottom}>
                    <Text style={styles.budgetSpent}>
                      {currency ? formatCurrency(alert.spent, currency) : '--'}
                    </Text>
                    <Text style={styles.budgetLimit}>
                      of {currency ? formatCurrency(alert.limit, currency) : '--'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
          </View>
          {recentTransactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="receipt-outline" size={32} color="#C7C7CC" />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>Tap + to add your first one</Text>
            </View>
          ) : (
            recentTransactions.map((tx) => {
              const lineItem = tx.lineItems[0];
              const category = lineItem
                ? useStore.getState().getCategoryById(lineItem.categoryId)
                : undefined;
              const accountId = tx.sourceAccountId || tx.destinationAccountId;
              const account = accountId
                ? useStore.getState().getAccountById(accountId)
                : undefined;

              const isExpense = tx.type === 'expense';
              const isIncome = tx.type === 'income';
              const amountColor = isExpense ? '#FF3B30' : isIncome ? '#34C759' : '#007AFF';
              const amountPrefix = isExpense ? '-' : isIncome ? '+' : '';
              const displayAmount = currency
                ? `${amountPrefix}${formatCurrency(tx.amount, currency)}`
                : '--';

              return (
                <TouchableOpacity
                  key={tx.id}
                  style={styles.transactionCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
                >
                  <View style={[
                    styles.transactionIcon,
                    { backgroundColor: category ? `${category.color}18` : '#F2F2F7' },
                  ]}>
                    <Icon
                      name={category?.icon || 'swap-horizontal-outline'}
                      size={18}
                      color={category?.color || '#8E8E93'}
                    />
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionMerchant} numberOfLines={1}>
                      {tx.merchant || tx.note || category?.name || 'Transaction'}
                    </Text>
                    <Text style={styles.transactionMeta}>
                      {formatDisplayDate(tx.date)}
                      {account ? ` \u00B7 ${account.name}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.transactionAmount, { color: amountColor }]}>
                    {displayAmount}
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigateToTab('Add')}
      >
        <Icon name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  netWorthCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  netWorthLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  netWorthLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  netWorthValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  netWorthAccentLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#007AFF',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 0,
  },
  accountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#007AFF12',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountIconCredit: {
    backgroundColor: '#FF3B3012',
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  accountType: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 1,
  },
  accountRight: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  accountBalance: {
    fontSize: 15,
    fontWeight: '600',
  },
  creditDetail: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 1,
  },
  alertBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  alertBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  budgetAlertCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  budgetAlertTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  budgetAlertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  budgetCategoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  budgetAlertRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetPercentage: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetAlertBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetSpent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3A3A3C',
  },
  budgetLimit: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 14,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3A3A3C',
    marginTop: 10,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionMerchant: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  transactionMeta: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSpacer: {
    height: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
});
```

### src/screens/RecurringRules/RecurringRuleFormScreen.tsx
```typescript
import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { toCents } from '../../utils/currency';
import { today } from '../../utils/dates';
import { RootStackParamList, CurrencyCode, RecurringRuleType, RecurringFrequency, Category, Account } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FormRoute = RouteProp<RootStackParamList, 'RecurringRuleForm'>;

const FREQUENCY_OPTIONS: Array<{ value: RecurringFrequency; label: string; icon: string }> = [
  { value: 'weekly', label: 'Weekly', icon: 'calendar-outline' },
  { value: 'bi-weekly', label: 'Bi-weekly', icon: 'calendar' },
  { value: 'monthly', label: 'Monthly', icon: 'calendar-number-outline' },
];

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RecurringRuleFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<FormRoute>();
  const { ruleId, type: paramType } = route.params || {};

  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const allCategories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const expenseCategories = useMemo(
    () => allCategories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [allCategories],
  );

  const incomeCategories = useMemo(
    () => allCategories
      .filter((c) => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [allCategories],
  );

  const existingRule = useMemo(() => {
    if (!ruleId) return undefined;
    return useStore.getState().recurringRules.find((r) => r.id === ruleId);
  }, [ruleId]);

  const isEditing = !!existingRule;
  const ruleType: RecurringRuleType = existingRule?.type || paramType || 'expense';
  const isExpense = ruleType === 'expense';

  const categories = isExpense ? expenseCategories : incomeCategories;

  const [amountText, setAmountText] = useState(() => {
    if (existingRule) return String(existingRule.amount / 100);
    return '';
  });
  const [accountId, setAccountId] = useState<string | null>(
    existingRule?.accountId || (accounts.length > 0 ? accounts[0].id : null),
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    existingRule?.categoryId || null,
  );
  const [merchant, setMerchant] = useState(existingRule?.merchant || '');
  const [frequency, setFrequency] = useState<RecurringFrequency>(
    existingRule?.frequency || 'monthly',
  );
  const [dayOfRecurrence, setDayOfRecurrence] = useState(() => {
    if (existingRule) return String(existingRule.dayOfRecurrence);
    return '1';
  });
  const [startDate, setStartDate] = useState(existingRule?.startDate || today());
  const [endDate, setEndDate] = useState<string | null>(existingRule?.endDate || null);
  const [endDateText, setEndDateText] = useState(existingRule?.endDate || '');

  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);

  const selectedAccount = useMemo(
    () => (accountId ? accounts.find((a) => a.id === accountId) : null),
    [accountId, accounts],
  );

  const selectedCategory = useMemo(
    () => (categoryId ? categories.find((c) => c.id === categoryId) : null),
    [categoryId, categories],
  );

  const isMonthly = frequency === 'monthly';

  const handleSave = () => {
    const parsed = parseFloat(amountText);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than zero.');
      return;
    }
    if (!accountId) {
      Alert.alert('Account Required', `Please select ${isExpense ? 'a source account' : 'a destination account'}.`);
      return;
    }
    if (!categoryId) {
      Alert.alert('Category Required', 'Please select a category.');
      return;
    }

    const day = parseInt(dayOfRecurrence, 10);
    if (isNaN(day) || day < 1 || (isMonthly && day > 31) || (!isMonthly && day > 7)) {
      Alert.alert('Invalid Day', isMonthly ? 'Day must be between 1 and 31.' : 'Day must be between 1 (Monday) and 7 (Sunday).');
      return;
    }

    const amountCents = toCents(parsed, currency);
    const data = {
      type: ruleType,
      amount: amountCents,
      accountId,
      categoryId,
      merchant,
      frequency,
      dayOfRecurrence: day,
      startDate,
      endDate,
    };

    if (isEditing && existingRule) {
      const { type: _type, ...updates } = data;
      useStore.getState().updateRecurringRule(existingRule.id, updates);
    } else {
      useStore.getState().createRecurringRule(data);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingRule) return;
    Alert.alert(
      'Delete Rule',
      `Are you sure you want to delete "${existingRule.merchant || 'this rule'}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            useStore.getState().deleteRecurringRule(existingRule.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const renderAccountItem = ({ item }: { item: Account }) => (
    <TouchableOpacity
      style={[styles.pickerItem, accountId === item.id && styles.pickerItemActive]}
      activeOpacity={0.6}
      onPress={() => {
        setAccountId(item.id);
        setShowAccountPicker(false);
      }}
    >
      <View style={styles.pickerItemLeft}>
        <Icon name="wallet-outline" size={20} color={accountId === item.id ? '#007AFF' : '#636366'} />
        <Text style={[styles.pickerItemText, accountId === item.id && styles.pickerItemTextActive]}>
          {item.name}
        </Text>
      </View>
      {accountId === item.id && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.pickerItem, categoryId === item.id && styles.pickerItemActive]}
      activeOpacity={0.6}
      onPress={() => {
        setCategoryId(item.id);
        setShowCategoryPicker(false);
      }}
    >
      <View style={styles.pickerItemLeft}>
        <View style={[styles.catIconSmall, { backgroundColor: `${item.color}18` }]}>
          <Icon name={item.icon} size={16} color={item.color} />
        </View>
        <Text style={[styles.pickerItemText, categoryId === item.id && styles.pickerItemTextActive]}>
          {item.name}
        </Text>
      </View>
      {categoryId === item.id && <Icon name="checkmark-circle" size={22} color={item.color} />}
    </TouchableOpacity>
  );

  const dayPickerData = useMemo(() => {
    if (isMonthly) {
      return Array.from({ length: 31 }, (_, i) => i + 1);
    }
    return Array.from({ length: 7 }, (_, i) => i + 1);
  }, [isMonthly]);

  const renderDayItem = ({ item }: { item: number }) => {
    const isSelected = String(item) === dayOfRecurrence;
    const label = isMonthly ? String(item) : DAY_NAMES[item - 1];
    return (
      <TouchableOpacity
        style={[styles.dayPickerItem, isSelected && styles.dayPickerItemActive]}
        activeOpacity={0.6}
        onPress={() => {
          setDayOfRecurrence(String(item));
          setShowDayPicker(false);
        }}
      >
        <Text style={[styles.dayPickerText, isSelected && styles.dayPickerTextActive]}>
          {label}
        </Text>
        {isSelected && <Icon name="checkmark" size={20} color="#007AFF" />}
      </TouchableOpacity>
    );
  };

  const dayLabel = useMemo(() => {
    const d = parseInt(dayOfRecurrence, 10);
    if (isNaN(d)) return 'Select day';
    if (isMonthly) {
      const suffix =
        d === 1 || d === 21 || d === 31 ? 'st'
          : d === 2 || d === 22 ? 'nd'
            : d === 3 || d === 23 ? 'rd' : 'th';
      return `${d}${suffix} of the month`;
    }
    return DAY_NAMES[(d - 1) % 7] || 'Select day';
  }, [dayOfRecurrence, isMonthly]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.typeBanner, isExpense ? styles.typeBannerExpense : styles.typeBannerIncome]}>
          <Icon
            name={isExpense ? 'arrow-up-circle' : 'arrow-down-circle'}
            size={22}
            color={isExpense ? '#E5484D' : '#30A46C'}
          />
          <Text style={[styles.typeBannerText, { color: isExpense ? '#E5484D' : '#30A46C' }]}>
            {isExpense ? 'Recurring Expense' : 'Recurring Income'}
          </Text>
        </View>

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#D1D1D6"
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Details</Text>

          <Text style={styles.fieldLabel}>
            {isExpense ? 'Source Account' : 'Destination Account'}
          </Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowAccountPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              <Icon name="wallet-outline" size={18} color="#007AFF" />
              <Text style={styles.selectorText}>
                {selectedAccount?.name || 'Select account'}
              </Text>
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>Category</Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowCategoryPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              {selectedCategory ? (
                <>
                  <View style={[styles.catDot, { backgroundColor: selectedCategory.color }]} />
                  <Text style={styles.selectorText}>{selectedCategory.name}</Text>
                </>
              ) : (
                <Text style={styles.placeholderText}>Select category</Text>
              )}
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>
            {isExpense ? 'Merchant' : 'Source'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={isExpense ? 'e.g. Netflix, Gym' : 'e.g. Employer, Freelance'}
            placeholderTextColor="#AEAEB2"
            value={merchant}
            onChangeText={setMerchant}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Schedule</Text>

          <Text style={styles.fieldLabel}>Frequency</Text>
          <View style={styles.frequencyRow}>
            {FREQUENCY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.freqBtn,
                  frequency === opt.value && styles.freqBtnActive,
                ]}
                onPress={() => {
                  setFrequency(opt.value);
                  if (opt.value === 'monthly') {
                    const d = parseInt(dayOfRecurrence, 10);
                    if (isNaN(d) || d > 31) setDayOfRecurrence('1');
                  } else {
                    const d = parseInt(dayOfRecurrence, 10);
                    if (isNaN(d) || d > 7) setDayOfRecurrence('1');
                  }
                }}
                activeOpacity={0.7}
              >
                <Icon
                  name={opt.icon}
                  size={16}
                  color={frequency === opt.value ? '#007AFF' : '#AEAEB2'}
                />
                <Text style={[
                  styles.freqBtnText,
                  frequency === opt.value && styles.freqBtnTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>
            {isMonthly ? 'Day of Month' : 'Day of Week'}
          </Text>
          <TouchableOpacity
            style={styles.selectorBtn}
            onPress={() => setShowDayPicker(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectorLeft}>
              <Icon name="today-outline" size={18} color="#007AFF" />
              <Text style={styles.selectorText}>{dayLabel}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          {isMonthly && (
            <View style={styles.dayNote}>
              <Icon name="information-circle-outline" size={14} color="#8E8E93" />
              <Text style={styles.dayNoteText}>
                For months with fewer days, last day of month will be used
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Duration</Text>

          <Text style={styles.fieldLabel}>Start Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#AEAEB2"
            value={startDate}
            onChangeText={setStartDate}
          />

          <Text style={styles.fieldLabel}>End Date</Text>
          {endDate !== null ? (
            <View style={styles.endDateRow}>
              <TextInput
                style={[styles.input, styles.endDateInput]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#AEAEB2"
                value={endDateText}
                onChangeText={(text) => {
                  setEndDateText(text);
                  setEndDate(text || null);
                }}
              />
              <TouchableOpacity
                style={styles.clearEndDate}
                onPress={() => {
                  setEndDate(null);
                  setEndDateText('');
                }}
                activeOpacity={0.7}
              >
                <Icon name="close-circle" size={22} color="#C7C7CC" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.noEndDateBtn}
              onPress={() => {
                setEndDate('');
                setEndDateText('');
              }}
              activeOpacity={0.7}
            >
              <Icon name="infinite-outline" size={18} color="#8E8E93" />
              <Text style={styles.noEndDateText}>No end date</Text>
              <Text style={styles.setEndDateText}>Set one</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!amountText || !accountId || !categoryId) && styles.saveButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={!amountText || !accountId || !categoryId}
        >
          <Icon name={isEditing ? 'checkmark-circle' : 'add-circle'} size={22} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Save Changes' : 'Create Rule'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={handleDelete}
          >
            <Icon name="trash-outline" size={18} color="#FF3B30" />
            <Text style={styles.deleteButtonText}>Delete Rule</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Modal visible={showAccountPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowAccountPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {isExpense ? 'Source Account' : 'Destination Account'}
            </Text>
            <FlatList
              data={accounts}
              keyExtractor={(item) => item.id}
              renderItem={renderAccountItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCategoryPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Category</Text>
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={showDayPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowDayPicker(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {isMonthly ? 'Day of Month' : 'Day of Week'}
            </Text>
            <FlatList
              data={dayPickerData}
              keyExtractor={(item) => String(item)}
              renderItem={renderDayItem}
              contentContainerStyle={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  typeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  typeBannerExpense: {
    backgroundColor: '#E5484D10',
  },
  typeBannerIncome: {
    backgroundColor: '#30A46C10',
  },
  typeBannerText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1C1E',
    textAlign: 'center',
    minWidth: 180,
    letterSpacing: -1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  selectorBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectorText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: 16,
    color: '#AEAEB2',
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  freqBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#E8E8ED',
    gap: 6,
  },
  freqBtnActive: {
    backgroundColor: '#007AFF0D',
    borderColor: '#007AFF',
  },
  freqBtnText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#AEAEB2',
  },
  freqBtnTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
  dayNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 2,
  },
  dayNoteText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
    flex: 1,
  },
  endDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  endDateInput: {
    flex: 1,
  },
  clearEndDate: {
    padding: 4,
  },
  noEndDateBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    gap: 8,
  },
  noEndDateText: {
    flex: 1,
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
  setEndDateText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
  },
  saveButton: {
    height: 54,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    gap: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 14,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
  bottomSpacer: {
    height: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '60%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  pickerList: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 4,
  },
  pickerItemActive: {
    backgroundColor: '#F8F8FA',
  },
  pickerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  pickerItemTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
  catIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F2',
  },
  dayPickerItemActive: {
    backgroundColor: '#F8F8FA',
  },
  dayPickerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  dayPickerTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
});
```

### src/screens/RecurringRules/RecurringRulesListScreen.tsx
```typescript
import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, SectionList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency } from '../../utils/currency';
import { RootStackParamList, CurrencyCode, RecurringRule, RecurringRuleType } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  'bi-weekly': 'Bi-weekly',
  monthly: 'Monthly',
};

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatRecurrence(rule: RecurringRule): string {
  const freq = FREQUENCY_LABELS[rule.frequency] || rule.frequency;
  if (rule.frequency === 'monthly') {
    const suffix =
      rule.dayOfRecurrence === 1 || rule.dayOfRecurrence === 21 || rule.dayOfRecurrence === 31
        ? 'st'
        : rule.dayOfRecurrence === 2 || rule.dayOfRecurrence === 22
          ? 'nd'
          : rule.dayOfRecurrence === 3 || rule.dayOfRecurrence === 23
            ? 'rd'
            : 'th';
    return `${freq} on the ${rule.dayOfRecurrence}${suffix}`;
  }
  const dayName = DAY_NAMES[(rule.dayOfRecurrence - 1) % 7] || '';
  return `${freq} on ${dayName}`;
}

interface RuleSection {
  title: string;
  type: RecurringRuleType;
  data: RecurringRule[];
}

export default function RecurringRulesListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const rules = useStore((s) => s.recurringRules);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;

  const sections = useMemo<RuleSection[]>(() => {
    const expenses = rules.filter((r) => r.type === 'expense');
    const income = rules.filter((r) => r.type === 'income');
    const result: RuleSection[] = [];
    if (expenses.length > 0) result.push({ title: 'Expenses', type: 'expense', data: expenses });
    if (income.length > 0) result.push({ title: 'Income', type: 'income', data: income });
    return result;
  }, [rules]);

  const handleToggle = useCallback((rule: RecurringRule) => {
    const action = rule.status === 'active' ? 'Pause' : 'Resume';
    const name = rule.merchant || 'this rule';
    Alert.alert(
      `${action} Rule`,
      `${action} "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          onPress: () => useStore.getState().toggleRecurringRule(rule.id),
        },
      ],
    );
  }, []);

  const handleDelete = useCallback((rule: RecurringRule) => {
    const name = rule.merchant || 'this rule';
    Alert.alert(
      'Delete Rule',
      `Are you sure you want to delete "${name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => useStore.getState().deleteRecurringRule(rule.id),
        },
      ],
    );
  }, []);

  const renderRule = ({ item }: { item: RecurringRule }) => {
    const isPaused = item.status === 'paused';
    const category = useStore.getState().getCategoryById(item.categoryId);
    const account = useStore.getState().getAccountById(item.accountId);
    const isExpense = item.type === 'expense';

    return (
      <TouchableOpacity
        style={[styles.ruleCard, isPaused && styles.ruleCardPaused]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('RecurringRuleForm', { ruleId: item.id })}
        onLongPress={() => {
          Alert.alert(
            item.merchant || 'Rule Options',
            undefined,
            [
              {
                text: isPaused ? 'Resume' : 'Pause',
                onPress: () => useStore.getState().toggleRecurringRule(item.id),
              },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => handleDelete(item),
              },
              { text: 'Cancel', style: 'cancel' },
            ],
          );
        }}
      >
        <View style={styles.ruleTop}>
          <View style={styles.ruleLeft}>
            <View style={[styles.ruleIconWrap, { backgroundColor: isExpense ? '#FF3B3012' : '#34C75912' }]}>
              <Icon
                name={isExpense ? 'arrow-up-circle' : 'arrow-down-circle'}
                size={20}
                color={isExpense ? '#E5484D' : '#30A46C'}
              />
            </View>
            <View style={styles.ruleInfo}>
              <Text style={[styles.ruleName, isPaused && styles.textPaused]} numberOfLines={1}>
                {item.merchant || category?.name || 'Untitled'}
              </Text>
              <Text style={styles.ruleFrequency}>{formatRecurrence(item)}</Text>
            </View>
          </View>
          <View style={styles.ruleRight}>
            <Text style={[styles.ruleAmount, isPaused && styles.textPaused]}>
              {isExpense ? '-' : '+'}{currency ? formatCurrency(item.amount, currency) : '--'}
            </Text>
            <View style={[styles.statusBadge, isPaused ? styles.statusPaused : styles.statusActive]}>
              <View style={[styles.statusDot, { backgroundColor: isPaused ? '#8E8E93' : '#34C759' }]} />
              <Text style={[styles.statusText, { color: isPaused ? '#8E8E93' : '#34C759' }]}>
                {isPaused ? 'Paused' : 'Active'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.ruleMeta}>
          {category && (
            <View style={styles.metaChip}>
              <View style={[styles.metaDot, { backgroundColor: category.color }]} />
              <Text style={styles.metaText}>{category.name}</Text>
            </View>
          )}
          {account && (
            <View style={styles.metaChip}>
              <Icon name="wallet-outline" size={12} color="#8E8E93" />
              <Text style={styles.metaText}>{account.name}</Text>
            </View>
          )}
        </View>

        <View style={styles.ruleActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.6}
            onPress={() => handleToggle(item)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon
              name={isPaused ? 'play-circle-outline' : 'pause-circle-outline'}
              size={18}
              color={isPaused ? '#30A46C' : '#FF9500'}
            />
            <Text style={[styles.actionText, { color: isPaused ? '#30A46C' : '#FF9500' }]}>
              {isPaused ? 'Resume' : 'Pause'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.6}
            onPress={() => handleDelete(item)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Icon name="trash-outline" size={16} color="#FF3B30" />
            <Text style={[styles.actionText, { color: '#FF3B30' }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section }: { section: RuleSection }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionLeft}>
        <Icon
          name={section.type === 'expense' ? 'trending-down' : 'trending-up'}
          size={16}
          color={section.type === 'expense' ? '#E5484D' : '#30A46C'}
        />
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>
      <Text style={styles.sectionCount}>{section.data.length}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {rules.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Icon name="repeat-outline" size={40} color="#C7C7CC" />
          </View>
          <Text style={styles.emptyTitle}>No recurring rules</Text>
          <Text style={styles.emptySubtitle}>
            Set up recurring expenses and income to automate your transaction tracking
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderRule}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />
      )}

      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={[styles.addButton, styles.addExpenseBtn]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RecurringRuleForm', { type: 'expense' })}
        >
          <Icon name="arrow-up-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Expense Rule</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addButton, styles.addIncomeBtn]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RecurringRuleForm', { type: 'income' })}
        >
          <Icon name="arrow-down-circle" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Income Rule</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 140,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  ruleCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  ruleCardPaused: {
    opacity: 0.6,
  },
  ruleTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  ruleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  ruleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ruleInfo: {
    flex: 1,
  },
  ruleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  ruleFrequency: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },
  ruleRight: {
    alignItems: 'flex-end',
  },
  ruleAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  textPaused: {
    color: '#AEAEB2',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  statusActive: {
    backgroundColor: '#34C75912',
  },
  statusPaused: {
    backgroundColor: '#8E8E9312',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  ruleMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8F8FA',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  metaDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636366',
  },
  ruleActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    gap: 8,
  },
  addButton: {
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  addExpenseBtn: {
    backgroundColor: '#E5484D',
    shadowColor: '#E5484D',
  },
  addIncomeBtn: {
    backgroundColor: '#30A46C',
    shadowColor: '#30A46C',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
```

### src/screens/Setup/SetupScreen.tsx
```typescript
import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { CurrencyCode, AccountType, RecurringFrequency } from '../../types';
import { useStore } from '../../store/useStore';
import { getCurrencyList } from '../../utils/currency';
import { toCents } from '../../utils/currency';
import { today } from '../../utils/dates';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ACCOUNT_TYPES: Array<{ value: AccountType; label: string }> = [
  { value: 'cash', label: 'Cash' },
  { value: 'debit-checking', label: 'Debit / Checking' },
  { value: 'savings', label: 'Savings' },
  { value: 'credit-card', label: 'Credit Card' },
];

const FREQUENCIES: Array<{ value: RecurringFrequency; label: string }> = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'bi-weekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export default function SetupScreen() {
  const [step, setStep] = useState(1);

  const setCurrency = useStore((s) => s.setCurrency);
  const createAccount = useStore((s) => s.createAccount);
  const initializeDefaultCategories = useStore((s) => s.initializeDefaultCategories);
  const createRecurringRule = useStore((s) => s.createRecurringRule);
  const completeSetup = useStore((s) => s.completeSetup);
  const getActiveAccounts = useStore((s) => s.getActiveAccounts);
  const getCategoriesByType = useStore((s) => s.getCategoriesByType);
  const currency = useStore((s) => s.settings.currency);

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');

  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('debit-checking');
  const [openingBalance, setOpeningBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [showAccountTypePicker, setShowAccountTypePicker] = useState(false);

  const [wantsRecurring, setWantsRecurring] = useState<boolean | null>(null);
  const [recurringAmount, setRecurringAmount] = useState('');
  const [recurringAccountId, setRecurringAccountId] = useState('');
  const [recurringCategoryId, setRecurringCategoryId] = useState('');
  const [recurringSource, setRecurringSource] = useState('');
  const [recurringFrequency, setRecurringFrequency] = useState<RecurringFrequency>('monthly');
  const [recurringDay, setRecurringDay] = useState('1');
  const [recurringStartDate, setRecurringStartDate] = useState(today());
  const [showFrequencyPicker, setShowFrequencyPicker] = useState(false);
  const [showAccountPicker, setShowAccountPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const currencies = useMemo(() => getCurrencyList(), []);

  const filteredCurrencies = useMemo(() => {
    if (!currencySearch.trim()) return currencies;
    const q = currencySearch.toLowerCase();
    return currencies.filter(
      (c) => c.code.toLowerCase().includes(q) || c.label.toLowerCase().includes(q),
    );
  }, [currencies, currencySearch]);

  const handleCurrencyNext = useCallback(() => {
    if (!selectedCurrency) {
      Alert.alert('Select a Currency', 'Please choose your currency to continue.');
      return;
    }
    setCurrency(selectedCurrency);
    setStep(2);
  }, [selectedCurrency, setCurrency]);

  const handleAccountNext = useCallback(() => {
    if (!accountName.trim()) {
      Alert.alert('Account Name', 'Please enter a name for your account.');
      return;
    }
    if (openingBalance !== '' && openingBalance !== '0') {
      const parsed = parseFloat(openingBalance);
      if (isNaN(parsed)) {
        Alert.alert('Invalid Balance', 'Please enter a valid opening balance.');
        return;
      }
    }
    if (accountType === 'credit-card' && !creditLimit.trim()) {
      Alert.alert('Credit Limit', 'Please enter a credit limit for your credit card.');
      return;
    }

    const balanceNum = parseFloat(openingBalance) || 0;
    const limitNum = parseFloat(creditLimit) || 0;
    const currencyCode = selectedCurrency || (currency as CurrencyCode) || 'USD';

    createAccount(
      accountName.trim(),
      accountType,
      toCents(balanceNum, currencyCode),
      accountType === 'credit-card' ? toCents(limitNum, currencyCode) : undefined,
    );
    initializeDefaultCategories();
    setStep(3);
  }, [accountName, openingBalance, accountType, creditLimit, selectedCurrency, currency, createAccount, initializeDefaultCategories]);

  const handleRecurringSubmit = useCallback(() => {
    if (!recurringAmount.trim() || parseFloat(recurringAmount) <= 0) {
      Alert.alert('Amount Required', 'Please enter a valid income amount.');
      return;
    }
    if (!recurringAccountId) {
      Alert.alert('Account Required', 'Please select a destination account.');
      return;
    }
    if (!recurringCategoryId) {
      Alert.alert('Category Required', 'Please select an income category.');
      return;
    }
    const dayNum = parseInt(recurringDay, 10);
    if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      Alert.alert('Invalid Day', 'Please enter a day between 1 and 31.');
      return;
    }

    const currencyCode = selectedCurrency || (currency as CurrencyCode) || 'USD';

    createRecurringRule({
      type: 'income',
      amount: toCents(parseFloat(recurringAmount), currencyCode),
      accountId: recurringAccountId,
      categoryId: recurringCategoryId,
      merchant: recurringSource.trim() || undefined,
      frequency: recurringFrequency,
      dayOfRecurrence: dayNum,
      startDate: recurringStartDate,
      endDate: null,
    });
    completeSetup();
  }, [recurringAmount, recurringAccountId, recurringCategoryId, recurringDay, recurringSource, recurringFrequency, recurringStartDate, selectedCurrency, currency, createRecurringRule, completeSetup]);

  const handleSkip = useCallback(() => {
    completeSetup();
  }, [completeSetup]);

  const renderStepIndicator = () => (
    <View style={styles.stepRow}>
      {[1, 2, 3].map((s) => (
        <View key={s} style={styles.stepDotContainer}>
          <View style={[styles.stepDot, s === step && styles.stepDotActive, s < step && styles.stepDotDone]}>
            <Text style={[styles.stepDotText, (s === step || s < step) && styles.stepDotTextActive]}>
              {s}
            </Text>
          </View>
          {s < 3 && (
            <View style={[styles.stepLine, s < step && styles.stepLineDone]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStepLabel = () => (
    <Text style={styles.stepLabel}>Step {step} of 3</Text>
  );

  const renderCurrencyStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.heading}>Choose Your Currency</Text>
      <Text style={styles.subheading}>
        Select your currency. This cannot be changed later.
      </Text>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>&#x1F50D;</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search currencies..."
          placeholderTextColor="#999"
          value={currencySearch}
          onChangeText={setCurrencySearch}
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={filteredCurrencies}
        keyExtractor={(item) => item.code}
        style={styles.currencyList}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.currencyItem,
              selectedCurrency === item.code && styles.currencyItemSelected,
            ]}
            onPress={() => setSelectedCurrency(item.code)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.currencyCode,
              selectedCurrency === item.code && styles.currencyCodeSelected,
            ]}>
              {item.code}
            </Text>
            <Text style={[
              styles.currencyLabel,
              selectedCurrency === item.code && styles.currencyLabelSelected,
            ]}>
              {item.label}
            </Text>
            {selectedCurrency === item.code && (
              <View style={styles.checkCircle}>
                <Text style={styles.checkMark}>&#x2713;</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[styles.primaryBtn, !selectedCurrency && styles.primaryBtnDisabled]}
        onPress={handleCurrencyNext}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryBtnText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderAccountStep = () => (
    <ScrollView
      style={styles.stepContent}
      contentContainerStyle={styles.scrollPadding}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Create Your First Account</Text>
      <Text style={styles.subheading}>
        Create your first account to start tracking money.
      </Text>

      <Text style={styles.fieldLabel}>Account Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Main Checking"
        placeholderTextColor="#999"
        value={accountName}
        onChangeText={setAccountName}
        autoCapitalize="words"
      />

      <Text style={styles.fieldLabel}>Account Type</Text>
      <TouchableOpacity
        style={styles.pickerBtn}
        onPress={() => setShowAccountTypePicker(!showAccountTypePicker)}
        activeOpacity={0.7}
      >
        <Text style={styles.pickerBtnText}>
          {ACCOUNT_TYPES.find((t) => t.value === accountType)?.label}
        </Text>
        <Text style={styles.pickerChevron}>{showAccountTypePicker ? '\u25B2' : '\u25BC'}</Text>
      </TouchableOpacity>
      {showAccountTypePicker && (
        <View style={styles.pickerDropdown}>
          {ACCOUNT_TYPES.map((t) => (
            <TouchableOpacity
              key={t.value}
              style={[styles.pickerOption, accountType === t.value && styles.pickerOptionSelected]}
              onPress={() => {
                setAccountType(t.value);
                setShowAccountTypePicker(false);
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.pickerOptionText, accountType === t.value && styles.pickerOptionTextSelected]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.fieldLabel}>Opening Balance</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        placeholderTextColor="#999"
        value={openingBalance}
        onChangeText={setOpeningBalance}
        keyboardType="decimal-pad"
      />

      {accountType === 'credit-card' && (
        <>
          <Text style={styles.fieldLabel}>Credit Limit</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor="#999"
            value={creditLimit}
            onChangeText={setCreditLimit}
            keyboardType="decimal-pad"
          />
        </>
      )}

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(1)} activeOpacity={0.7}>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleAccountNext} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderRecurringStep = () => {
    const accounts = getActiveAccounts();
    const incomeCategories = getCategoriesByType('income');

    if (wantsRecurring === null) {
      return (
        <View style={styles.stepContent}>
          <Text style={styles.heading}>Recurring Income</Text>
          <Text style={styles.subheading}>
            Do you have regular income like a paycheck? Set it up now or skip.
          </Text>

          <View style={styles.choiceContainer}>
            <TouchableOpacity
              style={styles.choiceCard}
              onPress={() => {
                setWantsRecurring(true);
                if (accounts.length > 0 && !recurringAccountId) {
                  setRecurringAccountId(accounts[0].id);
                }
                if (incomeCategories.length > 0 && !recurringCategoryId) {
                  setRecurringCategoryId(incomeCategories[0].id);
                }
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.choiceIcon}>&#x1F4B0;</Text>
              <Text style={styles.choiceTitle}>Set up recurring income</Text>
              <Text style={styles.choiceDesc}>Track your paycheck or other regular income</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.choiceCard, styles.choiceCardSecondary]}
              onPress={handleSkip}
              activeOpacity={0.7}
            >
              <Text style={styles.choiceIcon}>&#x23E9;</Text>
              <Text style={styles.choiceTitle}>Skip for now</Text>
              <Text style={styles.choiceDesc}>You can always add this later</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(2)} activeOpacity={0.7}>
            <Text style={styles.secondaryBtnText}>Back</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.stepContent}
        contentContainerStyle={styles.scrollPadding}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Set Up Recurring Income</Text>
        <Text style={styles.subheading}>
          Tell us about your regular income source.
        </Text>

        <Text style={styles.fieldLabel}>Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#999"
          value={recurringAmount}
          onChangeText={setRecurringAmount}
          keyboardType="decimal-pad"
        />

        <Text style={styles.fieldLabel}>Destination Account</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowAccountPicker(!showAccountPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {accounts.find((a) => a.id === recurringAccountId)?.name || 'Select account'}
          </Text>
          <Text style={styles.pickerChevron}>{showAccountPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showAccountPicker && (
          <View style={styles.pickerDropdown}>
            {accounts.map((a) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.pickerOption, recurringAccountId === a.id && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringAccountId(a.id);
                  setShowAccountPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringAccountId === a.id && styles.pickerOptionTextSelected]}>
                  {a.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Category</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {incomeCategories.find((c) => c.id === recurringCategoryId)?.name || 'Select category'}
          </Text>
          <Text style={styles.pickerChevron}>{showCategoryPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showCategoryPicker && (
          <View style={styles.pickerDropdown}>
            {incomeCategories.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.pickerOption, recurringCategoryId === c.id && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringCategoryId(c.id);
                  setShowCategoryPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringCategoryId === c.id && styles.pickerOptionTextSelected]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Source (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Employer name"
          placeholderTextColor="#999"
          value={recurringSource}
          onChangeText={setRecurringSource}
          autoCapitalize="words"
        />

        <Text style={styles.fieldLabel}>Frequency</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowFrequencyPicker(!showFrequencyPicker)}
          activeOpacity={0.7}
        >
          <Text style={styles.pickerBtnText}>
            {FREQUENCIES.find((f) => f.value === recurringFrequency)?.label}
          </Text>
          <Text style={styles.pickerChevron}>{showFrequencyPicker ? '\u25B2' : '\u25BC'}</Text>
        </TouchableOpacity>
        {showFrequencyPicker && (
          <View style={styles.pickerDropdown}>
            {FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f.value}
                style={[styles.pickerOption, recurringFrequency === f.value && styles.pickerOptionSelected]}
                onPress={() => {
                  setRecurringFrequency(f.value);
                  setShowFrequencyPicker(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.pickerOptionText, recurringFrequency === f.value && styles.pickerOptionTextSelected]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.fieldLabel}>Day of Recurrence</Text>
        <TextInput
          style={styles.input}
          placeholder={recurringFrequency === 'monthly' ? '1-31' : '1-7 (Mon-Sun)'}
          placeholderTextColor="#999"
          value={recurringDay}
          onChangeText={setRecurringDay}
          keyboardType="number-pad"
        />

        <Text style={styles.fieldLabel}>Start Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#999"
          value={recurringStartDate}
          onChangeText={setRecurringStartDate}
          autoCapitalize="none"
        />

        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => setWantsRecurring(null)}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleRecurringSubmit} activeOpacity={0.8}>
            <Text style={styles.primaryBtnText}>Finish Setup</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          {renderStepIndicator()}
          {renderStepLabel()}
          {step === 1 && renderCurrencyStep()}
          {step === 2 && renderAccountStep()}
          {step === 3 && renderRecurringStep()}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepDotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  stepDotActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  stepDotDone: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },
  stepDotText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#999',
  },
  stepDotTextActive: {
    color: '#FFFFFF',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 4,
  },
  stepLineDone: {
    backgroundColor: '#34C759',
  },
  stepLabel: {
    textAlign: 'center',
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 20,
  },
  stepContent: {
    flex: 1,
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: 15,
    color: '#8E8E93',
    lineHeight: 22,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1C1C1E',
  },
  currencyList: {
    flex: 1,
    marginBottom: 16,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 4,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
  },
  currencyItemSelected: {
    backgroundColor: '#EBF5FF',
    borderWidth: 1.5,
    borderColor: '#007AFF',
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    width: 52,
  },
  currencyCodeSelected: {
    color: '#007AFF',
  },
  currencyLabel: {
    fontSize: 15,
    color: '#636366',
    flex: 1,
  },
  currencyLabelSelected: {
    color: '#007AFF',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  pickerBtn: {
    height: 50,
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  pickerBtnText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  pickerChevron: {
    fontSize: 11,
    color: '#8E8E93',
  },
  pickerDropdown: {
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  pickerOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8ED',
  },
  pickerOptionSelected: {
    backgroundColor: '#EBF5FF',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  pickerOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  primaryBtn: {
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  primaryBtnDisabled: {
    backgroundColor: '#B0D4FF',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    paddingHorizontal: 28,
    marginRight: 12,
  },
  secondaryBtnText: {
    color: '#636366',
    fontSize: 17,
    fontWeight: '600',
  },
  btnRow: {
    flexDirection: 'row',
    marginTop: 28,
    alignItems: 'center',
  },
  choiceContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 20,
  },
  choiceCard: {
    backgroundColor: '#EBF5FF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  choiceCardSecondary: {
    backgroundColor: '#F5F5F7',
    borderColor: '#D1D1D6',
  },
  choiceIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  choiceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  choiceDesc: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
```

### src/screens/Transactions/TransactionDetailScreen.tsx
```typescript
import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { formatDisplayDate, today, getCurrentMonth, getEndOfMonth, getStartOfMonth, getNMonthsAgo } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode, Transaction, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRoute = RouteProp<RootStackParamList, 'TransactionDetail'>;

function getTypeLabel(type: string): string {
  if (type === 'expense') return 'Expense';
  if (type === 'income') return 'Income';
  return 'Transfer';
}

function getTypeColor(type: string): string {
  if (type === 'expense') return '#E5484D';
  if (type === 'income') return '#30A46C';
  return '#3B82F6';
}

function getTypeIcon(type: string): string {
  if (type === 'expense') return 'arrow-up-circle';
  if (type === 'income') return 'arrow-down-circle';
  return 'swap-horizontal-outline';
}

export default function TransactionDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();
  const { transactionId } = route.params;

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;

  const tx = useMemo(
    () => transactions.find((t) => t.id === transactionId),
    [transactions, transactionId],
  );

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Transaction', 'This action cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          useStore.getState().deleteTransaction(transactionId);
          navigation.goBack();
        },
      },
    ]);
  }, [transactionId, navigation]);

  if (!tx) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Icon name="alert-circle-outline" size={48} color="#C7C7CC" />
          <Text style={styles.notFoundText}>Transaction not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const typeColor = getTypeColor(tx.type);
  const sourceAccount = tx.sourceAccountId ? useStore.getState().getAccountById(tx.sourceAccountId) : undefined;
  const destAccount = tx.destinationAccountId ? useStore.getState().getAccountById(tx.destinationAccountId) : undefined;

  const renderField = (label: string, value: string, icon: string, color?: string) => (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIconWrap}>
        <Icon name={icon} size={18} color={color || '#8E8E93'} />
      </View>
      <View style={styles.fieldContent}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={[styles.fieldValue, color ? { color } : null]}>{value}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={[styles.typeIconCircle, { backgroundColor: typeColor + '15' }]}>
            <Icon name={getTypeIcon(tx.type)} size={32} color={typeColor} />
          </View>
          <Text style={[styles.heroAmount, { color: typeColor }]}>
            {tx.type === 'expense' ? '-' : tx.type === 'income' ? '+' : ''}
            {formatCurrency(tx.amount, currency)}
          </Text>
          <View style={[styles.typeBadge, { backgroundColor: typeColor + '15' }]}>
            <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(tx.type)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {renderField('Date', formatDisplayDate(tx.date), 'calendar-outline')}

          {tx.merchant ? renderField('Merchant', tx.merchant, 'storefront-outline') : null}

          {tx.note ? renderField('Note', tx.note, 'document-text-outline') : null}

          {tx.type === 'expense' && sourceAccount && (
            renderField('Account', sourceAccount.name, 'wallet-outline', '#007AFF')
          )}

          {tx.type === 'income' && destAccount && (
            renderField('Account', destAccount.name, 'wallet-outline', '#30A46C')
          )}

          {tx.type === 'transfer' && (
            <>
              {sourceAccount && renderField('From', sourceAccount.name, 'arrow-up-outline', '#E5484D')}
              {destAccount && renderField('To', destAccount.name, 'arrow-down-outline', '#30A46C')}
            </>
          )}

          {tx.recurringRuleId && (
            <View style={styles.recurringBadge}>
              <Icon name="repeat-outline" size={14} color="#007AFF" />
              <Text style={styles.recurringText}>Created by recurring rule</Text>
            </View>
          )}
        </View>

        {tx.lineItems.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {tx.lineItems.length > 1 ? 'Split Items' : 'Category'}
            </Text>
            {tx.lineItems.map((li, idx) => {
              const cat = useStore.getState().getCategoryById(li.categoryId);
              return (
                <View key={li.id} style={[styles.lineItem, idx > 0 && styles.lineItemBorder]}>
                  <View style={styles.lineItemLeft}>
                    {cat && (
                      <View style={[styles.lineItemIcon, { backgroundColor: cat.color + '18' }]}>
                        <Icon name={cat.icon} size={16} color={cat.color} />
                      </View>
                    )}
                    <Text style={styles.lineItemName}>{cat?.name || 'Unknown'}</Text>
                  </View>
                  <Text style={styles.lineItemAmount}>{formatCurrency(li.amount, currency)}</Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('TransactionForm', { transactionId: tx.id })}
            activeOpacity={0.7}
          >
            <Icon name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.editBtnText}>Edit Transaction</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.7}
          >
            <Icon name="trash-outline" size={20} color="#E5484D" />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 12,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  typeIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroAmount: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 8,
  },
  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fieldIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  fieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#AEAEB2',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  recurringText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lineItemBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F0F0F2',
  },
  lineItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  lineItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  lineItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  lineItemAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3A3A3C',
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  editBtn: {
    height: 52,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteBtn: {
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteBtnText: {
    color: '#E5484D',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

### src/screens/Transactions/TransactionFormScreen.tsx
```typescript
import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { formatDisplayDate, today, getCurrentMonth, getEndOfMonth, getStartOfMonth, getNMonthsAgo } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode, Transaction, Category, TransactionType, TransactionLineItem } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRoute = RouteProp<RootStackParamList, 'TransactionForm'>;

const TYPE_OPTIONS: Array<{ value: TransactionType; label: string; icon: string; color: string }> = [
  { value: 'expense', label: 'Expense', icon: 'arrow-up-circle', color: '#E5484D' },
  { value: 'income', label: 'Income', icon: 'arrow-down-circle', color: '#30A46C' },
  { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal', color: '#3B82F6' },
];

export default function TransactionFormScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();
  const { transactionId, type: prefillType, prefill } = route.params || {};

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const expenseCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const incomeCategories = useMemo(
    () => categories
      .filter((c) => c.type === 'income')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const existingTx = useMemo(
    () => transactionId ? transactions.find((t) => t.id === transactionId) : undefined,
    [transactions, transactionId],
  );

  const isEditing = !!existingTx;

  const [txType, setTxType] = useState<TransactionType>(existingTx?.type || prefillType || prefill?.type || 'expense');
  const [amount, setAmount] = useState(() => {
    if (existingTx) return String(existingTx.amount / 100);
    if (prefill?.amount) return String(prefill.amount / 100);
    return '';
  });
  const [date, setDate] = useState(existingTx?.date || prefill?.date || today());
  const [merchant, setMerchant] = useState(existingTx?.merchant || prefill?.merchant || '');
  const [note, setNote] = useState(existingTx?.note || prefill?.note || '');
  const [sourceAccountId, setSourceAccountId] = useState<string | null>(existingTx?.sourceAccountId || prefill?.sourceAccountId || (accounts.length > 0 ? accounts[0].id : null));
  const [destinationAccountId, setDestinationAccountId] = useState<string | null>(existingTx?.destinationAccountId || prefill?.destinationAccountId || null);
  const [lineItems, setLineItems] = useState<Array<{ amount: string; categoryId: string }>>(() => {
    if (existingTx && existingTx.lineItems.length > 0) {
      return existingTx.lineItems.map((li) => ({
        amount: String(li.amount / 100),
        categoryId: li.categoryId,
      }));
    }
    if (prefill?.lineItems && prefill.lineItems.length > 0) {
      return prefill.lineItems.map((li) => ({
        amount: String(li.amount / 100),
        categoryId: li.categoryId,
      }));
    }
    return [{ amount: '', categoryId: '' }];
  });

  const [showSourcePicker, setShowSourcePicker] = useState(false);
  const [showDestPicker, setShowDestPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState<number | null>(null);
  const availableCategories = useMemo(() => {
    if (txType === 'income') return incomeCategories;
    return expenseCategories;
  }, [txType, expenseCategories, incomeCategories]);

  const isSplit = lineItems.length > 1;

  const handleAddSplitItem = useCallback(() => {
    setLineItems((prev) => [...prev, { amount: '', categoryId: '' }]);
  }, []);

  const handleRemoveSplitItem = useCallback((index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleLineItemChange = useCallback((index: number, field: 'amount' | 'categoryId', value: string) => {
    setLineItems((prev) => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }, []);

  const handleRecurringPrompt = useCallback(() => {
    if (!existingTx?.recurringRuleId) {
      handleSave(null);
      return;
    }

    Alert.alert(
      'Edit Recurring Transaction',
      'This transaction was created by a recurring rule.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'This instance only',
          onPress: () => handleSave('this'),
        },
        {
          text: 'This and all future',
          onPress: () => handleSave('future'),
        },
      ],
    );
  }, [existingTx]);

  const handleSave = useCallback((recurring: 'this' | 'future' | null) => {
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than zero.');
      return;
    }

    if (txType !== 'transfer') {
      const hasCategory = lineItems.some((li) => li.categoryId);
      if (!hasCategory) {
        Alert.alert('Category Required', 'Please select at least one category.');
        return;
      }
    }

    if ((txType === 'expense' || txType === 'transfer') && !sourceAccountId) {
      Alert.alert('Account Required', 'Please select a source account.');
      return;
    }

    if ((txType === 'income' || txType === 'transfer') && !destinationAccountId) {
      Alert.alert('Account Required', 'Please select a destination account.');
      return;
    }

    const amountCents = toCents(parsedAmount, currency);

    const resolvedLineItems = txType === 'transfer'
      ? []
      : lineItems
        .filter((li) => li.categoryId)
        .map((li) => ({
          amount: li.amount ? toCents(parseFloat(li.amount) || 0, currency) : amountCents,
          categoryId: li.categoryId,
        }));

    if (txType !== 'transfer' && resolvedLineItems.length === 1 && resolvedLineItems[0].amount !== amountCents) {
      resolvedLineItems[0].amount = amountCents;
    }

    const data = {
      amount: amountCents,
      date,
      type: txType,
      note,
      merchant,
      sourceAccountId: (txType === 'expense' || txType === 'transfer') ? sourceAccountId : null,
      destinationAccountId: (txType === 'income' || txType === 'transfer') ? destinationAccountId : null,
      lineItems: resolvedLineItems,
    };

    if (isEditing && existingTx) {
      if (recurring === 'this' && existingTx.recurringRuleId) {
        useStore.getState().updateTransaction(existingTx.id, data);
        const tx = useStore.getState().transactions.find((t) => t.id === existingTx.id);
        if (tx) {
          const updatedTransactions = useStore.getState().transactions.map((t) =>
            t.id === existingTx.id ? { ...t, recurringRuleId: null } : t,
          );
          useStore.setState({ transactions: updatedTransactions });
        }
      } else if (recurring === 'future' && existingTx.recurringRuleId) {
        useStore.getState().updateTransaction(existingTx.id, data);
        useStore.getState().updateRecurringRule(existingTx.recurringRuleId, {
          amount: amountCents,
          merchant: merchant || undefined,
        });
      } else {
        useStore.getState().updateTransaction(existingTx.id, data);
      }
    } else {
      useStore.getState().createTransaction(data);
    }

    navigation.goBack();
  }, [amount, txType, lineItems, sourceAccountId, destinationAccountId, date, note, merchant, currency, isEditing, existingTx, navigation]);

  const renderAccountPicker = (
    visible: boolean,
    onClose: () => void,
    selectedId: string | null,
    onSelect: (id: string) => void,
    title: string,
  ) => (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
          {accounts.map((acc) => (
            <TouchableOpacity
              key={acc.id}
              style={[styles.modalOption, selectedId === acc.id && styles.modalOptionActive]}
              onPress={() => { onSelect(acc.id); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={styles.modalOptionLeft}>
                <Icon name="wallet-outline" size={20} color={selectedId === acc.id ? '#007AFF' : '#636366'} />
                <Text style={[styles.modalOptionText, selectedId === acc.id && styles.modalOptionTextActive]}>
                  {acc.name}
                </Text>
              </View>
              {selectedId === acc.id && <Icon name="checkmark-circle" size={22} color="#007AFF" />}
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderCategoryPicker = () => (
    <Modal visible={showCategoryPicker !== null} transparent animationType="slide">
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCategoryPicker(null)}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Select Category</Text>
          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {availableCategories.map((cat) => {
              const isSelected = showCategoryPicker !== null && lineItems[showCategoryPicker]?.categoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.modalOption, isSelected && styles.modalOptionActive]}
                  onPress={() => {
                    if (showCategoryPicker !== null) {
                      handleLineItemChange(showCategoryPicker, 'categoryId', cat.id);
                      setShowCategoryPicker(null);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.modalOptionLeft}>
                    <View style={[styles.catIconSmall, { backgroundColor: cat.color + '18' }]}>
                      <Icon name={cat.icon} size={16} color={cat.color} />
                    </View>
                    <Text style={[styles.modalOptionText, isSelected && styles.modalOptionTextActive]}>
                      {cat.name}
                    </Text>
                  </View>
                  {isSelected && <Icon name="checkmark-circle" size={22} color={cat.color} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const getSelectedAccountName = (id: string | null) => {
    if (!id) return 'Select account';
    const acc = accounts.find((a) => a.id === id);
    return acc?.name || 'Select account';
  };

  const getSelectedCategoryName = (catId: string) => {
    if (!catId) return 'Select category';
    const cat = categories.find((c) => c.id === catId);
    return cat?.name || 'Select category';
  };

  const getSelectedCategoryColor = (catId: string) => {
    if (!catId) return '#8E8E93';
    const cat = categories.find((c) => c.id === catId);
    return cat?.color || '#8E8E93';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.typeSelector}>
          {TYPE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.typeBtn, txType === opt.value && { backgroundColor: opt.color + '12', borderColor: opt.color }]}
              onPress={() => setTxType(opt.value)}
              activeOpacity={0.7}
            >
              <Icon name={opt.icon} size={20} color={txType === opt.value ? opt.color : '#AEAEB2'} />
              <Text style={[styles.typeBtnText, txType === opt.value && { color: opt.color, fontWeight: '700' }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#D1D1D6"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Details</Text>

          <Text style={styles.fieldLabel}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#AEAEB2"
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.fieldLabel}>Merchant</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Grocery Store"
            placeholderTextColor="#AEAEB2"
            value={merchant}
            onChangeText={setMerchant}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Note</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            placeholder="Optional note..."
            placeholderTextColor="#AEAEB2"
            value={note}
            onChangeText={setNote}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Accounts</Text>

          {(txType === 'expense' || txType === 'transfer') && (
            <>
              <Text style={styles.fieldLabel}>{txType === 'transfer' ? 'From Account' : 'Account'}</Text>
              <TouchableOpacity
                style={styles.selectorBtn}
                onPress={() => setShowSourcePicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.selectorLeft}>
                  <Icon name="wallet-outline" size={18} color="#007AFF" />
                  <Text style={styles.selectorText}>{getSelectedAccountName(sourceAccountId)}</Text>
                </View>
                <Icon name="chevron-forward" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            </>
          )}

          {(txType === 'income' || txType === 'transfer') && (
            <>
              <Text style={styles.fieldLabel}>{txType === 'transfer' ? 'To Account' : 'Account'}</Text>
              <TouchableOpacity
                style={styles.selectorBtn}
                onPress={() => setShowDestPicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.selectorLeft}>
                  <Icon name="wallet-outline" size={18} color="#30A46C" />
                  <Text style={styles.selectorText}>{getSelectedAccountName(destinationAccountId)}</Text>
                </View>
                <Icon name="chevron-forward" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            </>
          )}
        </View>

        {txType !== 'transfer' && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>
                {isSplit ? 'Split Categories' : 'Category'}
              </Text>
              <TouchableOpacity onPress={handleAddSplitItem} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <View style={styles.addSplitBtn}>
                  <Icon name="add" size={16} color="#007AFF" />
                  <Text style={styles.addSplitText}>Split</Text>
                </View>
              </TouchableOpacity>
            </View>

            {lineItems.map((item, idx) => (
              <View key={idx} style={styles.lineItemRow}>
                <TouchableOpacity
                  style={[styles.catSelector, { borderColor: getSelectedCategoryColor(item.categoryId) + '40' }]}
                  onPress={() => setShowCategoryPicker(idx)}
                  activeOpacity={0.7}
                >
                  {item.categoryId ? (
                    <View style={styles.catSelectorInner}>
                      <View style={[styles.catDotSmall, { backgroundColor: getSelectedCategoryColor(item.categoryId) }]} />
                      <Text style={styles.catSelectorText}>{getSelectedCategoryName(item.categoryId)}</Text>
                    </View>
                  ) : (
                    <Text style={styles.catSelectorPlaceholder}>Select category</Text>
                  )}
                  <Icon name="chevron-down" size={16} color="#C7C7CC" />
                </TouchableOpacity>

                {isSplit && (
                  <View style={styles.splitAmountRow}>
                    <TextInput
                      style={styles.splitAmountInput}
                      placeholder="0.00"
                      placeholderTextColor="#AEAEB2"
                      value={item.amount}
                      onChangeText={(v) => handleLineItemChange(idx, 'amount', v)}
                      keyboardType="decimal-pad"
                    />
                    {lineItems.length > 1 && (
                      <TouchableOpacity
                        onPress={() => handleRemoveSplitItem(idx)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Icon name="close-circle" size={20} color="#E5484D" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {isEditing && existingTx?.recurringRuleId && (
          <View style={styles.recurringNote}>
            <Icon name="repeat-outline" size={16} color="#007AFF" />
            <Text style={styles.recurringNoteText}>
              This transaction is linked to a recurring rule. Editing will prompt you to choose scope.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => {
            if (isEditing && existingTx?.recurringRuleId) {
              handleRecurringPrompt();
            } else {
              handleSave(null);
            }
          }}
          activeOpacity={0.8}
        >
          <Icon name={isEditing ? 'checkmark-circle' : 'add-circle'} size={22} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>
            {isEditing ? 'Save Changes' : 'Create Transaction'}
          </Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {renderAccountPicker(showSourcePicker, () => setShowSourcePicker(false), sourceAccountId, setSourceAccountId, txType === 'transfer' ? 'From Account' : 'Account')}
      {renderAccountPicker(showDestPicker, () => setShowDestPicker(false), destinationAccountId, setDestinationAccountId, txType === 'transfer' ? 'To Account' : 'Account')}
      {renderCategoryPicker()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  typeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E8E8ED',
    gap: 6,
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#AEAEB2',
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1C1E',
    textAlign: 'center',
    minWidth: 180,
    letterSpacing: -1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  noteInput: {
    height: 80,
    paddingTop: 12,
  },
  selectorBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectorText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
  addSplitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  addSplitText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  lineItemRow: {
    marginBottom: 10,
  },
  catSelector: {
    height: 46,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  catSelectorInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  catSelectorText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  catSelectorPlaceholder: {
    fontSize: 15,
    color: '#AEAEB2',
  },
  splitAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  splitAmountInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: '#E8E8ED',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  recurringNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EBF5FF',
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  recurringNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
    lineHeight: 18,
  },
  saveBtn: {
    height: 54,
    backgroundColor: '#007AFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    gap: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  cancelBtn: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
  },
  cancelBtnText: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '60%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  modalScroll: {
    maxHeight: 320,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F2',
  },
  modalOptionActive: {
    backgroundColor: '#F8F8FA',
  },
  modalOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  modalOptionTextActive: {
    color: '#007AFF',
    fontWeight: '700',
  },
  catIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### src/screens/Transactions/TransactionsScreen.tsx
```typescript
import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet, SafeAreaView, Alert, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useStore } from '../../store/useStore';
import { formatCurrency, toCents } from '../../utils/currency';
import { formatDisplayDate, today, getCurrentMonth, getEndOfMonth, getStartOfMonth, getNMonthsAgo } from '../../utils/dates';
import { RootStackParamList, MainTabParamList, CurrencyCode, Transaction, Category } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRoute = RouteProp<MainTabParamList, 'Transactions'>;

type DatePreset = 'this-month' | 'last-month' | 'last-3-months' | 'custom';

const DATE_PRESETS: Array<{ key: DatePreset; label: string }> = [
  { key: 'this-month', label: 'This Month' },
  { key: 'last-month', label: 'Last Month' },
  { key: 'last-3-months', label: 'Last 3 Months' },
  { key: 'custom', label: 'Custom' },
];

function getAmountColor(type: string): string {
  if (type === 'expense') return '#E5484D';
  if (type === 'income') return '#30A46C';
  return '#3B82F6';
}

function getAmountPrefix(type: string): string {
  if (type === 'expense') return '-';
  if (type === 'income') return '+';
  return '';
}

export default function TransactionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();

  const transactions = useStore((s) => s.transactions);
  const currency = useStore((s) => s.settings.currency) as CurrencyCode;
  const allAccounts = useStore((s) => s.accounts);
  const categories = useStore((s) => s.categories);

  const accounts = useMemo(
    () => allAccounts.filter((a) => a.status === 'active'),
    [allAccounts],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('this-month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(new Set());
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set(['expense', 'income', 'transfer']));

  const dateRange = useMemo(() => {
    if (datePreset === 'this-month') {
      const m = getCurrentMonth();
      return { start: getStartOfMonth(m), end: getEndOfMonth(m) };
    }
    if (datePreset === 'last-month') {
      const m = getNMonthsAgo(1);
      return { start: getStartOfMonth(m), end: getEndOfMonth(m) };
    }
    if (datePreset === 'last-3-months') {
      const mStart = getNMonthsAgo(2);
      const mEnd = getCurrentMonth();
      return { start: getStartOfMonth(mStart), end: getEndOfMonth(mEnd) };
    }
    return {
      start: customStart || '2000-01-01',
      end: customEnd || '2099-12-31',
    };
  }, [datePreset, customStart, customEnd]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return [...transactions]
      .filter((tx) => {
        if (tx.date < dateRange.start || tx.date > dateRange.end) return false;
        if (!selectedTypes.has(tx.type)) return false;
        if (selectedCategories.size > 0) {
          const hasCat = tx.lineItems.some((li) => selectedCategories.has(li.categoryId));
          if (!hasCat) return false;
        }
        if (selectedAccounts.size > 0) {
          const inAccount =
            (tx.sourceAccountId && selectedAccounts.has(tx.sourceAccountId)) ||
            (tx.destinationAccountId && selectedAccounts.has(tx.destinationAccountId));
          if (!inAccount) return false;
        }
        if (query) {
          const matchesMerchant = tx.merchant.toLowerCase().includes(query);
          const matchesNote = tx.note.toLowerCase().includes(query);
          if (!matchesMerchant && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, dateRange, selectedTypes, selectedCategories, selectedAccounts, searchQuery]);

  const toggleSetItem = useCallback((set: Set<string>, item: string): Set<string> => {
    const next = new Set(set);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    return next;
  }, []);

  const handleDelete = useCallback((tx: Transaction) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => useStore.getState().deleteTransaction(tx.id),
      },
    ]);
  }, []);

  const handleLongPress = useCallback((tx: Transaction) => {
    Alert.alert('Transaction', undefined, [
      {
        text: 'Edit',
        onPress: () => navigation.navigate('TransactionForm', { transactionId: tx.id }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDelete(tx),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [navigation, handleDelete]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategories.size > 0) count++;
    if (selectedAccounts.size > 0) count++;
    if (selectedTypes.size < 3) count++;
    return count;
  }, [selectedCategories, selectedAccounts, selectedTypes]);

  const renderTransaction = useCallback(({ item: tx }: { item: Transaction }) => {
    const cat = tx.lineItems.length > 0 ? useStore.getState().getCategoryById(tx.lineItems[0].categoryId) : undefined;
    const accountId = tx.sourceAccountId || tx.destinationAccountId;
    const account = accountId ? useStore.getState().getAccountById(accountId) : undefined;
    const amountColor = getAmountColor(tx.type);
    const prefix = getAmountPrefix(tx.type);
    const displayText = tx.merchant || tx.note || '';
    const truncated = displayText.length > 28 ? displayText.substring(0, 28) + '...' : displayText;

    return (
      <TouchableOpacity
        style={styles.txCard}
        onPress={() => navigation.navigate('TransactionDetail', { transactionId: tx.id })}
        onLongPress={() => handleLongPress(tx)}
        activeOpacity={0.7}
        delayLongPress={400}
      >
        <View style={styles.txLeft}>
          {cat ? (
            <View style={[styles.txIconCircle, { backgroundColor: cat.color + '18' }]}>
              <Icon name={cat.icon} size={20} color={cat.color} />
            </View>
          ) : (
            <View style={[styles.txIconCircle, { backgroundColor: '#F0F0F0' }]}>
              <Icon name="swap-horizontal" size={20} color="#8E8E93" />
            </View>
          )}
          <View style={styles.txInfo}>
            <View style={styles.txTopRow}>
              {cat && (
                <View style={styles.txCatRow}>
                  <View style={[styles.txCatDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.txCatName} numberOfLines={1}>{cat.name}</Text>
                </View>
              )}
              {!cat && tx.type === 'transfer' && (
                <Text style={styles.txCatName}>Transfer</Text>
              )}
            </View>
            {truncated ? (
              <Text style={styles.txMerchant} numberOfLines={1}>{truncated}</Text>
            ) : null}
            <View style={styles.txBottomRow}>
              <Text style={styles.txDate}>{formatDisplayDate(tx.date)}</Text>
              {account && (
                <Text style={styles.txAccount}>{account.name}</Text>
              )}
            </View>
          </View>
        </View>
        <Text style={[styles.txAmount, { color: amountColor }]}>
          {prefix}{formatCurrency(tx.amount, currency)}
        </Text>
      </TouchableOpacity>
    );
  }, [currency, navigation, handleLongPress]);

  const renderFilters = () => (
    <View style={styles.filtersPanel}>
      <Text style={styles.filterSectionTitle}>Date Range</Text>
      <View style={styles.chipRow}>
        {DATE_PRESETS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.chip, datePreset === p.key && styles.chipActive]}
            onPress={() => setDatePreset(p.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, datePreset === p.key && styles.chipTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {datePreset === 'custom' && (
        <View style={styles.customDateRow}>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={customStart}
            onChangeText={setCustomStart}
          />
          <Text style={styles.dateSep}>to</Text>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={customEnd}
            onChangeText={setCustomEnd}
          />
        </View>
      )}

      <Text style={styles.filterSectionTitle}>Type</Text>
      <View style={styles.chipRow}>
        {(['expense', 'income', 'transfer'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.chip, selectedTypes.has(t) && styles.chipActive]}
            onPress={() => setSelectedTypes(toggleSetItem(selectedTypes, t))}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selectedTypes.has(t) && styles.chipTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.filterSectionTitle}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, selectedCategories.has(cat.id) && { backgroundColor: cat.color + '20', borderColor: cat.color }]}
            onPress={() => setSelectedCategories(toggleSetItem(selectedCategories, cat.id))}
            activeOpacity={0.7}
          >
            <View style={[styles.miniDot, { backgroundColor: cat.color }]} />
            <Text style={[styles.chipText, selectedCategories.has(cat.id) && { color: cat.color, fontWeight: '600' }]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.filterSectionTitle}>Account</Text>
      <View style={styles.chipRow}>
        {accounts.map((acc) => (
          <TouchableOpacity
            key={acc.id}
            style={[styles.chip, selectedAccounts.has(acc.id) && styles.chipActive]}
            onPress={() => setSelectedAccounts(toggleSetItem(selectedAccounts, acc.id))}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selectedAccounts.has(acc.id) && styles.chipTextActive]}>
              {acc.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeFilterCount > 0 && (
        <TouchableOpacity
          style={styles.clearFiltersBtn}
          onPress={() => {
            setSelectedCategories(new Set());
            setSelectedAccounts(new Set());
            setSelectedTypes(new Set(['expense', 'income', 'transfer']));
            setDatePreset('this-month');
            setCustomStart('');
            setCustomEnd('');
          }}
          activeOpacity={0.7}
        >
          <Icon name="close-circle-outline" size={16} color="#E5484D" />
          <Text style={styles.clearFiltersText}>Clear all filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Transactions</Text>
          <Text style={styles.count}>{filteredTransactions.length} results</Text>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Icon name="search-outline" size={18} color="#8E8E93" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search merchant or note..."
              placeholderTextColor="#AEAEB2"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Icon name="close-circle" size={18} color="#C7C7CC" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.filterToggle, filtersVisible && styles.filterToggleActive]}
            onPress={() => setFiltersVisible(!filtersVisible)}
            activeOpacity={0.7}
          >
            <Icon name="options-outline" size={20} color={filtersVisible ? '#FFFFFF' : '#007AFF'} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {filtersVisible && renderFilters()}

        <FlatList
          data={filteredTransactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <Icon name="receipt-outline" size={36} color="#C7C7CC" />
              </View>
              <Text style={styles.emptyTitle}>No transactions found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Try a different search term' : 'Adjust your filters or add a transaction'}
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.8,
  },
  count: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#1C1C1E',
    height: 44,
  },
  filterToggle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  filterToggleActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#E5484D',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  filtersPanel: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E8E8ED',
  },
  filterSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  chipScroll: {
    marginBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F5F5F7',
    borderWidth: 1,
    borderColor: '#E8E8ED',
    marginRight: 4,
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: '#EBF5FF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3A3A3C',
  },
  chipTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  customDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  dateInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#D1D1D6',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1C1C1E',
    backgroundColor: '#FAFAFA',
  },
  dateSep: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 4,
  },
  clearFiltersText: {
    fontSize: 13,
    color: '#E5484D',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F0F0F2',
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  txIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  txCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txCatDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 5,
  },
  txCatName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  txMerchant: {
    fontSize: 13,
    color: '#636366',
    marginBottom: 2,
  },
  txBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txDate: {
    fontSize: 12,
    color: '#AEAEB2',
    fontWeight: '500',
  },
  txAccount: {
    fontSize: 11,
    color: '#C7C7CC',
    fontWeight: '500',
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#F0F0F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#3A3A3C',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#AEAEB2',
    textAlign: 'center',
    maxWidth: 260,
  },
});
```

### src/services/shorthandParser.ts
```typescript
import { Category, Account, ShorthandParseResult } from '../types';

const CURRENCY_SYMBOLS = ['$', '\u20AC', '\u00A3', '\u00A5', '\u20B9', '\u20A9', '\u20BA', '\u20B1', '\u20A6', '\u20AA'];

export function parseShorthand(
  input: string,
  categories: Category[],
  accounts: Account[],
  merchantHistory: string[],
  categoryUsageCount: Record<string, number>,
): ShorthandParseResult {
  const result: ShorthandParseResult = {
    amount: 0,
    categoryId: null,
    categoryName: null,
    merchant: '',
    accountId: null,
    accountName: null,
    note: '',
    confidence: 'low',
  };

  const trimmed = input.trim();
  if (!trimmed) { return result; }

  const { amount, remaining } = extractAmount(trimmed);
  result.amount = amount;

  if (amount === 0) { return result; }

  const parts = remaining.trim();

  const fromMatch = parts.match(/\bfrom\s+(.+)$/i);
  let textWithoutAccount = parts;
  if (fromMatch) {
    const accountName = fromMatch[1].trim();
    const matchedAccount = findAccount(accountName, accounts);
    if (matchedAccount) {
      result.accountId = matchedAccount.id;
      result.accountName = matchedAccount.name;
    }
    textWithoutAccount = parts.replace(/\bfrom\s+.+$/i, '').trim();
  }

  const atMatch = textWithoutAccount.match(/\bat\s+(.+)$/i);
  let textWithoutMerchant = textWithoutAccount;
  if (atMatch) {
    result.merchant = atMatch[1].trim();
    textWithoutMerchant = textWithoutAccount.replace(/\bat\s+.+$/i, '').trim();
  }

  if (textWithoutMerchant) {
    const categoryMatch = findCategory(textWithoutMerchant, categories, categoryUsageCount);
    if (categoryMatch) {
      result.categoryId = categoryMatch.id;
      result.categoryName = categoryMatch.name;
      result.confidence = 'high';
    } else if (!result.merchant) {
      const merchantMatch = findMerchant(textWithoutMerchant, merchantHistory);
      if (merchantMatch) {
        result.merchant = merchantMatch;
        result.confidence = 'medium';
      } else {
        result.merchant = textWithoutMerchant;
        result.confidence = 'low';
      }
    } else {
      result.note = textWithoutMerchant;
      result.confidence = result.merchant ? 'medium' : 'low';
    }
  }

  if (result.categoryId && result.amount > 0) {
    result.confidence = 'high';
  } else if (result.amount > 0) {
    result.confidence = 'medium';
  }

  return result;
}

function extractAmount(input: string): { amount: number; remaining: string } {
  const symbolPattern = CURRENCY_SYMBOLS.map(s => `\\${s}`).join('|');
  const amountRegex = new RegExp(
    `(?:${symbolPattern})?\\s*(\\d+(?:[.,]\\d{1,2})?)\\s*(?:${symbolPattern})?`,
    'i'
  );

  const match = input.match(amountRegex);
  if (!match) { return { amount: 0, remaining: input }; }

  const amountStr = match[1].replace(',', '.');
  const amount = Math.round(parseFloat(amountStr) * 100);
  const remaining = input.replace(match[0], '').trim();

  return { amount, remaining };
}

function findCategory(
  text: string,
  categories: Category[],
  usageCount: Record<string, number>,
): Category | null {
  const lower = text.toLowerCase();

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const exactMatch = expenseCategories.find(c =>
    c.keywords.some(k => k.toLowerCase() === lower)
  );
  if (exactMatch) { return exactMatch; }

  const partialMatches = expenseCategories.filter(c =>
    c.keywords.some(k => k.toLowerCase().startsWith(lower)) ||
    c.name.toLowerCase().startsWith(lower)
  );

  if (partialMatches.length === 0) { return null; }
  if (partialMatches.length === 1) { return partialMatches[0]; }

  partialMatches.sort((a, b) => {
    const aCount = usageCount[a.id] || 0;
    const bCount = usageCount[b.id] || 0;
    if (bCount !== aCount) { return bCount - aCount; }
    return a.name.localeCompare(b.name);
  });

  return partialMatches[0];
}

function findAccount(text: string, accounts: Account[]): Account | null {
  const lower = text.toLowerCase();
  const active = accounts.filter(a => a.status === 'active');

  return active.find(a => a.name.toLowerCase() === lower) ||
    active.find(a => a.name.toLowerCase().startsWith(lower)) ||
    null;
}

function findMerchant(text: string, merchantHistory: string[]): string | null {
  const lower = text.toLowerCase();
  return merchantHistory.find(m => m.toLowerCase() === lower) ||
    merchantHistory.find(m => m.toLowerCase().startsWith(lower)) ||
    null;
}
```

### src/store/storage.ts
```typescript
import { MMKV } from 'react-native-mmkv';

const STORE_KEY = 'money-app-store';

const DATA_KEYS = [
  'settings',
  'accounts',
  'transactions',
  'categories',
  'budgetRules',
  'recurringRules',
] as const;

let _mmkv: MMKV | null = null;

function getMMKV(): MMKV | null {
  if (!_mmkv) {
    try {
      _mmkv = new MMKV({ id: 'money-app' });
    } catch {
      return null;
    }
  }
  return _mmkv;
}

export function loadPersistedState(): Record<string, unknown> | null {
  const mmkv = getMMKV();
  if (!mmkv) return null;
  const raw = mmkv.getString(STORE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistState(state: Record<string, unknown>): void {
  const mmkv = getMMKV();
  if (!mmkv) return;
  const data: Record<string, unknown> = {};
  for (const key of DATA_KEYS) {
    if (key in state) {
      data[key] = state[key];
    }
  }
  mmkv.set(STORE_KEY, JSON.stringify(data));
}
```

### src/store/useStore.ts
```typescript
import { create } from 'zustand';
import { loadPersistedState, persistState } from './storage';
import {
  Account,
  Transaction,
  TransactionLineItem,
  Category,
  BudgetRule,
  RecurringRule,
  AppSettings,
  CurrencyCode,
  AccountType,
  TransactionType,
  RecurringRuleType,
  RecurringFrequency,
  RecurringCreationResult,
} from '../types';
import { generateId } from '../utils/id';
import { today, getCurrentMonth, getMonthFromDate, resolveRecurrenceDate, formatDate, isBeforeOrEqual, isBefore, isAfter, addDays, getLastDayOfMonth } from '../utils/dates';
import { createDefaultCategories } from '../data/defaultCategories';

interface StoreState {
  settings: AppSettings;
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  budgetRules: BudgetRule[];
  recurringRules: RecurringRule[];

  // Settings
  setCurrency: (currency: CurrencyCode) => void;
  completeSetup: () => void;

  // Accounts
  createAccount: (name: string, type: AccountType, openingBalance: number, creditLimit?: number) => Account;
  updateAccount: (id: string, updates: Partial<Pick<Account, 'name' | 'creditLimit'>>) => void;
  closeAccount: (id: string) => boolean;
  getActiveAccounts: () => Account[];
  getAccountById: (id: string) => Account | undefined;

  // Categories
  initializeDefaultCategories: () => void;
  createCategory: (name: string, type: 'expense' | 'income', icon: string, color: string, keywords?: string[]) => Category;
  updateCategory: (id: string, updates: Partial<Pick<Category, 'name' | 'icon' | 'color' | 'keywords'>>) => void;
  deleteCategory: (id: string, reassignToId?: string) => boolean;
  reorderCategories: (orderedIds: string[]) => void;
  getCategoriesByType: (type: 'expense' | 'income') => Category[];
  getCategoryById: (id: string) => Category | undefined;
  getTransactionCountForCategory: (categoryId: string) => number;

  // Transactions
  createTransaction: (data: {
    amount: number;
    date: string;
    type: TransactionType;
    note?: string;
    merchant?: string;
    sourceAccountId?: string | null;
    destinationAccountId?: string | null;
    lineItems: Array<{ amount: number; categoryId: string }>;
    recurringRuleId?: string | null;
  }) => Transaction;
  updateTransaction: (id: string, data: {
    amount: number;
    date: string;
    type: TransactionType;
    note?: string;
    merchant?: string;
    sourceAccountId?: string | null;
    destinationAccountId?: string | null;
    lineItems: Array<{ amount: number; categoryId: string }>;
  }) => void;
  deleteTransaction: (id: string) => void;
  getTransactionById: (id: string) => Transaction | undefined;
  getRecentTransactions: (limit: number) => Transaction[];
  getTransactionsForAccount: (accountId: string) => Transaction[];
  getTransactionsForDateRange: (start: string, end: string) => Transaction[];
  getMerchantHistory: () => string[];

  // Budget Rules
  setBudgetRule: (categoryId: string, monthlyLimit: number, month?: string) => BudgetRule;
  deleteBudgetRule: (id: string) => void;
  getBudgetForCategory: (categoryId: string, month?: string) => BudgetRule | undefined;
  getSpentForCategory: (categoryId: string, month: string) => number;

  // Recurring Rules
  createRecurringRule: (data: {
    type: RecurringRuleType;
    amount: number;
    accountId: string;
    categoryId: string;
    merchant?: string;
    frequency: RecurringFrequency;
    dayOfRecurrence: number;
    startDate: string;
    endDate?: string | null;
  }) => RecurringRule;
  updateRecurringRule: (id: string, updates: Partial<Omit<RecurringRule, 'id' | 'lastProcessedDate'>>) => void;
  toggleRecurringRule: (id: string) => void;
  deleteRecurringRule: (id: string) => void;
  processRecurringRules: () => RecurringCreationResult[];

  // Net Worth
  getNetWorth: () => number;
}

const persisted = loadPersistedState();

const initialData = {
  settings: {
    currency: null as CurrencyCode | null,
    setupCompleted: false,
    lastLaunchDate: null as string | null,
  },
  accounts: [] as Account[],
  transactions: [] as Transaction[],
  categories: [] as Category[],
  budgetRules: [] as BudgetRule[],
  recurringRules: [] as RecurringRule[],
  ...(persisted as Partial<StoreState> | null),
};

export const useStore = create<StoreState>()(
  (set, get) => ({
    settings: initialData.settings as AppSettings,
    accounts: initialData.accounts,
    transactions: initialData.transactions,
    categories: initialData.categories,
    budgetRules: initialData.budgetRules,
    recurringRules: initialData.recurringRules,

      // ---- Settings ----
      setCurrency: (currency) => set((state) => ({
        settings: { ...state.settings, currency },
      })),

      completeSetup: () => set((state) => ({
        settings: { ...state.settings, setupCompleted: true, lastLaunchDate: today() },
      })),

      // ---- Accounts ----
      createAccount: (name, type, openingBalance, creditLimit = 0) => {
        const account: Account = {
          id: generateId(),
          name,
          type,
          balance: openingBalance,
          creditLimit: type === 'credit-card' ? creditLimit : 0,
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ accounts: [...state.accounts, account] }));
        return account;
      },

      updateAccount: (id, updates) => set((state) => ({
        accounts: state.accounts.map((a) =>
          a.id === id ? { ...a, ...updates } : a
        ),
      })),

      closeAccount: (id) => {
        const state = get();
        const activeCount = state.accounts.filter((a) => a.status === 'active').length;
        if (activeCount <= 1) { return false; }
        set((s) => ({
          accounts: s.accounts.map((a) =>
            a.id === id ? { ...a, status: 'closed' as const } : a
          ),
        }));
        return true;
      },

      getActiveAccounts: () => get().accounts.filter((a) => a.status === 'active'),

      getAccountById: (id) => get().accounts.find((a) => a.id === id),

      // ---- Categories ----
      initializeDefaultCategories: () => {
        const state = get();
        if (state.categories.length === 0) {
          set({ categories: createDefaultCategories() });
        }
      },

      createCategory: (name, type, icon, color, keywords = []) => {
        const state = get();
        const sameType = state.categories.filter((c) => c.type === type);
        const category: Category = {
          id: generateId(),
          name,
          type,
          icon,
          color,
          keywords: keywords.length > 0 ? keywords : [name.toLowerCase()],
          sortOrder: sameType.length,
          isDefault: false,
        };
        set((s) => ({ categories: [...s.categories, category] }));
        return category;
      },

      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),

      deleteCategory: (id, reassignToId) => {
        const state = get();
        const txCount = state.getTransactionCountForCategory(id);

        if (txCount > 0 && !reassignToId) { return false; }

        if (txCount > 0 && reassignToId) {
          set((s) => ({
            transactions: s.transactions.map((tx) => ({
              ...tx,
              lineItems: tx.lineItems.map((li) =>
                li.categoryId === id ? { ...li, categoryId: reassignToId } : li
              ),
            })),
          }));
        }

        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          budgetRules: s.budgetRules.filter((b) => b.categoryId !== id),
        }));
        return true;
      },

      reorderCategories: (orderedIds) => set((state) => ({
        categories: state.categories.map((c) => {
          const index = orderedIds.indexOf(c.id);
          return index >= 0 ? { ...c, sortOrder: index } : c;
        }),
      })),

      getCategoriesByType: (type) => {
        return get().categories
          .filter((c) => c.type === type)
          .sort((a, b) => a.sortOrder - b.sortOrder);
      },

      getCategoryById: (id) => get().categories.find((c) => c.id === id),

      getTransactionCountForCategory: (categoryId) => {
        return get().transactions.reduce((count, tx) => {
          const hasCategory = tx.lineItems.some((li) => li.categoryId === categoryId);
          return hasCategory ? count + 1 : count;
        }, 0);
      },

      // ---- Transactions ----
      createTransaction: (data) => {
        const transaction: Transaction = {
          id: generateId(),
          amount: data.amount,
          date: data.date,
          type: data.type,
          note: data.note || '',
          merchant: data.merchant || '',
          sourceAccountId: data.sourceAccountId || null,
          destinationAccountId: data.destinationAccountId || null,
          lineItems: data.lineItems.map((li) => ({
            id: generateId(),
            amount: li.amount,
            categoryId: li.categoryId,
          })),
          recurringRuleId: data.recurringRuleId || null,
          createdAt: new Date().toISOString(),
        };

        set((state) => {
          const newAccounts = state.accounts.map((account) => {
            if (data.type === 'expense' && account.id === data.sourceAccountId) {
              return { ...account, balance: account.balance - data.amount };
            }
            if (data.type === 'income' && account.id === data.destinationAccountId) {
              return { ...account, balance: account.balance + data.amount };
            }
            if (data.type === 'transfer') {
              if (account.id === data.sourceAccountId) {
                return { ...account, balance: account.balance - data.amount };
              }
              if (account.id === data.destinationAccountId) {
                return { ...account, balance: account.balance + data.amount };
              }
            }
            return account;
          });

          return {
            transactions: [...state.transactions, transaction],
            accounts: newAccounts,
          };
        });

        return transaction;
      },

      updateTransaction: (id, data) => {
        const state = get();
        const oldTx = state.transactions.find((t) => t.id === id);
        if (!oldTx) { return; }

        set((s) => {
          let newAccounts = [...s.accounts];

          const reverseBalance = (accounts: Account[], tx: Transaction): Account[] => {
            return accounts.map((account) => {
              if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (tx.type === 'income' && account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
              if (tx.type === 'transfer') {
                if (account.id === tx.sourceAccountId) {
                  return { ...account, balance: account.balance + tx.amount };
                }
                if (account.id === tx.destinationAccountId) {
                  return { ...account, balance: account.balance - tx.amount };
                }
              }
              return account;
            });
          };

          const applyBalance = (accounts: Account[], tx: typeof data): Account[] => {
            return accounts.map((account) => {
              if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
              if (tx.type === 'income' && account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (tx.type === 'transfer') {
                if (account.id === tx.sourceAccountId) {
                  return { ...account, balance: account.balance - tx.amount };
                }
                if (account.id === tx.destinationAccountId) {
                  return { ...account, balance: account.balance + tx.amount };
                }
              }
              return account;
            });
          };

          newAccounts = reverseBalance(newAccounts, oldTx);
          newAccounts = applyBalance(newAccounts, data);

          const updatedTx: Transaction = {
            ...oldTx,
            amount: data.amount,
            date: data.date,
            type: data.type,
            note: data.note || '',
            merchant: data.merchant || '',
            sourceAccountId: data.sourceAccountId || null,
            destinationAccountId: data.destinationAccountId || null,
            lineItems: data.lineItems.map((li) => ({
              id: generateId(),
              amount: li.amount,
              categoryId: li.categoryId,
            })),
          };

          return {
            transactions: s.transactions.map((t) => t.id === id ? updatedTx : t),
            accounts: newAccounts,
          };
        });
      },

      deleteTransaction: (id) => {
        const state = get();
        const tx = state.transactions.find((t) => t.id === id);
        if (!tx) { return; }

        set((s) => {
          const newAccounts = s.accounts.map((account) => {
            if (tx.type === 'expense' && account.id === tx.sourceAccountId) {
              return { ...account, balance: account.balance + tx.amount };
            }
            if (tx.type === 'income' && account.id === tx.destinationAccountId) {
              return { ...account, balance: account.balance - tx.amount };
            }
            if (tx.type === 'transfer') {
              if (account.id === tx.sourceAccountId) {
                return { ...account, balance: account.balance + tx.amount };
              }
              if (account.id === tx.destinationAccountId) {
                return { ...account, balance: account.balance - tx.amount };
              }
            }
            return account;
          });

          return {
            transactions: s.transactions.filter((t) => t.id !== id),
            accounts: newAccounts,
          };
        });
      },

      getTransactionById: (id) => get().transactions.find((t) => t.id === id),

      getRecentTransactions: (limit) => {
        return [...get().transactions]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, limit);
      },

      getTransactionsForAccount: (accountId) => {
        return get().transactions.filter(
          (t) => t.sourceAccountId === accountId || t.destinationAccountId === accountId
        ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
      },

      getTransactionsForDateRange: (start, end) => {
        return get().transactions.filter(
          (t) => t.date >= start && t.date <= end
        ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
      },

      getMerchantHistory: () => {
        const merchants = new Set<string>();
        get().transactions.forEach((t) => {
          if (t.merchant) { merchants.add(t.merchant); }
        });
        return Array.from(merchants).sort();
      },

      // ---- Budget Rules ----
      setBudgetRule: (categoryId, monthlyLimit, month) => {
        const targetMonth = month || getCurrentMonth();
        const state = get();
        const existing = state.budgetRules.find(
          (b) => b.categoryId === categoryId && b.month === targetMonth
        );

        if (existing) {
          const updated = { ...existing, monthlyLimit };
          set((s) => ({
            budgetRules: s.budgetRules.map((b) => b.id === existing.id ? updated : b),
          }));
          return updated;
        }

        const rule: BudgetRule = {
          id: generateId(),
          categoryId,
          monthlyLimit,
          month: targetMonth,
        };
        set((s) => ({ budgetRules: [...s.budgetRules, rule] }));
        return rule;
      },

      deleteBudgetRule: (id) => set((s) => ({
        budgetRules: s.budgetRules.filter((b) => b.id !== id),
      })),

      getBudgetForCategory: (categoryId, month) => {
        const targetMonth = month || getCurrentMonth();
        return get().budgetRules.find(
          (b) => b.categoryId === categoryId && b.month === targetMonth
        );
      },

      getSpentForCategory: (categoryId, month) => {
        const start = `${month}-01`;
        const [year, m] = month.split('-').map(Number);
        const lastDay = getLastDayOfMonth(year, m);
        const end = `${month}-${String(lastDay).padStart(2, '0')}`;

        return get().transactions
          .filter((t) => t.type === 'expense' && t.date >= start && t.date <= end)
          .reduce((total, tx) => {
            return total + tx.lineItems
              .filter((li) => li.categoryId === categoryId)
              .reduce((sum, li) => sum + li.amount, 0);
          }, 0);
      },

      // ---- Recurring Rules ----
      createRecurringRule: (data) => {
        const rule: RecurringRule = {
          id: generateId(),
          type: data.type,
          amount: data.amount,
          accountId: data.accountId,
          categoryId: data.categoryId,
          merchant: data.merchant || '',
          frequency: data.frequency,
          dayOfRecurrence: data.dayOfRecurrence,
          startDate: data.startDate,
          endDate: data.endDate || null,
          status: 'active',
          lastProcessedDate: null,
        };
        set((s) => ({ recurringRules: [...s.recurringRules, rule] }));
        return rule;
      },

      updateRecurringRule: (id, updates) => set((s) => ({
        recurringRules: s.recurringRules.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      })),

      toggleRecurringRule: (id) => set((s) => ({
        recurringRules: s.recurringRules.map((r) => {
          if (r.id !== id) { return r; }
          if (r.status === 'active') {
            return { ...r, status: 'paused' as const };
          }
          return { ...r, status: 'active' as const, lastProcessedDate: today() };
        }),
      })),

      deleteRecurringRule: (id) => set((s) => ({
        recurringRules: s.recurringRules.filter((r) => r.id !== id),
      })),

      processRecurringRules: () => {
        const state = get();
        const results: RecurringCreationResult[] = [];
        const todayStr = today();

        const activeRules = state.recurringRules.filter((r) => r.status === 'active');

        for (const rule of activeRules) {
          if (rule.endDate && isAfter(todayStr, rule.endDate)) { continue; }

          const datesToCreate = getRecurrenceDates(rule, todayStr);

          for (const dateStr of datesToCreate) {
            if (rule.endDate && isAfter(dateStr, rule.endDate)) { continue; }
            if (isBefore(dateStr, rule.startDate)) { continue; }

            const category = state.getCategoryById(rule.categoryId);
            const txData = {
              amount: rule.amount,
              date: dateStr,
              type: rule.type as TransactionType,
              merchant: rule.merchant,
              sourceAccountId: rule.type === 'expense' ? rule.accountId : null,
              destinationAccountId: rule.type === 'income' ? rule.accountId : null,
              lineItems: [{ amount: rule.amount, categoryId: rule.categoryId }],
              recurringRuleId: rule.id,
            };

            state.createTransaction(txData);

            results.push({
              ruleId: rule.id,
              ruleName: rule.merchant || category?.name || 'Recurring',
              amount: rule.amount,
              date: dateStr,
              type: rule.type,
            });
          }

          if (datesToCreate.length > 0) {
            const lastDate = datesToCreate[datesToCreate.length - 1];
            set((s) => ({
              recurringRules: s.recurringRules.map((r) =>
                r.id === rule.id ? { ...r, lastProcessedDate: lastDate } : r
              ),
            }));
          }
        }

        set((s) => ({
          settings: { ...s.settings, lastLaunchDate: todayStr },
        }));

        return results;
      },

      // ---- Net Worth ----
      getNetWorth: () => {
        return get().accounts
          .filter((a) => a.status === 'active')
          .reduce((total, account) => {
            if (account.type === 'credit-card') {
              return total - account.balance;
            }
            return total + account.balance;
          }, 0);
      },
  })
);

useStore.subscribe((state) => {
  persistState(state as unknown as Record<string, unknown>);
});

function getRecurrenceDates(rule: RecurringRule, todayStr: string): string[] {
  const dates: string[] = [];
  const startAfter = rule.lastProcessedDate || addDays(rule.startDate, -1);

  if (rule.frequency === 'monthly') {
    const startDate = rule.lastProcessedDate
      ? new Date(rule.lastProcessedDate)
      : new Date(rule.startDate);

    let year = startDate.getFullYear();
    let month = startDate.getMonth() + 1;

    if (rule.lastProcessedDate) {
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }

    const todayDate = new Date(todayStr);
    const endYear = todayDate.getFullYear();
    const endMonth = todayDate.getMonth() + 1;

    while (year < endYear || (year === endYear && month <= endMonth)) {
      const dateStr = resolveRecurrenceDate(rule.dayOfRecurrence, year, month);
      if (isAfter(dateStr, startAfter) && isBeforeOrEqual(dateStr, todayStr)) {
        dates.push(dateStr);
      }
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
  } else if (rule.frequency === 'weekly' || rule.frequency === 'bi-weekly') {
    const interval = rule.frequency === 'weekly' ? 7 : 14;
    const startDateObj = new Date(rule.startDate);

    const dayOfWeek = rule.dayOfRecurrence;
    const jsDay = dayOfWeek === 7 ? 0 : dayOfWeek;
    const currentDay = startDateObj.getDay();
    const diff = jsDay - currentDay;
    let firstOccurrence = new Date(startDateObj);
    firstOccurrence.setDate(firstOccurrence.getDate() + diff);
    if (firstOccurrence < startDateObj) {
      firstOccurrence.setDate(firstOccurrence.getDate() + 7);
    }

    let current = firstOccurrence;
    const todayDate = new Date(todayStr);

    while (current <= todayDate) {
      const dateStr = formatDate(current);
      if (isAfter(dateStr, startAfter) && isBeforeOrEqual(dateStr, todayStr)) {
        dates.push(dateStr);
      }
      current = new Date(current);
      current.setDate(current.getDate() + interval);
    }
  }

  return dates;
}
```

### src/types/index.ts
```typescript
// ============================================================
// Data Model Types - Per spec.md Data Model section
// ============================================================

export type AccountType = 'cash' | 'debit-checking' | 'savings' | 'credit-card';
export type AccountStatus = 'active' | 'closed';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number; // two decimal places, stored as cents internally
  creditLimit: number; // only for credit-card, stored as cents
  status: AccountStatus;
  createdAt: string; // ISO date
}

export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  amount: number; // stored as cents (integer) for precision
  date: string; // YYYY-MM-DD
  type: TransactionType;
  note: string;
  merchant: string;
  sourceAccountId: string | null; // for expenses and transfers (from)
  destinationAccountId: string | null; // for income and transfers (to)
  lineItems: TransactionLineItem[];
  recurringRuleId: string | null; // if created by a recurring rule
  createdAt: string; // ISO datetime for ordering
}

export interface TransactionLineItem {
  id: string;
  amount: number; // stored as cents
  categoryId: string;
}

export type CategoryType = 'expense' | 'income';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string; // icon name from vector-icons
  color: string; // hex color
  keywords: string[]; // for shorthand parser matching
  sortOrder: number;
  isDefault: boolean;
}

export interface BudgetRule {
  id: string;
  categoryId: string;
  monthlyLimit: number; // stored as cents
  month: string; // YYYY-MM format
}

export type RecurringFrequency = 'weekly' | 'bi-weekly' | 'monthly';
export type RecurringRuleStatus = 'active' | 'paused';
export type RecurringRuleType = 'expense' | 'income';

export interface RecurringRule {
  id: string;
  type: RecurringRuleType;
  amount: number; // stored as cents
  accountId: string; // source for expense, destination for income
  categoryId: string;
  merchant: string;
  frequency: RecurringFrequency;
  dayOfRecurrence: number; // 1-31 for monthly, 1-7 for weekly (1=Monday)
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // YYYY-MM-DD or null for indefinite
  status: RecurringRuleStatus;
  lastProcessedDate: string | null; // YYYY-MM-DD
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY' | 'CHF' | 'CNY' | 'INR' | 'MXN' | 'BRL' | 'KRW' | 'SEK' | 'NOK' | 'DKK' | 'NZD' | 'SGD' | 'HKD' | 'TWD' | 'THB' | 'PHP' | 'IDR' | 'MYR' | 'COP' | 'ARS' | 'CLP' | 'PEN' | 'PLN' | 'CZK' | 'HUF' | 'RON' | 'TRY' | 'ZAR' | 'ILS' | 'AED' | 'SAR' | 'EGP' | 'NGN' | 'KES';

export interface AppSettings {
  currency: CurrencyCode | null;
  setupCompleted: boolean;
  lastLaunchDate: string | null; // YYYY-MM-DD
}

// ============================================================
// Navigation Types
// ============================================================

export type RootStackParamList = {
  Setup: undefined;
  MainTabs: undefined;
  AccountDetail: { accountId: string };
  AccountForm: { accountId?: string };
  CategoryForm: { categoryId?: string; type?: CategoryType };
  CategoryReassign: { categoryId: string };
  TransactionDetail: { transactionId: string };
  TransactionForm: { transactionId?: string; type?: TransactionType; prefill?: Partial<TransactionFormData> };
  RecurringRuleForm: { ruleId?: string; type?: RecurringRuleType };
  RecurringRulesList: undefined;
  BudgetForm: { categoryId?: string };
  ShorthandConfirm: { parsed: ShorthandParseResult };
  SplitEntry: { transactionAmount: number; existingLineItems?: TransactionLineItem[]; onComplete: (items: TransactionLineItem[]) => void };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Transactions: { accountId?: string; categoryId?: string };
  Add: { sharedText?: string };
  Budgets: undefined;
  Analytics: undefined;
};

// ============================================================
// Form / Parser Types
// ============================================================

export interface TransactionFormData {
  amount: number; // in cents
  date: string;
  type: TransactionType;
  note: string;
  merchant: string;
  sourceAccountId: string | null;
  destinationAccountId: string | null;
  lineItems: TransactionLineItem[];
}

export interface ShorthandParseResult {
  amount: number; // in cents
  categoryId: string | null;
  categoryName: string | null;
  merchant: string;
  accountId: string | null;
  accountName: string | null;
  note: string;
  confidence: 'high' | 'medium' | 'low';
}

// ============================================================
// Analytics Types
// ============================================================

export type TimePeriod = 'this-month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-12-months' | 'custom';

export interface DateRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  amount: number; // cents
  percentage: number;
}

export interface MonthlyComparison {
  month: string; // YYYY-MM
  income: number; // cents
  expenses: number; // cents
  net: number; // cents
}

export interface SpendingTrendPoint {
  period: string;
  amount: number; // cents
}

// ============================================================
// Budget Display Types
// ============================================================

export type BudgetStatus = 'normal' | 'warning' | 'over-budget';

export interface BudgetDisplay {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  spent: number; // cents
  limit: number; // cents
  remaining: number; // cents
  percentage: number;
  status: BudgetStatus;
}

// ============================================================
// Recurring Rule Notification
// ============================================================

export interface RecurringCreationResult {
  ruleId: string;
  ruleName: string;
  amount: number;
  date: string;
  type: RecurringRuleType;
}
```

### src/utils/currency.ts
```typescript
import { CurrencyCode } from '../types';

interface CurrencyConfig {
  symbol: string;
  symbolPosition: 'before' | 'after';
  decimalPlaces: number;
  decimalSeparator: string;
  thousandsSeparator: string;
}

const CURRENCY_CONFIGS: Record<CurrencyCode, CurrencyConfig> = {
  USD: { symbol: '$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  EUR: { symbol: '\u20AC', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  GBP: { symbol: '\u00A3', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  CAD: { symbol: 'CA$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  AUD: { symbol: 'A$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  JPY: { symbol: '\u00A5', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  CHF: { symbol: 'CHF', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: '\'' },
  CNY: { symbol: '\u00A5', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  INR: { symbol: '\u20B9', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  MXN: { symbol: 'MX$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  BRL: { symbol: 'R$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  KRW: { symbol: '\u20A9', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  SEK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  NOK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  DKK: { symbol: 'kr', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  NZD: { symbol: 'NZ$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  SGD: { symbol: 'S$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  HKD: { symbol: 'HK$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  TWD: { symbol: 'NT$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: '.', thousandsSeparator: ',' },
  THB: { symbol: '\u0E3F', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  PHP: { symbol: '\u20B1', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  IDR: { symbol: 'Rp', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  MYR: { symbol: 'RM', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  COP: { symbol: 'COL$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  ARS: { symbol: 'AR$', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  CLP: { symbol: 'CL$', symbolPosition: 'before', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: '.' },
  PEN: { symbol: 'S/', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  PLN: { symbol: 'z\u0142', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  CZK: { symbol: 'K\u010D', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: ' ' },
  HUF: { symbol: 'Ft', symbolPosition: 'after', decimalPlaces: 0, decimalSeparator: ',', thousandsSeparator: ' ' },
  RON: { symbol: 'lei', symbolPosition: 'after', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  TRY: { symbol: '\u20BA', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: ',', thousandsSeparator: '.' },
  ZAR: { symbol: 'R', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  ILS: { symbol: '\u20AA', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  AED: { symbol: 'AED', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  SAR: { symbol: 'SAR', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  EGP: { symbol: 'E\u00A3', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  NGN: { symbol: '\u20A6', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
  KES: { symbol: 'KSh', symbolPosition: 'before', decimalPlaces: 2, decimalSeparator: '.', thousandsSeparator: ',' },
};

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCY_CONFIGS[code];
}

export function getCurrencyList(): Array<{ code: CurrencyCode; label: string }> {
  return (Object.keys(CURRENCY_CONFIGS) as CurrencyCode[]).map(code => ({
    code,
    label: `${code} - ${CURRENCY_CONFIGS[code].symbol}`,
  }));
}

export function toCents(amount: number, currencyCode: CurrencyCode): number {
  const config = CURRENCY_CONFIGS[currencyCode];
  if (config.decimalPlaces === 0) {
    return Math.round(amount);
  }
  return Math.round(amount * Math.pow(10, config.decimalPlaces));
}

export function fromCents(cents: number, currencyCode: CurrencyCode): number {
  const config = CURRENCY_CONFIGS[currencyCode];
  if (config.decimalPlaces === 0) {
    return cents;
  }
  return cents / Math.pow(10, config.decimalPlaces);
}

function formatNumberWithSeparators(
  num: number,
  decimalPlaces: number,
  decimalSep: string,
  thousandsSep: string,
): string {
  const fixed = Math.abs(num).toFixed(decimalPlaces);
  const parts = fixed.split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSep);
  if (decimalPlaces === 0) {
    return intPart;
  }
  return intPart + decimalSep + parts[1];
}

export function formatCurrency(cents: number, currencyCode: CurrencyCode): string {
  const config = CURRENCY_CONFIGS[currencyCode];
  const value = fromCents(cents, currencyCode);
  const isNegative = value < 0;
  const formatted = formatNumberWithSeparators(
    value,
    config.decimalPlaces,
    config.decimalSeparator,
    config.thousandsSeparator,
  );
  const prefix = isNegative ? '-' : '';
  if (config.symbolPosition === 'before') {
    return `${prefix}${config.symbol}${formatted}`;
  }
  return `${prefix}${formatted} ${config.symbol}`;
}

export function parseCurrencyInput(input: string): number | null {
  const cleaned = input.replace(/[^0-9.,\-]/g, '');
  const normalized = cleaned.replace(/,/g, '.');
  const parts = normalized.split('.');
  if (parts.length > 2) {
    const decimal = parts.pop()!;
    const integer = parts.join('');
    const result = parseFloat(`${integer}.${decimal}`);
    return isNaN(result) ? null : result;
  }
  const result = parseFloat(normalized);
  return isNaN(result) ? null : result;
}
```

### src/utils/dates.ts
```typescript
export function today(): string {
  const d = new Date();
  return formatDate(d);
}

export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthFromDate(dateStr: string): string {
  return dateStr.substring(0, 7);
}

export function formatDisplayDate(dateStr: string): string {
  const d = parseDate(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

export function getLastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

export function addMonths(dateStr: string, months: number): string {
  const d = parseDate(dateStr);
  d.setMonth(d.getMonth() + months);
  return formatDate(d);
}

export function isBeforeOrEqual(a: string, b: string): boolean {
  return a <= b;
}

export function isBefore(a: string, b: string): boolean {
  return a < b;
}

export function isAfter(a: string, b: string): boolean {
  return a > b;
}

export function getStartOfMonth(month: string): string {
  return `${month}-01`;
}

export function getEndOfMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const lastDay = getLastDayOfMonth(year, m);
  return `${month}-${String(lastDay).padStart(2, '0')}`;
}

export function getMonthsInRange(startMonth: string, endMonth: string): string[] {
  const months: string[] = [];
  let current = startMonth;
  while (current <= endMonth) {
    months.push(current);
    const [year, month] = current.split('-').map(Number);
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    current = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
  }
  return months;
}

export function getNMonthsAgo(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getWeekStart(dateStr: string): string {
  const d = parseDate(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return formatDate(d);
}

export function resolveRecurrenceDate(
  dayOfRecurrence: number,
  year: number,
  month: number,
): string {
  const lastDay = getLastDayOfMonth(year, month);
  const actualDay = Math.min(dayOfRecurrence, lastDay);
  return `${year}-${String(month).padStart(2, '0')}-${String(actualDay).padStart(2, '0')}`;
}
```

### src/utils/id.ts
```typescript
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
  return uuidv4();
}
```

