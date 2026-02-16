import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import 'package:money_app/models/account.dart';
import 'package:money_app/models/category.dart';
import 'package:money_app/models/line_item.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/budget_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/utils/currency.dart';
import 'package:money_app/utils/shorthand_parser.dart';

class AddScreen extends StatefulWidget {
  const AddScreen({super.key});

  @override
  State<AddScreen> createState() => _AddScreenState();
}

class _AddScreenState extends State<AddScreen> {
  final _expenseFormKey = GlobalKey<FormState>();
  final _incomeFormKey = GlobalKey<FormState>();
  final _transferFormKey = GlobalKey<FormState>();

  final _shorthandController = TextEditingController();
  final _expenseAmountController = TextEditingController();
  final _expenseMerchantController = TextEditingController();
  final _expenseNoteController = TextEditingController();

  final _incomeAmountController = TextEditingController();
  final _incomeSourceController = TextEditingController();
  final _incomeNoteController = TextEditingController();

  final _transferAmountController = TextEditingController();
  final _transferNoteController = TextEditingController();

  final List<_SplitLineItemController> _splitLineItems = [];

  String? _expenseAccountId;
  String? _expenseCategoryId;
  DateTime _expenseDate = DateTime.now();
  bool _expenseSplitMode = false;
  bool _categoryNeedsConfirmation = false;
  String? _parseConfirmationText;

  String? _incomeAccountId;
  String? _incomeCategoryId;
  DateTime _incomeDate = DateTime.now();

  String? _transferFromAccountId;
  String? _transferToAccountId;
  DateTime _transferDate = DateTime.now();

  @override
  void dispose() {
    _shorthandController.dispose();
    _expenseAmountController.dispose();
    _expenseMerchantController.dispose();
    _expenseNoteController.dispose();
    _incomeAmountController.dispose();
    _incomeSourceController.dispose();
    _incomeNoteController.dispose();
    _transferAmountController.dispose();
    _transferNoteController.dispose();
    for (final item in _splitLineItems) {
      item.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final txProvider = context.watch<TransactionProvider>();
    final budgetProvider = context.watch<BudgetProvider>();

    final activeAccounts = accountProvider.activeAccounts;
    final expenseCategories = categoryProvider.expenseCategories;
    final incomeCategories = categoryProvider.incomeCategories;

    _alignDefaults(
      accountProvider: accountProvider,
      activeAccounts: activeAccounts,
      expenseCategories: expenseCategories,
      incomeCategories: incomeCategories,
    );

    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Add Transaction'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Expense'),
              Tab(text: 'Income'),
              Tab(text: 'Transfer'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _buildExpenseTab(
              appState: appState,
              accountProvider: accountProvider,
              categoryProvider: categoryProvider,
              txProvider: txProvider,
              budgetProvider: budgetProvider,
              activeAccounts: activeAccounts,
              expenseCategories: expenseCategories,
            ),
            _buildIncomeTab(
              appState: appState,
              accountProvider: accountProvider,
              txProvider: txProvider,
              activeAccounts: activeAccounts,
              incomeCategories: incomeCategories,
            ),
            _buildTransferTab(
              appState: appState,
              accountProvider: accountProvider,
              txProvider: txProvider,
              activeAccounts: activeAccounts,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildExpenseTab({
    required AppState appState,
    required AccountProvider accountProvider,
    required CategoryProvider categoryProvider,
    required TransactionProvider txProvider,
    required BudgetProvider budgetProvider,
    required List<Account> activeAccounts,
    required List<Category> expenseCategories,
  }) {
    final merchantSuggestions = txProvider.getUniqueMerchants();

    return Form(
      key: _expenseFormKey,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextFormField(
            controller: _shorthandController,
            textInputAction: TextInputAction.done,
            decoration: const InputDecoration(
              labelText: 'Quick add',
              hintText: r'e.g. $45 groceries at Walmart',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.auto_awesome),
            ),
            onFieldSubmitted: (_) => _applyShorthand(
              accountProvider: accountProvider,
              categoryProvider: categoryProvider,
              txProvider: txProvider,
            ),
          ),
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton.icon(
              onPressed: () => _applyShorthand(
                accountProvider: accountProvider,
                categoryProvider: categoryProvider,
                txProvider: txProvider,
              ),
              icon: const Icon(Icons.auto_fix_high),
              label: const Text('Parse shorthand'),
            ),
          ),
          if (_parseConfirmationText != null) ...[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.teal.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.teal.withValues(alpha: 0.3)),
              ),
              child: Text(_parseConfirmationText!),
            ),
          ],
          const SizedBox(height: 16),
          TextFormField(
            controller: _expenseAmountController,
            enabled: !_expenseSplitMode,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: InputDecoration(
              labelText: 'Amount',
              hintText: '0.00',
              border: const OutlineInputBorder(),
              prefixText: appState.currencyConfig.symbol,
            ),
            style: Theme.of(context).textTheme.headlineMedium,
            validator: (value) {
              final cents = CurrencyFormatter.parseToCents(value ?? '');
              if (cents <= 0) return 'Enter an amount greater than 0';
              return null;
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _expenseAccountId,
            decoration: const InputDecoration(
              labelText: 'Account',
              border: OutlineInputBorder(),
            ),
            items: activeAccounts
                .map(
                  (account) => DropdownMenuItem<String>(
                    value: account.id,
                    child: Text('${account.name} (${Account.typeLabel(account.type)})'),
                  ),
                )
                .toList(),
            onChanged: (value) => setState(() => _expenseAccountId = value),
            validator: (value) => value == null ? 'Select an account' : null,
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _expenseCategoryId,
            decoration: InputDecoration(
              labelText: 'Category',
              border: OutlineInputBorder(
                borderSide: BorderSide(
                  color: _categoryNeedsConfirmation ? Colors.orange : Colors.grey,
                ),
              ),
              enabledBorder: OutlineInputBorder(
                borderSide: BorderSide(
                  color: _categoryNeedsConfirmation ? Colors.orange : Colors.grey,
                  width: _categoryNeedsConfirmation ? 2 : 1,
                ),
              ),
              focusedBorder: OutlineInputBorder(
                borderSide: BorderSide(
                  color: _categoryNeedsConfirmation
                      ? Colors.orange
                      : Theme.of(context).colorScheme.primary,
                  width: 2,
                ),
              ),
              helperText: _categoryNeedsConfirmation
                  ? 'Please confirm the category before saving.'
                  : null,
            ),
            items: expenseCategories
                .map(
                  (category) => DropdownMenuItem<String>(
                    value: category.id,
                    child: Row(
                      children: [
                        Icon(category.icon, color: category.color),
                        const SizedBox(width: 8),
                        Text(category.name),
                      ],
                    ),
                  ),
                )
                .toList(),
            onChanged: (value) {
              setState(() {
                _expenseCategoryId = value;
                _categoryNeedsConfirmation = false;
              });
            },
            validator: (value) => value == null ? 'Select a category' : null,
          ),
          const SizedBox(height: 16),
          _DateField(
            label: 'Date',
            value: _expenseDate,
            onTap: () async {
              final picked = await _pickDate(context, _expenseDate);
              if (picked != null) {
                setState(() => _expenseDate = picked);
              }
            },
          ),
          const SizedBox(height: 16),
          Autocomplete<String>(
            initialValue: TextEditingValue(text: _expenseMerchantController.text),
            optionsBuilder: (value) {
              final query = value.text.trim().toLowerCase();
              if (query.isEmpty) {
                return const Iterable<String>.empty();
              }
              return merchantSuggestions.where(
                (m) => m.toLowerCase().contains(query),
              );
            },
            onSelected: (value) {
              _expenseMerchantController.text = value;
            },
            fieldViewBuilder: (context, controller, focusNode, onFieldSubmitted) {
              return TextFormField(
                controller: controller,
                focusNode: focusNode,
                decoration: const InputDecoration(
                  labelText: 'Merchant',
                  border: OutlineInputBorder(),
                ),
                onChanged: (value) => _expenseMerchantController.text = value,
                onFieldSubmitted: (_) => onFieldSubmitted(),
              );
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _expenseNoteController,
            decoration: const InputDecoration(
              labelText: 'Note (optional)',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 8),
          SwitchListTile.adaptive(
            value: _expenseSplitMode,
            title: const Text('Split transaction'),
            subtitle: const Text('Split this expense across multiple categories'),
            contentPadding: EdgeInsets.zero,
            onChanged: (enabled) {
              if (enabled) {
                final total = CurrencyFormatter.parseToCents(_expenseAmountController.text);
                if (total <= 0) {
                  _showMessage('Enter the total amount before enabling split.');
                  return;
                }
                setState(() {
                  _expenseSplitMode = true;
                  if (_splitLineItems.isEmpty) {
                    _splitLineItems.add(
                      _SplitLineItemController(categoryId: _expenseCategoryId),
                    );
                  }
                });
                return;
              }

              setState(() => _expenseSplitMode = false);
            },
          ),
          if (_expenseSplitMode) ...[
            _buildSplitSection(appState, expenseCategories),
            const SizedBox(height: 8),
          ],
          const SizedBox(height: 8),
          FilledButton.icon(
            onPressed: () => _saveExpense(
              appState: appState,
              accountProvider: accountProvider,
              categoryProvider: categoryProvider,
              txProvider: txProvider,
              budgetProvider: budgetProvider,
              activeAccounts: activeAccounts,
            ),
            icon: const Icon(Icons.check),
            label: const Text('Save Expense'),
          ),
        ],
      ),
    );
  }

  Widget _buildSplitSection(AppState appState, List<Category> expenseCategories) {
    final totalCents = CurrencyFormatter.parseToCents(_expenseAmountController.text);
    final splitTotalCents = _currentSplitTotal();
    final matched = totalCents == splitTotalCents;

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.blueGrey.withValues(alpha: 0.4)),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Transaction Total (locked): ${appState.formatCents(totalCents)}',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 12),
          for (var index = 0; index < _splitLineItems.length; index++)
            _buildSplitLineItem(index, expenseCategories),
          TextButton.icon(
            onPressed: () {
              setState(() {
                _splitLineItems.add(
                  _SplitLineItemController(categoryId: _expenseCategoryId),
                );
              });
            },
            icon: const Icon(Icons.add),
            label: const Text('Add line item'),
          ),
          const SizedBox(height: 8),
          Text(
            'Split total: ${appState.formatCents(splitTotalCents)} / ${appState.formatCents(totalCents)}',
            style: TextStyle(
              color: matched ? Colors.green : Colors.red,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSplitLineItem(int index, List<Category> expenseCategories) {
    final item = _splitLineItems[index];

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Expanded(
            child: TextFormField(
              controller: item.amountController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: InputDecoration(
                labelText: 'Amount ${index + 1}',
                border: const OutlineInputBorder(),
                isDense: true,
              ),
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: DropdownButtonFormField<String>(
              initialValue: item.categoryId,
              decoration: const InputDecoration(
                labelText: 'Category',
                border: OutlineInputBorder(),
                isDense: true,
              ),
              items: expenseCategories
                  .map(
                    (category) => DropdownMenuItem<String>(
                      value: category.id,
                      child: Text(category.name),
                    ),
                  )
                  .toList(),
              onChanged: (value) => setState(() => item.categoryId = value),
            ),
          ),
          IconButton(
            onPressed: _splitLineItems.length == 1
                ? null
                : () {
                    setState(() {
                      _splitLineItems.removeAt(index).dispose();
                    });
                  },
            icon: const Icon(Icons.delete_outline),
          ),
        ],
      ),
    );
  }

  Widget _buildIncomeTab({
    required AppState appState,
    required AccountProvider accountProvider,
    required TransactionProvider txProvider,
    required List<Account> activeAccounts,
    required List<Category> incomeCategories,
  }) {
    return Form(
      key: _incomeFormKey,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextFormField(
            controller: _incomeAmountController,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            style: Theme.of(context).textTheme.headlineMedium,
            decoration: InputDecoration(
              labelText: 'Amount',
              hintText: '0.00',
              border: const OutlineInputBorder(),
              prefixText: appState.currencyConfig.symbol,
            ),
            validator: (value) {
              final cents = CurrencyFormatter.parseToCents(value ?? '');
              if (cents <= 0) return 'Enter an amount greater than 0';
              return null;
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _incomeAccountId,
            decoration: const InputDecoration(
              labelText: 'Destination account',
              border: OutlineInputBorder(),
            ),
            items: activeAccounts
                .map(
                  (account) => DropdownMenuItem<String>(
                    value: account.id,
                    child: Text('${account.name} (${Account.typeLabel(account.type)})'),
                  ),
                )
                .toList(),
            onChanged: (value) => setState(() => _incomeAccountId = value),
            validator: (value) => value == null ? 'Select a destination account' : null,
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _incomeCategoryId,
            decoration: const InputDecoration(
              labelText: 'Category',
              border: OutlineInputBorder(),
            ),
            items: incomeCategories
                .map(
                  (category) => DropdownMenuItem<String>(
                    value: category.id,
                    child: Row(
                      children: [
                        Icon(category.icon, color: category.color),
                        const SizedBox(width: 8),
                        Text(category.name),
                      ],
                    ),
                  ),
                )
                .toList(),
            onChanged: (value) => setState(() => _incomeCategoryId = value),
            validator: (value) => value == null ? 'Select a category' : null,
          ),
          const SizedBox(height: 16),
          _DateField(
            label: 'Date',
            value: _incomeDate,
            onTap: () async {
              final picked = await _pickDate(context, _incomeDate);
              if (picked != null) {
                setState(() => _incomeDate = picked);
              }
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _incomeSourceController,
            decoration: const InputDecoration(
              labelText: 'Source (optional)',
              hintText: 'Employer Inc.',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _incomeNoteController,
            decoration: const InputDecoration(
              labelText: 'Note (optional)',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: () => _saveIncome(
              accountProvider: accountProvider,
              txProvider: txProvider,
            ),
            icon: const Icon(Icons.check),
            label: const Text('Save Income'),
          ),
        ],
      ),
    );
  }

  Widget _buildTransferTab({
    required AppState appState,
    required AccountProvider accountProvider,
    required TransactionProvider txProvider,
    required List<Account> activeAccounts,
  }) {
    final toAccounts = activeAccounts
        .where((account) => account.id != _transferFromAccountId)
        .toList();

    if (_transferToAccountId != null &&
        toAccounts.every((account) => account.id != _transferToAccountId)) {
      _transferToAccountId = toAccounts.firstOrNull?.id;
    }

    return Form(
      key: _transferFormKey,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextFormField(
            controller: _transferAmountController,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: InputDecoration(
              labelText: 'Amount',
              border: const OutlineInputBorder(),
              prefixText: appState.currencyConfig.symbol,
            ),
            validator: (value) {
              final cents = CurrencyFormatter.parseToCents(value ?? '');
              if (cents <= 0) return 'Enter an amount greater than 0';
              return null;
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _transferFromAccountId,
            decoration: const InputDecoration(
              labelText: 'From account',
              border: OutlineInputBorder(),
            ),
            items: activeAccounts
                .map(
                  (account) => DropdownMenuItem<String>(
                    value: account.id,
                    child: Text(account.name),
                  ),
                )
                .toList(),
            onChanged: (value) {
              setState(() {
                _transferFromAccountId = value;
                if (_transferToAccountId == value) {
                  _transferToAccountId = activeAccounts
                      .where((account) => account.id != value)
                      .firstOrNull
                      ?.id;
                }
              });
            },
            validator: (value) => value == null ? 'Select a source account' : null,
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _transferToAccountId,
            decoration: const InputDecoration(
              labelText: 'To account',
              border: OutlineInputBorder(),
            ),
            items: toAccounts
                .map(
                  (account) => DropdownMenuItem<String>(
                    value: account.id,
                    child: Text(account.name),
                  ),
                )
                .toList(),
            onChanged: (value) => setState(() => _transferToAccountId = value),
            validator: (value) {
              if (value == null) return 'Select a destination account';
              if (value == _transferFromAccountId) {
                return 'From and To accounts must be different';
              }
              return null;
            },
          ),
          const SizedBox(height: 16),
          _DateField(
            label: 'Date',
            value: _transferDate,
            onTap: () async {
              final picked = await _pickDate(context, _transferDate);
              if (picked != null) {
                setState(() => _transferDate = picked);
              }
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _transferNoteController,
            decoration: const InputDecoration(
              labelText: 'Note (optional)',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: () => _saveTransfer(
              accountProvider: accountProvider,
              txProvider: txProvider,
            ),
            icon: const Icon(Icons.check),
            label: const Text('Save Transfer'),
          ),
        ],
      ),
    );
  }

  void _alignDefaults({
    required AccountProvider accountProvider,
    required List<Account> activeAccounts,
    required List<Category> expenseCategories,
    required List<Category> incomeCategories,
  }) {
    final activeIds = activeAccounts.map((a) => a.id).toSet();
    final expenseCategoryIds = expenseCategories.map((c) => c.id).toSet();
    final incomeCategoryIds = incomeCategories.map((c) => c.id).toSet();

    _expenseAccountId = activeIds.contains(_expenseAccountId)
        ? _expenseAccountId
        : accountProvider.lastUsedAccount?.id ?? activeAccounts.firstOrNull?.id;

    _incomeAccountId = activeIds.contains(_incomeAccountId)
        ? _incomeAccountId
        : activeAccounts.firstOrNull?.id;

    _transferFromAccountId = activeIds.contains(_transferFromAccountId)
        ? _transferFromAccountId
        : activeAccounts.firstOrNull?.id;

    final transferToFallback = activeAccounts
        .where((a) => a.id != _transferFromAccountId)
        .firstOrNull
        ?.id;
    _transferToAccountId = activeIds.contains(_transferToAccountId) &&
            _transferToAccountId != _transferFromAccountId
        ? _transferToAccountId
        : transferToFallback;

    _expenseCategoryId = expenseCategoryIds.contains(_expenseCategoryId)
        ? _expenseCategoryId
        : expenseCategories.firstOrNull?.id;

    _incomeCategoryId = incomeCategoryIds.contains(_incomeCategoryId)
        ? _incomeCategoryId
        : incomeCategories.firstOrNull?.id;
  }

  Future<void> _applyShorthand({
    required AccountProvider accountProvider,
    required CategoryProvider categoryProvider,
    required TransactionProvider txProvider,
  }) async {
    final input = _shorthandController.text.trim();
    if (input.isEmpty) return;

    final parser = ShorthandParser(
      categories: categoryProvider.categories,
      accounts: accountProvider.activeAccounts,
      merchantCategoryHistory: txProvider.getMerchantCategoryHistory(),
      categoryUsageCount: txProvider.getCategoryUsageCounts(),
    );

    final parsed = parser.parse(input);

    setState(() {
      if (parsed.amount != null && parsed.amount! > 0) {
        _expenseAmountController.text = parsed.amount!.toStringAsFixed(2);
      }
      if (parsed.accountId != null) {
        _expenseAccountId = parsed.accountId;
      }
      if (parsed.categoryId != null) {
        _expenseCategoryId = parsed.categoryId;
      }
      if (parsed.merchant != null) {
        _expenseMerchantController.text = parsed.merchant!;
      }
      if (parsed.note != null) {
        _expenseNoteController.text = parsed.note!;
      }

      _categoryNeedsConfirmation = parsed.needsCategoryConfirmation;
      _parseConfirmationText = _buildParseSummary(parsed);
    });
  }

  String _buildParseSummary(ParsedExpense parsed) {
    final parts = <String>[];
    if (parsed.amount != null) {
      parts.add('amount: ${parsed.amount!.toStringAsFixed(2)}');
    }
    if (parsed.categoryName != null) {
      parts.add('category: ${parsed.categoryName}');
    }
    if (parsed.merchant != null) {
      parts.add('merchant: ${parsed.merchant}');
    }
    if (parsed.needsCategoryConfirmation) {
      parts.add('category needs confirmation');
    }
    if (parts.isEmpty) {
      return 'Could not parse any fields from shorthand.';
    }
    return 'Parsed: ${parts.join(', ')}';
  }

  Future<void> _saveExpense({
    required AppState appState,
    required AccountProvider accountProvider,
    required CategoryProvider categoryProvider,
    required TransactionProvider txProvider,
    required BudgetProvider budgetProvider,
    required List<Account> activeAccounts,
  }) async {
    final form = _expenseFormKey.currentState;
    if (form == null || !form.validate()) return;

    final amountCents = CurrencyFormatter.parseToCents(_expenseAmountController.text);
    if (amountCents <= 0) {
      _showMessage('Enter an amount greater than 0.');
      return;
    }

    final accountId = _expenseAccountId;
    final categoryId = _expenseCategoryId;
    if (accountId == null || categoryId == null) {
      _showMessage('Please complete all required fields.');
      return;
    }

    final sourceAccount = activeAccounts.where((a) => a.id == accountId).firstOrNull;
    if (sourceAccount == null) {
      _showMessage('Selected account is no longer available.');
      return;
    }

    final lineItems = _buildExpenseLineItems(amountCents, categoryId);
    if (lineItems == null) return;

    final budgetOk = await _confirmBudgetImpact(
      appState: appState,
      categoryProvider: categoryProvider,
      txProvider: txProvider,
      budgetProvider: budgetProvider,
      addedLineItems: lineItems,
      expenseDate: _expenseDate,
    );
    if (!budgetOk || !mounted) return;

    final balanceOk = await _confirmNegativeBalance(
      appState: appState,
      account: sourceAccount,
      expenseAmountCents: amountCents,
    );
    if (!balanceOk || !mounted) return;

    await txProvider.createExpense(
      amountCents: amountCents,
      date: _expenseDate,
      accountId: accountId,
      lineItems: lineItems,
      merchant: _expenseMerchantController.text.trim().isEmpty
          ? null
          : _expenseMerchantController.text.trim(),
      note: _expenseNoteController.text.trim().isEmpty
          ? null
          : _expenseNoteController.text.trim(),
    );

    await accountProvider.setLastUsedAccount(accountId);
    await accountProvider.loadAccounts();

    _clearExpenseForm();
    _showMessage('Transaction saved!');
  }

  List<LineItem>? _buildExpenseLineItems(int amountCents, String categoryId) {
    if (!_expenseSplitMode) {
      return [
        LineItem(
          id: '',
          transactionId: '',
          amountCents: amountCents,
          categoryId: categoryId,
        ),
      ];
    }

    if (_splitLineItems.isEmpty) {
      _showMessage('Add at least one split line item.');
      return null;
    }

    final items = <LineItem>[];
    var splitTotal = 0;
    for (final split in _splitLineItems) {
      final lineAmountCents = CurrencyFormatter.parseToCents(split.amountController.text);
      if (lineAmountCents <= 0) {
        _showMessage('Each split line item must have an amount greater than 0.');
        return null;
      }
      if (split.categoryId == null) {
        _showMessage('Each split line item must have a category.');
        return null;
      }
      splitTotal += lineAmountCents;
      items.add(
        LineItem(
          id: '',
          transactionId: '',
          amountCents: lineAmountCents,
          categoryId: split.categoryId!,
        ),
      );
    }

    if (splitTotal != amountCents) {
      _showMessage('Split amounts must exactly equal the transaction total.');
      return null;
    }

    return items;
  }

  Future<bool> _confirmBudgetImpact({
    required AppState appState,
    required CategoryProvider categoryProvider,
    required TransactionProvider txProvider,
    required BudgetProvider budgetProvider,
    required List<LineItem> addedLineItems,
    required DateTime expenseDate,
  }) async {
    final month = _monthKey(expenseDate);
    final monthStart = DateTime(expenseDate.year, expenseDate.month, 1);
    final monthEnd = DateTime(expenseDate.year, expenseDate.month + 1, 0, 23, 59, 59);

    final currentSpending = txProvider.getSpendingByCategory(monthStart, monthEnd);
    final addedByCategory = <String, int>{};
    for (final item in addedLineItems) {
      addedByCategory[item.categoryId] = (addedByCategory[item.categoryId] ?? 0) + item.amountCents;
    }

    for (final entry in addedByCategory.entries) {
      final categoryId = entry.key;
      final amountAdded = entry.value;
      final budget = budgetProvider.getBudgetForCategory(categoryId, month: month);
      if (budget == null) continue;

      final projected = (currentSpending[categoryId] ?? 0) + amountAdded;
      final overBy = projected - budget.limitCents;
      if (overBy <= 0) continue;

      final categoryName = categoryProvider.getCategoryById(categoryId)?.name ?? 'This category';
      final shouldContinue = await showDialog<bool>(
            context: context,
            builder: (context) => AlertDialog(
              title: const Text('Over budget warning'),
              content: Text(
                'This expense will put $categoryName over budget by ${appState.formatCents(overBy)}. Continue?',
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(context).pop(false),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed: () => Navigator.of(context).pop(true),
                  child: const Text('Continue'),
                ),
              ],
            ),
          ) ??
          false;

      if (!shouldContinue) return false;
    }

    return true;
  }

  Future<bool> _confirmNegativeBalance({
    required AppState appState,
    required Account account,
    required int expenseAmountCents,
  }) async {
    if (!account.isCreditCard) {
      final newBalance = account.balanceCents - expenseAmountCents;
      if (newBalance >= 0) return true;

      final shouldContinue = await showDialog<bool>(
            context: context,
            builder: (context) => AlertDialog(
              title: const Text('Negative balance warning'),
              content: Text(
                'This will overdraw your account. Balance will be -${appState.formatCents(newBalance.abs())}. Continue?',
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(context).pop(false),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed: () => Navigator.of(context).pop(true),
                  child: const Text('Continue'),
                ),
              ],
            ),
          ) ??
          false;

      return shouldContinue;
    }

    final availableCreditCents = account.creditLimitCents - account.balanceCents;
    final exceededBy = expenseAmountCents - availableCreditCents;
    if (exceededBy <= 0) return true;

    final shouldContinue = await showDialog<bool>(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text('Credit limit warning'),
            content: Text(
              'This will exceed your credit limit by ${appState.formatCents(exceededBy)}. Continue?',
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.of(context).pop(false),
                child: const Text('Cancel'),
              ),
              FilledButton(
                onPressed: () => Navigator.of(context).pop(true),
                child: const Text('Continue'),
              ),
            ],
          ),
        ) ??
        false;

    return shouldContinue;
  }

  Future<void> _saveIncome({
    required AccountProvider accountProvider,
    required TransactionProvider txProvider,
  }) async {
    final form = _incomeFormKey.currentState;
    if (form == null || !form.validate()) return;

    final amountCents = CurrencyFormatter.parseToCents(_incomeAmountController.text);
    if (amountCents <= 0) {
      _showMessage('Enter an amount greater than 0.');
      return;
    }

    final accountId = _incomeAccountId;
    final categoryId = _incomeCategoryId;
    if (accountId == null || categoryId == null) {
      _showMessage('Please complete all required fields.');
      return;
    }

    await txProvider.createIncome(
      amountCents: amountCents,
      date: _incomeDate,
      accountId: accountId,
      categoryId: categoryId,
      source: _incomeSourceController.text.trim().isEmpty
          ? null
          : _incomeSourceController.text.trim(),
      note: _incomeNoteController.text.trim().isEmpty
          ? null
          : _incomeNoteController.text.trim(),
    );

    await accountProvider.loadAccounts();
    _clearIncomeForm();
    _showMessage('Transaction saved!');
  }

  Future<void> _saveTransfer({
    required AccountProvider accountProvider,
    required TransactionProvider txProvider,
  }) async {
    final form = _transferFormKey.currentState;
    if (form == null || !form.validate()) return;

    final amountCents = CurrencyFormatter.parseToCents(_transferAmountController.text);
    if (amountCents <= 0) {
      _showMessage('Enter an amount greater than 0.');
      return;
    }

    final fromAccountId = _transferFromAccountId;
    final toAccountId = _transferToAccountId;
    if (fromAccountId == null || toAccountId == null) {
      _showMessage('Please complete all required fields.');
      return;
    }
    if (fromAccountId == toAccountId) {
      _showMessage('From and To accounts must be different.');
      return;
    }

    await txProvider.createTransfer(
      amountCents: amountCents,
      date: _transferDate,
      fromAccountId: fromAccountId,
      toAccountId: toAccountId,
      note: _transferNoteController.text.trim().isEmpty
          ? null
          : _transferNoteController.text.trim(),
    );

    await accountProvider.loadAccounts();
    _clearTransferForm();
    _showMessage('Transaction saved!');
  }

  void _clearExpenseForm() {
    _shorthandController.clear();
    _expenseAmountController.clear();
    _expenseMerchantController.clear();
    _expenseNoteController.clear();
    _expenseDate = DateTime.now();
    _expenseSplitMode = false;
    _categoryNeedsConfirmation = false;
    _parseConfirmationText = null;
    for (final item in _splitLineItems) {
      item.dispose();
    }
    _splitLineItems.clear();
    setState(() {});
  }

  void _clearIncomeForm() {
    _incomeAmountController.clear();
    _incomeSourceController.clear();
    _incomeNoteController.clear();
    _incomeDate = DateTime.now();
    setState(() {});
  }

  void _clearTransferForm() {
    _transferAmountController.clear();
    _transferNoteController.clear();
    _transferDate = DateTime.now();
    setState(() {});
  }

  int _currentSplitTotal() {
    var total = 0;
    for (final item in _splitLineItems) {
      total += CurrencyFormatter.parseToCents(item.amountController.text);
    }
    return total;
  }

  Future<DateTime?> _pickDate(BuildContext context, DateTime current) {
    return showDatePicker(
      context: context,
      initialDate: current,
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
    );
  }

  String _monthKey(DateTime date) {
    return '${date.year}-${date.month.toString().padLeft(2, '0')}';
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }
}

class _DateField extends StatelessWidget {
  final String label;
  final DateTime value;
  final VoidCallback onTap;

  const _DateField({
    required this.label,
    required this.value,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
          suffixIcon: const Icon(Icons.calendar_today),
        ),
        child: Text(DateFormat.yMMMd().format(value)),
      ),
    );
  }
}

class _SplitLineItemController {
  final TextEditingController amountController;
  String? categoryId;

  _SplitLineItemController({this.categoryId})
      : amountController = TextEditingController();

  void dispose() {
    amountController.dispose();
  }
}
