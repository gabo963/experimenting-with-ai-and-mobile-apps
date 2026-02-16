import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:money_app/models/account.dart';
import 'package:money_app/models/transaction.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/budget_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/screens/accounts/account_list_screen.dart';
import 'package:money_app/screens/categories/category_list_screen.dart';
import 'package:money_app/screens/recurring/recurring_list_screen.dart';
import 'package:provider/provider.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final txProvider = context.watch<TransactionProvider>();
    final budgetProvider = context.watch<BudgetProvider>();

    final now = DateTime.now();
    final monthStart = DateTime(now.year, now.month, 1);
    final monthEnd = DateTime(now.year, now.month + 1, 0);
    final spendingByCategory =
        txProvider.getSpendingByCategory(monthStart, monthEnd);

    final budgetAlerts = budgetProvider.currentMonthBudgets
        .map((budget) {
          final spent = spendingByCategory[budget.categoryId] ?? 0;
          if (budget.limitCents <= 0) return null;
          final ratio = spent / budget.limitCents;
          if (ratio < 0.8) return null;
          final category = categoryProvider.getCategoryById(budget.categoryId);
          return _BudgetAlertData(
            categoryName: category?.name ?? 'Unknown Category',
            spentCents: spent,
            limitCents: budget.limitCents,
            progress: ratio,
          );
        })
        .whereType<_BudgetAlertData>()
        .toList()
      ..sort((a, b) => b.progress.compareTo(a.progress));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        actions: [
          PopupMenuButton<String>(
            icon: const Icon(Icons.more_vert),
            onSelected: (value) {
              switch (value) {
                case 'accounts':
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const AccountListScreen()),
                  );
                case 'categories':
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const CategoryListScreen()),
                  );
                case 'recurring':
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const RecurringListScreen()),
                  );
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'accounts',
                child: ListTile(
                  leading: Icon(Icons.account_balance_wallet),
                  title: Text('Accounts'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
              const PopupMenuItem(
                value: 'categories',
                child: ListTile(
                  leading: Icon(Icons.category),
                  title: Text('Categories'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
              const PopupMenuItem(
                value: 'recurring',
                child: ListTile(
                  leading: Icon(Icons.repeat),
                  title: Text('Recurring'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
            ],
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _NetWorthCard(
              label: 'Net Worth',
              amount: appState.formatCents(accountProvider.netWorthCents),
            ),
            const SizedBox(height: 16),
            _SectionTitle(title: 'Account Summary'),
            const SizedBox(height: 8),
            Card(
              child: accountProvider.activeAccounts.isEmpty
                  ? const Padding(
                      padding: EdgeInsets.all(16),
                      child: Text('No active accounts yet.'),
                    )
                  : Column(
                      children: accountProvider.activeAccounts.map((account) {
                        final subtitleParts = <String>[
                          Account.typeLabel(account.type),
                        ];
                        if (account.isCreditCard) {
                          subtitleParts.add(
                            'Available: ${appState.formatAmount(account.availableCredit)}',
                          );
                        }

                        return ListTile(
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => AccountDetailScreen(
                                accountId: account.id,
                              ),
                            ),
                          ),
                          title: Text(account.name),
                          subtitle: Text(subtitleParts.join(' • ')),
                          trailing: Text(
                            appState.formatCents(account.balanceCents),
                            style: Theme.of(context)
                                .textTheme
                                .titleMedium
                                ?.copyWith(fontWeight: FontWeight.w700),
                          ),
                        );
                      }).toList(),
                    ),
            ),
            const SizedBox(height: 16),
            _SectionTitle(title: 'Budget Alerts'),
            const SizedBox(height: 8),
            if (budgetAlerts.isEmpty)
              const Card(
                child: Padding(
                  padding: EdgeInsets.all(16),
                  child: Text('All budget categories are under control.'),
                ),
              )
            else
              Column(
                children: budgetAlerts
                    .map(
                      (alert) => Card(
                        margin: const EdgeInsets.only(bottom: 8),
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      alert.categoryName,
                                      style: const TextStyle(
                                        fontWeight: FontWeight.w700,
                                      ),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    '${appState.formatCents(alert.spentCents)} / ${appState.formatCents(alert.limitCents)}',
                                    style:
                                        Theme.of(context).textTheme.bodySmall,
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              LinearProgressIndicator(
                                value: alert.progress.clamp(0, 1),
                                color: alert.progress >= 1
                                    ? Colors.red
                                    : Colors.amber,
                                minHeight: 8,
                              ),
                            ],
                          ),
                        ),
                      ),
                    )
                    .toList(),
              ),
            const SizedBox(height: 16),
            _SectionTitle(title: 'Recent Transactions'),
            const SizedBox(height: 8),
            Card(
              child: txProvider.recentTransactions.isEmpty
                  ? const Padding(
                      padding: EdgeInsets.all(16),
                      child: Text('No transactions yet.'),
                    )
                  : Column(
                      children: txProvider.recentTransactions.map((twi) {
                        final tx = twi.transaction;
                        final lineItem = twi.lineItems.firstOrNull;
                        final category = lineItem == null
                            ? null
                            : categoryProvider.getCategoryById(
                                lineItem.categoryId,
                              );
                        final title = (tx.merchant?.isNotEmpty ?? false)
                            ? tx.merchant!
                            : (tx.note?.isNotEmpty ?? false)
                                ? tx.note!
                                : 'Untitled transaction';

                        final amountColor = _amountColor(tx.type);
                        final amountCents = tx.type == TransactionType.expense
                            ? -tx.amountCents
                            : tx.amountCents;

                        return ListTile(
                          leading: CircleAvatar(
                            backgroundColor:
                                (category?.color ?? Colors.grey).withValues(
                              alpha: 0.15,
                            ),
                            child: Icon(
                              category?.icon ?? Icons.swap_horiz,
                              color: category?.color ?? Colors.grey,
                            ),
                          ),
                          title: Text(
                            title,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          subtitle: Text(
                            '${DateFormat('MMM d').format(tx.date)} • ${category?.name ?? 'Uncategorized'}',
                          ),
                          trailing: Text(
                            appState.formatCents(amountCents),
                            style: TextStyle(
                              color: amountColor,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        );
                      }).toList(),
                    ),
            ),
          ],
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

class _SectionTitle extends StatelessWidget {
  const _SectionTitle({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Text(
      title,
      style: Theme.of(
        context,
      ).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
    );
  }
}

class _NetWorthCard extends StatelessWidget {
  const _NetWorthCard({required this.label, required this.amount});

  final String label;
  final String amount;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF05445E), Color(0xFF189AB4)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: Colors.white.withValues(alpha: 0.85),
                ),
          ),
          const SizedBox(height: 8),
          Text(
            amount,
            style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                  color: Colors.white,
                  fontWeight: FontWeight.w800,
                ),
          ),
        ],
      ),
    );
  }
}

class _BudgetAlertData {
  const _BudgetAlertData({
    required this.categoryName,
    required this.spentCents,
    required this.limitCents,
    required this.progress,
  });

  final String categoryName;
  final int spentCents;
  final int limitCents;
  final double progress;
}
