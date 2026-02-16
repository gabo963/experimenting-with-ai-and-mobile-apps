import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'package:money_app/models/account.dart';
import 'package:money_app/models/recurring_rule.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/recurring_provider.dart';
import 'package:money_app/utils/currency.dart';

class SetupWizardScreen extends StatefulWidget {
  const SetupWizardScreen({super.key});

  @override
  State<SetupWizardScreen> createState() => _SetupWizardScreenState();
}

class _SetupWizardScreenState extends State<SetupWizardScreen> {
  final PageController _pageController = PageController();

  int _currentStep = 0;

  final TextEditingController _currencySearchController = TextEditingController();
  List<String> _filteredCurrencyCodes = <String>[];
  String? _selectedCurrencyCode;

  final GlobalKey<FormState> _accountFormKey = GlobalKey<FormState>();
  final TextEditingController _accountNameController = TextEditingController();
  final TextEditingController _openingBalanceController = TextEditingController();
  final TextEditingController _creditLimitController = TextEditingController();
  AccountType _selectedAccountType = AccountType.debitChecking;

  bool _showRecurringIncomeForm = false;
  bool _isRecurringSaved = false;
  final GlobalKey<FormState> _recurringFormKey = GlobalKey<FormState>();
  final TextEditingController _incomeAmountController = TextEditingController();
  final TextEditingController _incomeSourceController = TextEditingController();
  String? _selectedIncomeAccountId;
  String? _selectedIncomeCategoryId;
  RecurringFrequency _selectedFrequency = RecurringFrequency.monthly;
  int _selectedDayOfRecurrence = 1;
  DateTime _startDate = DateTime.now();

  @override
  void initState() {
    super.initState();
    _filteredCurrencyCodes = List<String>.from(CurrencyConfig.availableCodes)..sort();
    _currencySearchController.addListener(_filterCurrencies);
  }

  @override
  void dispose() {
    _pageController.dispose();
    _currencySearchController
      ..removeListener(_filterCurrencies)
      ..dispose();
    _accountNameController.dispose();
    _openingBalanceController.dispose();
    _creditLimitController.dispose();
    _incomeAmountController.dispose();
    _incomeSourceController.dispose();
    super.dispose();
  }

  void _filterCurrencies() {
    final String query = _currencySearchController.text.trim().toLowerCase();
    final List<String> allCodes = List<String>.from(CurrencyConfig.availableCodes)..sort();
    if (query.isEmpty) {
      setState(() {
        _filteredCurrencyCodes = allCodes;
      });
      return;
    }

    final List<String> filtered = allCodes.where((String code) {
      final dynamic config = CurrencyConfig.getConfig(code);
      final String symbol = (config.symbol ?? '').toString().toLowerCase();
      return code.toLowerCase().contains(query) || symbol.contains(query);
    }).toList();

    setState(() {
      _filteredCurrencyCodes = filtered;
    });
  }

  void _goToStep(int index) {
    _pageController.animateToPage(
      index,
      duration: const Duration(milliseconds: 280),
      curve: Curves.easeOut,
    );
    setState(() {
      _currentStep = index;
    });
  }

  bool _isValidAmount(String value) {
    final String text = value.trim();
    if (text.isEmpty) {
      return false;
    }
    try {
      CurrencyFormatter.parseToCents(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  String _accountTypeLabel(AccountType type) {
    switch (type) {
      case AccountType.cash:
        return 'Cash';
      case AccountType.debitChecking:
        return 'Checking';
      case AccountType.savings:
        return 'Savings';
      case AccountType.creditCard:
        return 'Credit Card';
    }
  }

  String _frequencyLabel(RecurringFrequency frequency) {
    switch (frequency) {
      case RecurringFrequency.weekly:
        return 'Weekly';
      case RecurringFrequency.biWeekly:
        return 'Bi-weekly';
      case RecurringFrequency.monthly:
        return 'Monthly';
    }
  }

  int _maxDayForFrequency(RecurringFrequency frequency) {
    if (frequency == RecurringFrequency.monthly) {
      return 31;
    }
    return 7;
  }

  void _initializeRecurringDefaults(AccountProvider accountProvider, CategoryProvider categoryProvider) {
    if (accountProvider.activeAccounts.isNotEmpty && _selectedIncomeAccountId == null) {
      _selectedIncomeAccountId = accountProvider.activeAccounts.first.id;
    }
    if (categoryProvider.incomeCategories.isNotEmpty && _selectedIncomeCategoryId == null) {
      _selectedIncomeCategoryId = categoryProvider.incomeCategories.first.id;
    }
  }

  @override
  Widget build(BuildContext context) {
    final AppState appState = context.read<AppState>();
    final AccountProvider accountProvider = context.watch<AccountProvider>();
    final CategoryProvider categoryProvider = context.watch<CategoryProvider>();
    final RecurringProvider recurringProvider = context.read<RecurringProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Setup Wizard'),
      ),
      body: Column(
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: LinearProgressIndicator(
              value: (_currentStep + 1) / 3,
              minHeight: 6,
              borderRadius: BorderRadius.circular(6),
            ),
          ),
          Expanded(
            child: PageView(
              controller: _pageController,
              physics: const NeverScrollableScrollPhysics(),
              children: <Widget>[
                _buildCurrencyStep(appState),
                _buildAccountStep(accountProvider),
                _buildRecurringIncomeStep(appState, accountProvider, categoryProvider, recurringProvider),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCurrencyStep(AppState appState) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            'Select your currency',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 6),
          Text(
            'This cannot be changed later.',
            style: Theme.of(context).textTheme.bodyMedium,
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _currencySearchController,
            decoration: const InputDecoration(
              labelText: 'Search currency',
              prefixIcon: Icon(Icons.search),
            ),
          ),
          const SizedBox(height: 12),
          Expanded(
            child: ListView.separated(
              itemCount: _filteredCurrencyCodes.length,
              separatorBuilder: (_, _) => const SizedBox(height: 8),
              itemBuilder: (BuildContext context, int index) {
                final String code = _filteredCurrencyCodes[index];
                final dynamic currency = CurrencyConfig.getConfig(code);
                final bool selected = _selectedCurrencyCode == code;
                return InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () {
                    setState(() {
                      _selectedCurrencyCode = code;
                    });
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    decoration: BoxDecoration(
                      color: selected ? Theme.of(context).colorScheme.primaryContainer : null,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: selected
                            ? Theme.of(context).colorScheme.primary
                            : Theme.of(context).colorScheme.outlineVariant,
                      ),
                    ),
                    child: Row(
                      children: <Widget>[
                        Expanded(
                          child: Text(
                            '$code - ${currency.symbol}',
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                        ),
                        if (selected)
                          Icon(
                            Icons.check_circle,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: _selectedCurrencyCode == null
                  ? null
                  : () {
                      appState.setCurrency(_selectedCurrencyCode!);
                      _goToStep(1);
                    },
              child: const Text('Next'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAccountStep(AccountProvider accountProvider) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Form(
        key: _accountFormKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            Text(
              'Create your first account',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 18),
            TextFormField(
              controller: _accountNameController,
              textInputAction: TextInputAction.next,
              decoration: const InputDecoration(
                labelText: 'Account name',
              ),
              validator: (String? value) {
                if (value == null || value.trim().isEmpty) {
                  return 'Please enter an account name';
                }
                return null;
              },
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<AccountType>(
              initialValue: _selectedAccountType,
              decoration: const InputDecoration(
                labelText: 'Account type',
              ),
              items: AccountType.values
                  .map(
                    (AccountType type) => DropdownMenuItem<AccountType>(
                      value: type,
                      child: Text(_accountTypeLabel(type)),
                    ),
                  )
                  .toList(),
              onChanged: (AccountType? value) {
                if (value == null) {
                  return;
                }
                setState(() {
                  _selectedAccountType = value;
                });
              },
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _openingBalanceController,
              textInputAction: TextInputAction.next,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Opening balance',
              ),
              validator: (String? value) {
                if (value == null || !_isValidAmount(value)) {
                  return 'Enter a valid amount';
                }
                return null;
              },
            ),
            if (_selectedAccountType == AccountType.creditCard) ...<Widget>[
              const SizedBox(height: 12),
              TextFormField(
                controller: _creditLimitController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(
                  labelText: 'Credit limit',
                ),
                validator: (String? value) {
                  if (_selectedAccountType != AccountType.creditCard) {
                    return null;
                  }
                  if (value == null || !_isValidAmount(value)) {
                    return 'Enter a valid credit limit';
                  }
                  return null;
                },
              ),
            ],
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                onPressed: () {
                  final FormState? formState = _accountFormKey.currentState;
                  if (formState == null || !formState.validate()) {
                    return;
                  }

                  final String name = _accountNameController.text.trim();
                  final int openingBalanceCents = CurrencyFormatter.parseToCents(_openingBalanceController.text.trim());
                  final int creditLimitCents = _selectedAccountType == AccountType.creditCard
                      ? CurrencyFormatter.parseToCents(_creditLimitController.text.trim())
                      : 0;

                  accountProvider.createAccount(
                    name: name,
                    type: _selectedAccountType,
                    openingBalanceCents: openingBalanceCents,
                    creditLimitCents: creditLimitCents,
                  );

                  _goToStep(2);
                },
                child: const Text('Next'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRecurringIncomeStep(
    AppState appState,
    AccountProvider accountProvider,
    CategoryProvider categoryProvider,
    RecurringProvider recurringProvider,
  ) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            'Set up recurring income',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 16),
          if (!_showRecurringIncomeForm) ...<Widget>[
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                onPressed: () {
                  _initializeRecurringDefaults(accountProvider, categoryProvider);
                  setState(() {
                    _showRecurringIncomeForm = true;
                  });
                },
                child: const Text('Set up recurring income'),
              ),
            ),
            const SizedBox(height: 10),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: appState.completeSetup,
                child: const Text('Skip for now'),
              ),
            ),
          ] else ...<Widget>[
            Form(
              key: _recurringFormKey,
              child: Column(
                children: <Widget>[
                  TextFormField(
                    controller: _incomeAmountController,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Amount',
                    ),
                    validator: (String? value) {
                      if (value == null || !_isValidAmount(value)) {
                        return 'Enter a valid amount';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _selectedIncomeAccountId,
                    decoration: const InputDecoration(
                      labelText: 'Destination account',
                    ),
                    items: accountProvider.activeAccounts
                        .map(
                          (Account account) => DropdownMenuItem<String>(
                            value: account.id,
                            child: Text(account.name),
                          ),
                        )
                        .toList(),
                    onChanged: (String? value) {
                      setState(() {
                        _selectedIncomeAccountId = value;
                      });
                    },
                    validator: (String? value) {
                      if (value == null || value.isEmpty) {
                        return 'Select an account';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _selectedIncomeCategoryId,
                    decoration: const InputDecoration(
                      labelText: 'Category',
                    ),
                    items: categoryProvider.incomeCategories
                        .map(
                          (dynamic category) => DropdownMenuItem<String>(
                            value: category.id,
                            child: Text(category.name),
                          ),
                        )
                        .toList(),
                    onChanged: (String? value) {
                      setState(() {
                        _selectedIncomeCategoryId = value;
                      });
                    },
                    validator: (String? value) {
                      if (value == null || value.isEmpty) {
                        return 'Select a category';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _incomeSourceController,
                    decoration: const InputDecoration(
                      labelText: 'Source (optional)',
                    ),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<RecurringFrequency>(
                    initialValue: _selectedFrequency,
                    decoration: const InputDecoration(
                      labelText: 'Frequency',
                    ),
                    items: RecurringFrequency.values
                        .map(
                          (RecurringFrequency frequency) => DropdownMenuItem<RecurringFrequency>(
                            value: frequency,
                            child: Text(_frequencyLabel(frequency)),
                          ),
                        )
                        .toList(),
                    onChanged: (RecurringFrequency? value) {
                      if (value == null) {
                        return;
                      }
                      setState(() {
                        _selectedFrequency = value;
                        final int maxDay = _maxDayForFrequency(value);
                        if (_selectedDayOfRecurrence > maxDay) {
                          _selectedDayOfRecurrence = maxDay;
                        }
                      });
                    },
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<int>(
                    initialValue: _selectedDayOfRecurrence,
                    decoration: const InputDecoration(
                      labelText: 'Day of recurrence',
                    ),
                    items: List<int>.generate(_maxDayForFrequency(_selectedFrequency), (int index) => index + 1)
                        .map(
                          (int day) => DropdownMenuItem<int>(
                            value: day,
                            child: Text(day.toString()),
                          ),
                        )
                        .toList(),
                    onChanged: (int? value) {
                      if (value == null) {
                        return;
                      }
                      setState(() {
                        _selectedDayOfRecurrence = value;
                      });
                    },
                  ),
                  const SizedBox(height: 12),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Start date'),
                    subtitle: Text(
                      '${_startDate.year}-${_startDate.month.toString().padLeft(2, '0')}-${_startDate.day.toString().padLeft(2, '0')}',
                    ),
                    trailing: const Icon(Icons.calendar_today),
                    onTap: () async {
                      final DateTime now = DateTime.now();
                      final DateTime? selected = await showDatePicker(
                        context: context,
                        initialDate: _startDate,
                        firstDate: DateTime(now.year - 2),
                        lastDate: DateTime(now.year + 10),
                      );
                      if (selected != null) {
                        setState(() {
                          _startDate = selected;
                        });
                      }
                    },
                  ),
                  const SizedBox(height: 14),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: () {
                        final FormState? formState = _recurringFormKey.currentState;
                        if (formState == null || !formState.validate()) {
                          return;
                        }

                        recurringProvider.createRule(
                          amountCents: CurrencyFormatter.parseToCents(_incomeAmountController.text.trim()),
                          accountId: _selectedIncomeAccountId!,
                          categoryId: _selectedIncomeCategoryId!,
                          merchant: _incomeSourceController.text.trim(),
                          frequency: _selectedFrequency,
                          dayOfRecurrence: _selectedDayOfRecurrence,
                          startDate: _startDate,
                          type: RecurringType.income,
                        );

                        setState(() {
                          _isRecurringSaved = true;
                        });

                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Recurring income saved')),
                        );
                      },
                      child: const Text('Save recurring income'),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 10),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: appState.completeSetup,
                child: Text(_isRecurringSaved ? 'Done' : 'Done'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
