import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/models/account.dart';
import 'package:money_app/models/transaction.dart';
import 'package:money_app/screens/transactions/edit_transaction_screen.dart';
import 'package:money_app/utils/currency.dart';
import 'package:intl/intl.dart';

class AccountListScreen extends StatelessWidget {
  const AccountListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Accounts'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () => _showCreateAccountDialog(context),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Net worth header
          Card(
            color: Theme.of(context).colorScheme.primaryContainer,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  Text(
                    'Net Worth',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    appState.formatCents(accountProvider.netWorthCents),
                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          // Active accounts
          if (accountProvider.activeAccounts.isNotEmpty) ...[
            Text(
              'Active Accounts',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            ...accountProvider.activeAccounts.map(
              (a) => _AccountCard(account: a),
            ),
          ],
          // Closed accounts
          if (accountProvider.accounts
              .where((a) => !a.isActive)
              .isNotEmpty) ...[
            const SizedBox(height: 16),
            Text(
              'Closed Accounts',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    color: Colors.grey,
                  ),
            ),
            const SizedBox(height: 8),
            ...accountProvider.accounts
                .where((a) => !a.isActive)
                .map((a) => _AccountCard(account: a, isClosed: true)),
          ],
        ],
      ),
    );
  }

  void _showCreateAccountDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _CreateAccountSheet(),
    );
  }
}

class _AccountCard extends StatelessWidget {
  final Account account;
  final bool isClosed;

  const _AccountCard({required this.account, this.isClosed = false});

  @override
  Widget build(BuildContext context) {
    final appState = context.read<AppState>();

    return Card(
      color: isClosed ? Colors.grey.shade100 : null,
      child: InkWell(
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => AccountDetailScreen(accountId: account.id),
          ),
        ),
        onLongPress: isClosed
            ? null
            : () => _showAccountOptions(context),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Icon(
                _iconForType(account.type),
                size: 32,
                color: isClosed ? Colors.grey : Theme.of(context).colorScheme.primary,
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      account.name,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    Text(
                      Account.typeLabel(account.type),
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    appState.formatCents(account.balanceCents),
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                  if (account.isCreditCard)
                    Text(
                      'Available: ${appState.formatCents((account.creditLimitCents - account.balanceCents))}',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Colors.grey,
                          ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  IconData _iconForType(AccountType type) {
    switch (type) {
      case AccountType.cash:
        return Icons.money;
      case AccountType.debitChecking:
        return Icons.account_balance;
      case AccountType.savings:
        return Icons.savings;
      case AccountType.creditCard:
        return Icons.credit_card;
    }
  }

  void _showAccountOptions(BuildContext context) {
    showModalBottomSheet(
      context: context,
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.edit),
              title: const Text('Edit Account'),
              onTap: () {
                Navigator.pop(ctx);
                _showEditDialog(context);
              },
            ),
            ListTile(
              leading: const Icon(Icons.close, color: Colors.red),
              title: const Text('Close Account', style: TextStyle(color: Colors.red)),
              onTap: () {
                Navigator.pop(ctx);
                _confirmClose(context);
              },
            ),
          ],
        ),
      ),
    );
  }

  void _showEditDialog(BuildContext context) {
    final nameController = TextEditingController(text: account.name);
    final limitController = TextEditingController(
      text: account.isCreditCard
          ? (account.creditLimitCents / 100).toStringAsFixed(2)
          : '',
    );

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Edit Account'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: const InputDecoration(labelText: 'Name'),
            ),
            if (account.isCreditCard) ...[
              const SizedBox(height: 16),
              TextField(
                controller: limitController,
                decoration: const InputDecoration(labelText: 'Credit Limit'),
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final provider = context.read<AccountProvider>();
              var updated = account.copyWith(name: nameController.text.trim());
              if (account.isCreditCard) {
                updated = updated.copyWith(
                  creditLimitCents: CurrencyFormatter.parseToCents(limitController.text),
                );
              }
              provider.updateAccount(updated);
              Navigator.pop(ctx);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  void _confirmClose(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Close Account?'),
        content: Text(
          'Close "${account.name}"? This cannot be undone. '
          'The account will remain in historical data but won\'t appear in new transactions.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () async {
              final provider = context.read<AccountProvider>();
              final success = await provider.closeAccount(account.id);
              if (ctx.mounted) Navigator.pop(ctx);
              if (!success && context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Cannot close: this is your only active account.'),
                  ),
                );
              }
            },
            child: const Text('Close Account'),
          ),
        ],
      ),
    );
  }
}

class _CreateAccountSheet extends StatefulWidget {
  const _CreateAccountSheet();

  @override
  State<_CreateAccountSheet> createState() => _CreateAccountSheetState();
}

class _CreateAccountSheetState extends State<_CreateAccountSheet> {
  final _nameController = TextEditingController();
  final _balanceController = TextEditingController(text: '0.00');
  final _limitController = TextEditingController(text: '0.00');
  AccountType _type = AccountType.debitChecking;
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _nameController.dispose();
    _balanceController.dispose();
    _limitController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 16,
        right: 16,
        top: 16,
        bottom: MediaQuery.of(context).viewInsets.bottom + 16,
      ),
      child: Form(
        key: _formKey,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Create Account',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(
                  labelText: 'Account Name',
                  border: OutlineInputBorder(),
                ),
                validator: (v) =>
                    v == null || v.trim().isEmpty ? 'Name is required' : null,
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<AccountType>(
                initialValue: _type,
                decoration: const InputDecoration(
                  labelText: 'Account Type',
                  border: OutlineInputBorder(),
                ),
                items: AccountType.values.map((t) {
                  return DropdownMenuItem(
                    value: t,
                    child: Text(Account.typeLabel(t)),
                  );
                }).toList(),
                onChanged: (v) => setState(() => _type = v!),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _balanceController,
                decoration: const InputDecoration(
                  labelText: 'Opening Balance',
                  border: OutlineInputBorder(),
                ),
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
              ),
              if (_type == AccountType.creditCard) ...[
                const SizedBox(height: 16),
                TextFormField(
                  controller: _limitController,
                  decoration: const InputDecoration(
                    labelText: 'Credit Limit',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType:
                      const TextInputType.numberWithOptions(decimal: true),
                ),
              ],
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _save,
                child: const Text('Create Account'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    final provider = context.read<AccountProvider>();
    await provider.createAccount(
      name: _nameController.text.trim(),
      type: _type,
      openingBalanceCents:
          CurrencyFormatter.parseToCents(_balanceController.text),
      creditLimitCents: _type == AccountType.creditCard
          ? CurrencyFormatter.parseToCents(_limitController.text)
          : 0,
    );

    if (mounted) Navigator.pop(context);
  }
}

class AccountDetailScreen extends StatelessWidget {
  final String accountId;

  const AccountDetailScreen({super.key, required this.accountId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();
    final txProvider = context.watch<TransactionProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final account = accountProvider.getAccountById(accountId);

    if (account == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Account')),
        body: const Center(child: Text('Account not found')),
      );
    }

    final transactions = txProvider.getForAccount(accountId);

    return Scaffold(
      appBar: AppBar(
        title: Text(account.name),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Account info card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  Text(
                    Account.typeLabel(account.type),
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    account.isCreditCard ? 'Balance Owed' : 'Balance',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  Text(
                    appState.formatCents(account.balanceCents),
                    style:
                        Theme.of(context).textTheme.headlineMedium?.copyWith(
                              fontWeight: FontWeight.bold,
                            ),
                  ),
                  if (account.isCreditCard) ...[
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        Column(
                          children: [
                            const Text('Credit Limit'),
                            Text(
                              appState.formatCents(account.creditLimitCents),
                              style: const TextStyle(fontWeight: FontWeight.bold),
                            ),
                          ],
                        ),
                        Column(
                          children: [
                            const Text('Available'),
                            Text(
                              appState.formatCents(
                                  account.creditLimitCents - account.balanceCents),
                              style: const TextStyle(fontWeight: FontWeight.bold),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Transaction History',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 8),
          if (transactions.isEmpty)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(32),
                child: Text('No transactions yet'),
              ),
            )
          else
            ...transactions.map((twi) {
              final tx = twi.transaction;
              final isExpense = tx.type == TransactionType.expense;
              final isIncome = tx.type == TransactionType.income;
              final isTransfer = tx.type == TransactionType.transfer;

              String categoryName = '';
              if (twi.lineItems.isNotEmpty) {
                final cat = categoryProvider
                    .getCategoryById(twi.lineItems.first.categoryId);
                if (cat != null) {
                  categoryName = cat.name;
                }
              }

              return Card(
                child: ListTile(
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => EditTransactionScreen(
                        transactionWithItems: twi,
                      ),
                    ),
                  ),
                  leading: CircleAvatar(
                    backgroundColor: isTransfer
                        ? Colors.blue.shade100
                        : isExpense
                            ? Colors.red.shade100
                            : Colors.green.shade100,
                    child: Icon(
                      isTransfer
                          ? Icons.swap_horiz
                          : isExpense
                              ? Icons.arrow_downward
                              : Icons.arrow_upward,
                      color: isTransfer
                          ? Colors.blue
                          : isExpense
                              ? Colors.red
                              : Colors.green,
                    ),
                  ),
                  title: Text(
                    isTransfer
                        ? 'Transfer'
                        : categoryName.isNotEmpty
                            ? categoryName
                            : (tx.merchant ?? 'Transaction'),
                  ),
                  subtitle: Text(
                    '${DateFormat('MMM d, yyyy').format(tx.date)}'
                    '${tx.merchant != null && tx.merchant!.isNotEmpty ? ' - ${tx.merchant}' : ''}'
                    '${tx.note != null && tx.note!.isNotEmpty ? ' - ${tx.note}' : ''}',
                  ),
                  trailing: Text(
                    '${isExpense ? '-' : isIncome ? '+' : ''}${appState.formatCents(tx.amountCents)}',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: isExpense
                          ? Colors.red
                          : isIncome
                              ? Colors.green
                              : Colors.blue,
                    ),
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
