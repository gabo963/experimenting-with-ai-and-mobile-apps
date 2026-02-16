import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/providers/budget_provider.dart';
import 'package:money_app/providers/recurring_provider.dart';
import 'package:money_app/screens/setup/setup_wizard.dart';
import 'package:money_app/screens/home_shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MoneyApp());
}

class MoneyApp extends StatelessWidget {
  const MoneyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AppState()),
        ChangeNotifierProvider(create: (_) => AccountProvider()),
        ChangeNotifierProvider(create: (_) => CategoryProvider()),
        ChangeNotifierProvider(create: (_) => TransactionProvider()),
        ChangeNotifierProvider(create: (_) => BudgetProvider()),
        ChangeNotifierProvider(create: (_) => RecurringProvider()),
      ],
      child: MaterialApp(
        title: 'Money Manager',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorSchemeSeed: Colors.teal,
          useMaterial3: true,
          brightness: Brightness.light,
        ),
        home: const AppRoot(),
      ),
    );
  }
}

class AppRoot extends StatefulWidget {
  const AppRoot({super.key});

  @override
  State<AppRoot> createState() => _AppRootState();
}

class _AppRootState extends State<AppRoot> {
  bool _initialized = false;
  bool _initStarted = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_initStarted) {
      _initStarted = true;
      _initialize();
    }
  }

  Future<void> _initialize() async {
    final appState = context.read<AppState>();
    final categoryProvider = context.read<CategoryProvider>();
    final accountProvider = context.read<AccountProvider>();
    final transactionProvider = context.read<TransactionProvider>();
    final budgetProvider = context.read<BudgetProvider>();
    final recurringProvider = context.read<RecurringProvider>();

    await appState.initialize();
    await categoryProvider.seedDefaults();
    await categoryProvider.loadCategories();
    await accountProvider.loadAccounts();
    await transactionProvider.loadTransactions();
    await budgetProvider.loadBudgets();
    await recurringProvider.loadRules();

    // Process recurring rules on launch
    if (appState.isSetupComplete) {
      final summary = await recurringProvider.processRecurringRules(
        transactionProvider,
        accountProvider,
      );
      if (summary.isNotEmpty && mounted) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(
                  'Created ${summary.length} recurring transaction${summary.length > 1 ? 's' : ''}: ${summary.join(', ')}',
                ),
                duration: const Duration(seconds: 5),
              ),
            );
          }
        });
      }
    }

    if (mounted) {
      setState(() => _initialized = true);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!_initialized) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final appState = context.watch<AppState>();

    if (!appState.isSetupComplete) {
      return const SetupWizardScreen();
    }

    return const HomeShell();
  }
}
