import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:money_app/models/transaction.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/screens/transactions/edit_transaction_screen.dart';
import 'package:provider/provider.dart';

enum _DateRangeFilter { thisMonth, lastMonth, last3Months, custom }

enum _TransactionTypeFilter { all, expense, income, transfer }

class TransactionListScreen extends StatefulWidget {
  const TransactionListScreen({super.key});

  @override
  State<TransactionListScreen> createState() => _TransactionListScreenState();
}

class _TransactionListScreenState extends State<TransactionListScreen> {
  bool _isSearchMode = false;
  String _searchQuery = '';
  _DateRangeFilter _dateFilter = _DateRangeFilter.thisMonth;
  _TransactionTypeFilter _typeFilter = _TransactionTypeFilter.all;
  DateTimeRange? _customRange;
  final TextEditingController _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final txProvider = context.watch<TransactionProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final accountProvider = context.watch<AccountProvider>();
    final now = DateTime.now();
    final range = _resolveDateRange(now);

    final filtered = txProvider.transactions.where((twi) {
      final tx = twi.transaction;
      if (tx.date.isBefore(range.start) || tx.date.isAfter(range.end)) {
        return false;
      }

      if (!_matchesTypeFilter(tx.type)) {
        return false;
      }

      if (_searchQuery.trim().isEmpty) {
        return true;
      }

      final q = _searchQuery.toLowerCase();
      final merchant = tx.merchant?.toLowerCase() ?? '';
      final note = tx.note?.toLowerCase() ?? '';
      return merchant.contains(q) || note.contains(q);
    }).toList()
      ..sort((a, b) => b.transaction.date.compareTo(a.transaction.date));

    return Scaffold(
      appBar: AppBar(
        title: _isSearchMode
            ? TextField(
                controller: _searchController,
                autofocus: true,
                decoration: const InputDecoration(
                  hintText: 'Search merchant or note',
                  border: InputBorder.none,
                ),
                textInputAction: TextInputAction.search,
                onChanged: (value) {
                  setState(() {
                    _searchQuery = value;
                  });
                },
              )
            : const Text('Transactions'),
        actions: [
          IconButton(
            onPressed: () {
              setState(() {
                _isSearchMode = !_isSearchMode;
                if (!_isSearchMode) {
                  _searchController.clear();
                  _searchQuery = '';
                }
              });
            },
            icon: Icon(_isSearchMode ? Icons.close : Icons.search),
          ),
        ],
      ),
      body: Column(
        children: [
          _buildFilterBar(context),
          Expanded(
            child: filtered.isEmpty
                ? const Center(
                    child: Text('No transactions match current filters.'),
                  )
                : ListView.builder(
                    itemCount: filtered.length,
                    itemBuilder: (context, index) {
                      final twi = filtered[index];
                      final tx = twi.transaction;
                      final showHeader = index == 0 ||
                          !_isSameDay(
                            filtered[index - 1].transaction.date,
                            tx.date,
                          );

                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (showHeader)
                            Padding(
                              padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                              child: Text(
                                DateFormat('EEE, MMM d').format(tx.date),
                                style: Theme.of(context)
                                    .textTheme
                                    .titleSmall
                                    ?.copyWith(fontWeight: FontWeight.w700),
                              ),
                            ),
                          Dismissible(
                            key: ValueKey(tx.id),
                            direction: DismissDirection.endToStart,
                            background: Container(
                              margin: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 4,
                              ),
                              padding:
                                  const EdgeInsets.symmetric(horizontal: 16),
                              alignment: Alignment.centerRight,
                              decoration: BoxDecoration(
                                color: Colors.red.shade400,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: const Icon(
                                Icons.delete_outline,
                                color: Colors.white,
                              ),
                            ),
                            confirmDismiss: (_) async {
                              final transactionProvider =
                                  context.read<TransactionProvider>();
                              final accountProvider =
                                  context.read<AccountProvider>();
                              final messenger = ScaffoldMessenger.of(context);
                              final confirmed = await showDialog<bool>(
                                context: context,
                                builder: (context) => AlertDialog(
                                  title: const Text('Delete transaction?'),
                                  content: const Text(
                                    'This will permanently remove the transaction.',
                                  ),
                                  actions: [
                                    TextButton(
                                      onPressed: () {
                                        Navigator.of(context).pop(false);
                                      },
                                      child: const Text('Cancel'),
                                    ),
                                    FilledButton(
                                      onPressed: () {
                                        Navigator.of(context).pop(true);
                                      },
                                      child: const Text('Delete'),
                                    ),
                                  ],
                                ),
                              );

                              if (confirmed != true) {
                                return false;
                              }

                              await transactionProvider.deleteTransaction(twi);
                              await accountProvider.loadAccounts();

                              if (!mounted) {
                                return true;
                              }

                              messenger.showSnackBar(
                                const SnackBar(
                                  content: Text('Transaction deleted.'),
                                ),
                              );

                              return true;
                            },
                            child: _TransactionTile(
                              twi: twi,
                              appState: appState,
                              categoryProvider: categoryProvider,
                              accountProvider: accountProvider,
                              onTap: () => _showDetailsSheet(
                                context,
                                twi,
                                appState,
                                categoryProvider,
                                accountProvider,
                              ),
                            ),
                          ),
                        ],
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterBar(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 8),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(color: Theme.of(context).dividerColor),
        ),
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        child: Row(
          children: [
            FilterChip(
              label: const Text('This Month'),
              selected: _dateFilter == _DateRangeFilter.thisMonth,
              onSelected: (_) => _setDateFilter(_DateRangeFilter.thisMonth),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: const Text('Last Month'),
              selected: _dateFilter == _DateRangeFilter.lastMonth,
              onSelected: (_) => _setDateFilter(_DateRangeFilter.lastMonth),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: const Text('Last 3 Months'),
              selected: _dateFilter == _DateRangeFilter.last3Months,
              onSelected: (_) => _setDateFilter(_DateRangeFilter.last3Months),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: Text(
                _dateFilter == _DateRangeFilter.custom && _customRange != null
                    ? '${DateFormat('MMM d').format(_customRange!.start)} - ${DateFormat('MMM d').format(_customRange!.end)}'
                    : 'Custom',
              ),
              selected: _dateFilter == _DateRangeFilter.custom,
              onSelected: (_) => _pickCustomRange(),
            ),
            const SizedBox(width: 12),
            const VerticalDivider(width: 1),
            const SizedBox(width: 12),
            FilterChip(
              label: const Text('All'),
              selected: _typeFilter == _TransactionTypeFilter.all,
              onSelected: (_) => _setTypeFilter(_TransactionTypeFilter.all),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: const Text('Expense'),
              selected: _typeFilter == _TransactionTypeFilter.expense,
              onSelected: (_) => _setTypeFilter(_TransactionTypeFilter.expense),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: const Text('Income'),
              selected: _typeFilter == _TransactionTypeFilter.income,
              onSelected: (_) => _setTypeFilter(_TransactionTypeFilter.income),
            ),
            const SizedBox(width: 8),
            FilterChip(
              label: const Text('Transfer'),
              selected: _typeFilter == _TransactionTypeFilter.transfer,
              onSelected: (_) => _setTypeFilter(_TransactionTypeFilter.transfer),
            ),
          ],
        ),
      ),
    );
  }

  void _setDateFilter(_DateRangeFilter filter) {
    setState(() {
      _dateFilter = filter;
      if (filter != _DateRangeFilter.custom) {
        _customRange = null;
      }
    });
  }

  void _setTypeFilter(_TransactionTypeFilter filter) {
    setState(() {
      _typeFilter = filter;
    });
  }

  Future<void> _pickCustomRange() async {
    final now = DateTime.now();
    final picked = await showDateRangePicker(
      context: context,
      firstDate: DateTime(now.year - 5),
      lastDate: DateTime(now.year + 5),
      initialDateRange: _customRange,
    );

    if (picked == null) {
      return;
    }

    setState(() {
      _dateFilter = _DateRangeFilter.custom;
      _customRange = picked;
    });
  }

  ({DateTime start, DateTime end}) _resolveDateRange(DateTime now) {
    switch (_dateFilter) {
      case _DateRangeFilter.thisMonth:
        return (
          start: DateTime(now.year, now.month, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
      case _DateRangeFilter.lastMonth:
        return (
          start: DateTime(now.year, now.month - 1, 1),
          end: DateTime(now.year, now.month, 0),
        );
      case _DateRangeFilter.last3Months:
        return (
          start: DateTime(now.year, now.month - 2, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
      case _DateRangeFilter.custom:
        if (_customRange != null) {
          return (start: _customRange!.start, end: _customRange!.end);
        }
        return (
          start: DateTime(now.year, now.month, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
    }
  }

  bool _matchesTypeFilter(TransactionType type) {
    switch (_typeFilter) {
      case _TransactionTypeFilter.all:
        return true;
      case _TransactionTypeFilter.expense:
        return type == TransactionType.expense;
      case _TransactionTypeFilter.income:
        return type == TransactionType.income;
      case _TransactionTypeFilter.transfer:
        return type == TransactionType.transfer;
    }
  }

  bool _isSameDay(DateTime a, DateTime b) {
    return a.year == b.year && a.month == b.month && a.day == b.day;
  }

  Future<void> _showDetailsSheet(
    BuildContext context,
    TransactionWithItems twi,
    AppState appState,
    CategoryProvider categoryProvider,
    AccountProvider accountProvider,
  ) async {
    final parentContext = context;
    final tx = twi.transaction;
    final accountName = tx.accountId == null
        ? null
        : accountProvider.getAccountById(tx.accountId!)?.name;
    final fromName = tx.fromAccountId == null
        ? null
        : accountProvider.getAccountById(tx.fromAccountId!)?.name;
    final toName = tx.toAccountId == null
        ? null
        : accountProvider.getAccountById(tx.toAccountId!)?.name;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (context) {
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Transaction Details',
                        style: Theme.of(context)
                            .textTheme
                            .titleLarge
                            ?.copyWith(fontWeight: FontWeight.w700),
                      ),
                      IconButton(
                        onPressed: () => Navigator.of(context).pop(),
                        icon: const Icon(Icons.close),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  _detailRow('ID', tx.id),
                  _detailRow('Type', tx.type.name),
                  _detailRow('Date', DateFormat('yMMMd').format(tx.date)),
                  _detailRow('Amount', appState.formatCents(tx.amountCents)),
                  if (tx.merchant != null && tx.merchant!.isNotEmpty)
                    _detailRow('Merchant', tx.merchant!),
                  if (tx.note != null && tx.note!.isNotEmpty)
                    _detailRow('Note', tx.note!),
                  if (accountName != null) _detailRow('Account', accountName),
                  if (fromName != null)
                    _detailRow('From Account', fromName),
                  if (toName != null) _detailRow('To Account', toName),
                  if (tx.recurringRuleId != null)
                    _detailRow('Recurring Rule', tx.recurringRuleId!),
                  const SizedBox(height: 12),
                  Text(
                    'Line Items',
                    style: Theme.of(context)
                        .textTheme
                        .titleMedium
                        ?.copyWith(fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 8),
                  if (twi.lineItems.isEmpty)
                    const Text('No line items')
                  else
                    Column(
                      children: twi.lineItems.map((item) {
                        final category =
                            categoryProvider.getCategoryById(item.categoryId);
                        return ListTile(
                          contentPadding: EdgeInsets.zero,
                          leading: CircleAvatar(
                            radius: 16,
                            backgroundColor:
                                (category?.color ?? Colors.grey).withValues(
                              alpha: 0.15,
                            ),
                            child: Icon(
                              category?.icon ?? Icons.category,
                              color: category?.color ?? Colors.grey,
                              size: 18,
                            ),
                          ),
                          title: Text(category?.name ?? 'Uncategorized'),
                          subtitle: Text('Category ID: ${item.categoryId}'),
                          trailing: Text(
                            appState.formatCents(item.amountCents),
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        );
                      }).toList(),
                    ),
                  const SizedBox(height: 16),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: const Icon(Icons.edit),
                    title: const Text('Edit'),
                    onTap: () async {
                      Navigator.of(context).pop();
                      await Navigator.of(parentContext).push<bool>(
                        MaterialPageRoute(
                          builder: (_) => EditTransactionScreen(
                            transactionWithItems: twi,
                          ),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
}

class _TransactionTile extends StatelessWidget {
  const _TransactionTile({
    required this.twi,
    required this.appState,
    required this.categoryProvider,
    required this.accountProvider,
    required this.onTap,
  });

  final TransactionWithItems twi;
  final AppState appState;
  final CategoryProvider categoryProvider;
  final AccountProvider accountProvider;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final tx = twi.transaction;
    final firstItem = twi.lineItems.firstOrNull;
    final category = firstItem == null
        ? null
        : categoryProvider.getCategoryById(firstItem.categoryId);

    final title = (tx.merchant?.isNotEmpty ?? false)
        ? tx.merchant!
        : (tx.note?.isNotEmpty ?? false)
            ? tx.note!
            : 'Untitled transaction';

    final String accountName;
    if (tx.type == TransactionType.transfer) {
      final from = tx.fromAccountId == null
          ? null
          : accountProvider.getAccountById(tx.fromAccountId!);
      final to = tx.toAccountId == null
          ? null
          : accountProvider.getAccountById(tx.toAccountId!);
      accountName = '${from?.name ?? 'Unknown'} -> ${to?.name ?? 'Unknown'}';
    } else {
      accountName = tx.accountId == null
          ? 'Unknown account'
          : (accountProvider.getAccountById(tx.accountId!)?.name ??
              'Unknown account');
    }

    final amountColor = _amountColor(tx.type);
    final signedAmount =
        tx.type == TransactionType.expense ? -tx.amountCents : tx.amountCents;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      child: Material(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12),
        child: ListTile(
          onTap: onTap,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          leading: _CategoryBadge(category: category),
          title: Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          subtitle: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '${DateFormat('MMM d').format(tx.date)} • ${category?.name ?? (tx.type == TransactionType.transfer ? 'Transfer' : 'Uncategorized')}',
              ),
              Text(
                accountName,
                style: Theme.of(context)
                    .textTheme
                    .bodySmall
                    ?.copyWith(color: Colors.grey.shade700),
              ),
            ],
          ),
          trailing: Text(
            appState.formatCents(signedAmount),
            style: TextStyle(color: amountColor, fontWeight: FontWeight.w700),
          ),
        ),
      ),
    );
  }

  Color _amountColor(TransactionType type) {
    switch (type) {
      case TransactionType.expense:
        return Colors.red;
      case TransactionType.income:
        return Colors.green;
      case TransactionType.transfer:
        return Colors.blue;
    }
  }
}

class _CategoryBadge extends StatelessWidget {
  const _CategoryBadge({required this.category});

  final dynamic category;

  @override
  Widget build(BuildContext context) {
    if (category == null) {
      return const CircleAvatar(
        radius: 18,
        child: Icon(Icons.category, size: 18),
      );
    }

    return Stack(
      clipBehavior: Clip.none,
      children: [
        CircleAvatar(
          radius: 18,
          backgroundColor: category.color.withValues(alpha: 0.15),
          child: Icon(category.icon, color: category.color, size: 18),
        ),
        Positioned(
          right: -1,
          bottom: -1,
          child: Container(
            width: 10,
            height: 10,
            decoration: BoxDecoration(
              color: category.color,
              shape: BoxShape.circle,
              border: Border.all(
                color: Theme.of(context).colorScheme.surface,
                width: 1,
              ),
            ),
          ),
        ),
      ],
    );
  }
}
