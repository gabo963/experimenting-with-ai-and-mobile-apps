import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:money_app/models/account.dart';
import 'package:money_app/models/category.dart';
import 'package:money_app/models/transaction.dart';
import 'package:money_app/models/line_item.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/utils/currency.dart';

class EditTransactionScreen extends StatefulWidget {
  const EditTransactionScreen({super.key, required this.transactionWithItems});

  final TransactionWithItems transactionWithItems;

  @override
  State<EditTransactionScreen> createState() => _EditTransactionScreenState();
}

class _EditTransactionScreenState extends State<EditTransactionScreen> {
  final _expenseFormKey = GlobalKey<FormState>();
  final _incomeFormKey = GlobalKey<FormState>();
  final _transferFormKey = GlobalKey<FormState>();

  final _expenseAmountController = TextEditingController();
  final _expenseMerchantController = TextEditingController();
  final _expenseNoteController = TextEditingController();

  final _incomeAmountController = TextEditingController();
  final _incomeSourceController = TextEditingController();
  final _incomeNoteController = TextEditingController();

  final _transferAmountController = TextEditingController();
  final _transferNoteController = TextEditingController();

  final List<_SplitLineItemController> _splitLineItems = [];

  bool _isSaving = false;
  bool _expenseSplitMode = false;

  String? _expenseAccountId;
  String? _expenseCategoryId;
  DateTime _expenseDate = DateTime.now();

  String? _incomeAccountId;
  String? _incomeCategoryId;
  DateTime _incomeDate = DateTime.now();

  String? _transferFromAccountId;
  String? _transferToAccountId;
  DateTime _transferDate = DateTime.now();

  Transaction get _originalTx => widget.transactionWithItems.transaction;

  @override
  void initState() {
    super.initState();
    _hydrateFromExistingTransaction();
  }

  @override
  void dispose() {
    _expenseAmountController.dispose();
    _expenseMerchantController.dispose();
    _expenseNoteController.dispose();
    _incomeAmountController.dispose();
    _incomeSourceController.dispose();
    _incomeNoteController.dispose();
    _transferAmountController.dispose();
    _transferNoteController.dispose();
    for (final split in _splitLineItems) {
      split.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final activeAccounts = accountProvider.activeAccounts;
    final expenseCategories = categoryProvider.expenseCategories;
    final incomeCategories = categoryProvider.incomeCategories;

    _alignDefaults(
      activeAccounts: activeAccounts,
      expenseCategories: expenseCategories,
      incomeCategories: incomeCategories,
    );

    return Scaffold(
      appBar: AppBar(
        title: Text(_screenTitle(_originalTx.type)),
      ),
      body: SafeArea(
        child: switch (_originalTx.type) {
          TransactionType.expense => _buildExpenseForm(
              appState: appState,
              activeAccounts: activeAccounts,
              expenseCategories: expenseCategories,
            ),
          TransactionType.income => _buildIncomeForm(
              appState: appState,
              activeAccounts: activeAccounts,
              incomeCategories: incomeCategories,
            ),
          TransactionType.transfer => _buildTransferForm(
              appState: appState,
              activeAccounts: activeAccounts,
            ),
        },
      ),
    );
  }

  Widget _buildExpenseForm({
    required AppState appState,
    required List<Account> activeAccounts,
    required List<Category> expenseCategories,
  }) {
    return Form(
      key: _expenseFormKey,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextFormField(
            controller: _expenseAmountController,
            enabled: !_expenseSplitMode,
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
              if (cents <= 0) {
                return 'Enter an amount greater than 0';
              }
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
            decoration: const InputDecoration(
              labelText: 'Category',
              border: OutlineInputBorder(),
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
            onChanged: (value) => setState(() => _expenseCategoryId = value),
            validator: (value) => value == null ? 'Select a category' : null,
          ),
          const SizedBox(height: 16),
          _DateField(
            label: 'Date',
            value: _expenseDate,
            onTap: () async {
              final picked = await _pickDate(_expenseDate);
              if (picked != null) {
                setState(() => _expenseDate = picked);
              }
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _expenseMerchantController,
            decoration: const InputDecoration(
              labelText: 'Merchant',
              border: OutlineInputBorder(),
            ),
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
            onPressed: _isSaving ? null : _saveExpense,
            icon: _isSaving
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.check),
            label: const Text('Save Expense'),
          ),
        ],
      ),
    );
  }

  Widget _buildIncomeForm({
    required AppState appState,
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
              if (cents <= 0) {
                return 'Enter an amount greater than 0';
              }
              return null;
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _incomeAccountId,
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
            onChanged: (value) => setState(() => _incomeAccountId = value),
            validator: (value) => value == null ? 'Select an account' : null,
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
              final picked = await _pickDate(_incomeDate);
              if (picked != null) {
                setState(() => _incomeDate = picked);
              }
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _incomeSourceController,
            decoration: const InputDecoration(
              labelText: 'Source',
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
            onPressed: _isSaving ? null : _saveIncome,
            icon: _isSaving
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.check),
            label: const Text('Save Income'),
          ),
        ],
      ),
    );
  }

  Widget _buildTransferForm({
    required AppState appState,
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
            style: Theme.of(context).textTheme.headlineMedium,
            decoration: InputDecoration(
              labelText: 'Amount',
              hintText: '0.00',
              border: const OutlineInputBorder(),
              prefixText: appState.currencyConfig.symbol,
            ),
            validator: (value) {
              final cents = CurrencyFormatter.parseToCents(value ?? '');
              if (cents <= 0) {
                return 'Enter an amount greater than 0';
              }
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
              if (value == null) {
                return 'Select a destination account';
              }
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
              final picked = await _pickDate(_transferDate);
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
            onPressed: _isSaving ? null : _saveTransfer,
            icon: _isSaving
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.check),
            label: const Text('Save Transfer'),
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

  void _hydrateFromExistingTransaction() {
    final tx = _originalTx;
    final lineItems = widget.transactionWithItems.lineItems;

    switch (tx.type) {
      case TransactionType.expense:
        _expenseAmountController.text = tx.amount.toStringAsFixed(2);
        _expenseMerchantController.text = tx.merchant ?? '';
        _expenseNoteController.text = tx.note ?? '';
        _expenseAccountId = tx.accountId;
        _expenseDate = tx.date;

        if (lineItems.isNotEmpty) {
          _expenseCategoryId = lineItems.first.categoryId;
          if (lineItems.length > 1) {
            _expenseSplitMode = true;
            for (final lineItem in lineItems) {
              _splitLineItems.add(
                _SplitLineItemController(
                  id: lineItem.id,
                  categoryId: lineItem.categoryId,
                  amountText: lineItem.amount.toStringAsFixed(2),
                ),
              );
            }
          }
        }
        break;
      case TransactionType.income:
        _incomeAmountController.text = tx.amount.toStringAsFixed(2);
        _incomeSourceController.text = tx.merchant ?? '';
        _incomeNoteController.text = tx.note ?? '';
        _incomeAccountId = tx.accountId;
        _incomeCategoryId = lineItems.firstOrNull?.categoryId;
        _incomeDate = tx.date;
        break;
      case TransactionType.transfer:
        _transferAmountController.text = tx.amount.toStringAsFixed(2);
        _transferNoteController.text = tx.note ?? '';
        _transferFromAccountId = tx.fromAccountId;
        _transferToAccountId = tx.toAccountId;
        _transferDate = tx.date;
        break;
    }
  }

  void _alignDefaults({
    required List<Account> activeAccounts,
    required List<Category> expenseCategories,
    required List<Category> incomeCategories,
  }) {
    final activeAccountIds = activeAccounts.map((a) => a.id).toSet();
    final expenseCategoryIds = expenseCategories.map((c) => c.id).toSet();
    final incomeCategoryIds = incomeCategories.map((c) => c.id).toSet();

    if (!activeAccountIds.contains(_expenseAccountId)) {
      _expenseAccountId = activeAccounts.firstOrNull?.id;
    }
    if (!expenseCategoryIds.contains(_expenseCategoryId)) {
      _expenseCategoryId = expenseCategories.firstOrNull?.id;
    }

    if (!activeAccountIds.contains(_incomeAccountId)) {
      _incomeAccountId = activeAccounts.firstOrNull?.id;
    }
    if (!incomeCategoryIds.contains(_incomeCategoryId)) {
      _incomeCategoryId = incomeCategories.firstOrNull?.id;
    }

    if (!activeAccountIds.contains(_transferFromAccountId)) {
      _transferFromAccountId = activeAccounts.firstOrNull?.id;
    }

    if (!activeAccountIds.contains(_transferToAccountId) ||
        _transferToAccountId == _transferFromAccountId) {
      _transferToAccountId = activeAccounts
          .where((a) => a.id != _transferFromAccountId)
          .firstOrNull
          ?.id;
    }
  }

  Future<void> _saveExpense() async {
    final form = _expenseFormKey.currentState;
    if (form == null || !form.validate()) {
      return;
    }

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

    final lineItems = _buildExpenseLineItems(amountCents, categoryId);
    if (lineItems == null) {
      return;
    }

    final transactionProvider = context.read<TransactionProvider>();
    final accountProvider = context.read<AccountProvider>();
    final messenger = ScaffoldMessenger.of(context);
    final navigator = Navigator.of(context);

    final newTx = _originalTx.copyWith(
      amountCents: amountCents,
      date: _expenseDate,
      type: TransactionType.expense,
      note: _expenseNoteController.text.trim().isEmpty
          ? null
          : _expenseNoteController.text.trim(),
      merchant: _expenseMerchantController.text.trim().isEmpty
          ? null
          : _expenseMerchantController.text.trim(),
      accountId: accountId,
      fromAccountId: null,
      toAccountId: null,
    );

    setState(() => _isSaving = true);
    try {
      await transactionProvider.updateTransaction(
        old: widget.transactionWithItems,
        newTx: newTx,
        newLineItems: lineItems,
      );
      await accountProvider.loadAccounts();

      if (!context.mounted) {
        return;
      }

      messenger.showSnackBar(
        const SnackBar(content: Text('Transaction updated.')),
      );
      navigator.pop(true);
    } finally {
      if (mounted) {
        setState(() => _isSaving = false);
      }
    }
  }

  Future<void> _saveIncome() async {
    final form = _incomeFormKey.currentState;
    if (form == null || !form.validate()) {
      return;
    }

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

    final existingId = widget.transactionWithItems.lineItems.firstOrNull?.id ?? '';

    final lineItems = [
      LineItem(
        id: existingId,
        transactionId: _originalTx.id,
        amountCents: amountCents,
        categoryId: categoryId,
      ),
    ];

    final transactionProvider = context.read<TransactionProvider>();
    final accountProvider = context.read<AccountProvider>();
    final messenger = ScaffoldMessenger.of(context);
    final navigator = Navigator.of(context);

    final newTx = _originalTx.copyWith(
      amountCents: amountCents,
      date: _incomeDate,
      type: TransactionType.income,
      note: _incomeNoteController.text.trim().isEmpty
          ? null
          : _incomeNoteController.text.trim(),
      merchant: _incomeSourceController.text.trim().isEmpty
          ? null
          : _incomeSourceController.text.trim(),
      accountId: accountId,
      fromAccountId: null,
      toAccountId: null,
    );

    setState(() => _isSaving = true);
    try {
      await transactionProvider.updateTransaction(
        old: widget.transactionWithItems,
        newTx: newTx,
        newLineItems: lineItems,
      );
      await accountProvider.loadAccounts();

      if (!context.mounted) {
        return;
      }

      messenger.showSnackBar(
        const SnackBar(content: Text('Transaction updated.')),
      );
      navigator.pop(true);
    } finally {
      if (mounted) {
        setState(() => _isSaving = false);
      }
    }
  }

  Future<void> _saveTransfer() async {
    final form = _transferFormKey.currentState;
    if (form == null || !form.validate()) {
      return;
    }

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

    final transactionProvider = context.read<TransactionProvider>();
    final accountProvider = context.read<AccountProvider>();
    final messenger = ScaffoldMessenger.of(context);
    final navigator = Navigator.of(context);

    final newTx = _originalTx.copyWith(
      amountCents: amountCents,
      date: _transferDate,
      type: TransactionType.transfer,
      note: _transferNoteController.text.trim().isEmpty
          ? null
          : _transferNoteController.text.trim(),
      merchant: null,
      accountId: null,
      fromAccountId: fromAccountId,
      toAccountId: toAccountId,
    );

    setState(() => _isSaving = true);
    try {
      await transactionProvider.updateTransaction(
        old: widget.transactionWithItems,
        newTx: newTx,
        newLineItems: const [],
      );
      await accountProvider.loadAccounts();

      if (!context.mounted) {
        return;
      }

      messenger.showSnackBar(
        const SnackBar(content: Text('Transaction updated.')),
      );
      navigator.pop(true);
    } finally {
      if (mounted) {
        setState(() => _isSaving = false);
      }
    }
  }

  List<LineItem>? _buildExpenseLineItems(int amountCents, String categoryId) {
    if (!_expenseSplitMode) {
      final existingId = widget.transactionWithItems.lineItems.firstOrNull?.id ?? '';
      return [
        LineItem(
          id: existingId,
          transactionId: _originalTx.id,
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
          id: split.id,
          transactionId: _originalTx.id,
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

  int _currentSplitTotal() {
    var total = 0;
    for (final item in _splitLineItems) {
      total += CurrencyFormatter.parseToCents(item.amountController.text);
    }
    return total;
  }

  Future<DateTime?> _pickDate(DateTime current) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: current,
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
    );
    return picked;
  }

  String _screenTitle(TransactionType type) {
    switch (type) {
      case TransactionType.expense:
        return 'Edit Expense';
      case TransactionType.income:
        return 'Edit Income';
      case TransactionType.transfer:
        return 'Edit Transfer';
    }
  }

  void _showMessage(String message) {
    if (!mounted) {
      return;
    }
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}

class _DateField extends StatelessWidget {
  const _DateField({
    required this.label,
    required this.value,
    required this.onTap,
  });

  final String label;
  final DateTime value;
  final VoidCallback onTap;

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
  _SplitLineItemController({
    this.id = '',
    this.categoryId,
    String amountText = '',
  }) : amountController = TextEditingController(text: amountText);

  final String id;
  final TextEditingController amountController;
  String? categoryId;

  void dispose() {
    amountController.dispose();
  }
}
