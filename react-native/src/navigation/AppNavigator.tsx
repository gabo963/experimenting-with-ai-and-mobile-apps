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
