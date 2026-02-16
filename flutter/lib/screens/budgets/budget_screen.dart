import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import 'package:money_app/models/budget_rule.dart';
import 'package:money_app/models/category.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/budget_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/utils/currency.dart';

class BudgetScreen extends StatefulWidget {
  const BudgetScreen({super.key});

  @override
  State<BudgetScreen> createState() => _BudgetScreenState();
}

class _BudgetScreenState extends State<BudgetScreen> {
  DateTime get _now => DateTime.now();
  DateTime get _monthStart => DateTime(_now.year, _now.month, 1);
  DateTime get _monthEnd => DateTime(_now.year, _now.month + 1, 0);
  bool _carryForwardChecked = false;

  @override
  Widget build(BuildContext context) {
    final AppState appState = context.watch<AppState>();
    final BudgetProvider budgetProvider = context.watch<BudgetProvider>();
    final CategoryProvider categoryProvider = context.watch<CategoryProvider>();
    final TransactionProvider txProvider = context.watch<TransactionProvider>();

    // Auto carry-forward budgets from previous month if current month has none
    if (!_carryForwardChecked) {
      _carryForwardChecked = true;
      final currentMonth = DateFormat('yyyy-MM').format(_now);
      budgetProvider.ensureBudgetsForMonth(currentMonth);
    }

    final Map<String, int> spendingByCategory =
        txProvider.getSpendingByCategory(_monthStart, _monthEnd);

    final List<_BudgetRowData> budgetRows = budgetProvider.currentMonthBudgets
        .map((BudgetRule budget) {
          final Category? category =
              categoryProvider.getCategoryById(budget.categoryId);
          if (category == null) return null;

          final int spent = spendingByCategory[budget.categoryId] ?? 0;
          final double percentage =
              budget.limitCents == 0 ? 0 : spent / budget.limitCents;

          return _BudgetRowData(
            budget: budget,
            category: category,
            spentCents: spent,
            percentage: percentage,
          );
        })
        .whereType<_BudgetRowData>()
        .toList()
      ..sort((a, b) {
        final bool aOver = a.spentCents > a.budget.limitCents;
        final bool bOver = b.spentCents > b.budget.limitCents;
        if (aOver != bOver) {
          return aOver ? -1 : 1;
        }
        return b.percentage.compareTo(a.percentage);
      });

    final Set<String> budgetedCategoryIds = budgetProvider.currentMonthBudgets
        .map((BudgetRule b) => b.categoryId)
        .toSet();

    final List<_CategorySpendingData> unbudgetedSpending =
        categoryProvider.expenseCategories
            .where((Category c) => !budgetedCategoryIds.contains(c.id))
            .map((Category category) {
              final int amount = spendingByCategory[category.id] ?? 0;
              return _CategorySpendingData(category: category, amountCents: amount);
            })
            .where((entry) => entry.amountCents > 0)
            .toList()
          ..sort((a, b) => b.amountCents.compareTo(a.amountCents));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Budgets'),
        actions: <Widget>[
          IconButton(
            tooltip: 'Add budget',
            onPressed: () => _showAddBudgetDialog(context),
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
        children: <Widget>[
          Text(
            DateFormat('MMMM yyyy').format(_now),
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 12),
          if (budgetRows.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Text(
                  'No budgets yet. Tap + to set your first spending limit.',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
            )
          else
            ...budgetRows.map(
              (row) => _buildBudgetCard(
                context: context,
                appState: appState,
                row: row,
              ),
            ),
          const SizedBox(height: 20),
          Text(
            'Unbudgeted Spending',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 8),
          if (unbudgetedSpending.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(14),
                child: Text('No unbudgeted spending this month.'),
              ),
            )
          else
            Card(
              child: Column(
                children: unbudgetedSpending.asMap().entries.map((entry) {
                  final int index = entry.key;
                  final _CategorySpendingData item = entry.value;
                  return Column(
                    children: <Widget>[
                      ListTile(
                        leading: CircleAvatar(
                          backgroundColor: item.category.color.withValues(alpha: 0.15),
                          foregroundColor: item.category.color,
                          child: Icon(item.category.icon),
                        ),
                        title: Text(item.category.name),
                        trailing: Text(
                          appState.formatCents(item.amountCents),
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                      ),
                      if (index != unbudgetedSpending.length - 1)
                        const Divider(height: 1),
                    ],
                  );
                }).toList(),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildBudgetCard({
    required BuildContext context,
    required AppState appState,
    required _BudgetRowData row,
  }) {
    final int remaining = row.budget.limitCents - row.spentCents;
    final bool isOver = remaining < 0;
    final Color progressColor = row.percentage >= 1
        ? Colors.red
        : (row.percentage >= 0.8 ? Colors.amber : Colors.green);

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () => _showBudgetActions(context, row),
        onLongPress: () => _showBudgetActions(context, row),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                children: <Widget>[
                  CircleAvatar(
                    backgroundColor: row.category.color.withValues(alpha: 0.16),
                    foregroundColor: row.category.color,
                    child: Icon(row.category.icon),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      row.category.name,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                  ),
                  Text(
                    '${(row.percentage * 100).toStringAsFixed(0)}%',
                    style: Theme.of(context)
                        .textTheme
                        .titleSmall
                        ?.copyWith(fontWeight: FontWeight.w700),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                'Spent: ${appState.formatCents(row.spentCents)} / ${appState.formatCents(row.budget.limitCents)}',
              ),
              const SizedBox(height: 4),
              Text(
                isOver
                    ? 'Over by: ${appState.formatCents(-remaining)}'
                    : 'Remaining: ${appState.formatCents(remaining)}',
                style: TextStyle(
                  color: isOver ? Colors.red : null,
                  fontWeight: isOver ? FontWeight.w600 : FontWeight.w500,
                ),
              ),
              const SizedBox(height: 10),
              ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: LinearProgressIndicator(
                  minHeight: 10,
                  value: math.min(row.percentage, 1),
                  color: progressColor,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _showAddBudgetDialog(BuildContext context) async {
    final BudgetProvider budgetProvider = context.read<BudgetProvider>();
    final CategoryProvider categoryProvider = context.read<CategoryProvider>();

    final Set<String> existingCategoryIds = budgetProvider.currentMonthBudgets
        .map((BudgetRule b) => b.categoryId)
        .toSet();

    final List<Category> availableCategories = categoryProvider.expenseCategories
        .where((Category c) => !existingCategoryIds.contains(c.id))
        .toList();

    if (availableCategories.isEmpty) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('All expense categories already have budgets.')),
      );
      return;
    }

    String selectedCategoryId = availableCategories.first.id;
    final TextEditingController amountController = TextEditingController();

    final bool? saved = await showDialog<bool>(
      context: context,
      builder: (BuildContext dialogContext) {
        return StatefulBuilder(
          builder: (BuildContext context, StateSetter setState) {
            return AlertDialog(
              title: const Text('Add Budget'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  DropdownButtonFormField<String>(
                    initialValue: selectedCategoryId,
                    decoration: const InputDecoration(labelText: 'Category'),
                    items: availableCategories
                        .map(
                          (Category category) => DropdownMenuItem<String>(
                            value: category.id,
                            child: Text(category.name),
                          ),
                        )
                        .toList(),
                    onChanged: (String? value) {
                      if (value == null) return;
                      setState(() => selectedCategoryId = value);
                    },
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: amountController,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: 'Monthly limit',
                      hintText: '0.00',
                    ),
                  ),
                ],
              ),
              actions: <Widget>[
                TextButton(
                  onPressed: () => Navigator.of(dialogContext).pop(false),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed: () {
                    final int limitCents =
                        CurrencyFormatter.parseToCents(amountController.text.trim());
                    if (limitCents <= 0) {
                      ScaffoldMessenger.of(dialogContext).showSnackBar(
                        const SnackBar(content: Text('Enter a valid amount greater than zero.')),
                      );
                      return;
                    }
                    budgetProvider.setBudget(
                      categoryId: selectedCategoryId,
                      limitCents: limitCents,
                    );
                    Navigator.of(dialogContext).pop(true);
                  },
                  child: const Text('Save'),
                ),
              ],
            );
          },
        );
      },
    );

    amountController.dispose();

    if (saved == true && mounted) {
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Budget saved.')),
      );
    }
  }

  Future<void> _showBudgetActions(BuildContext context, _BudgetRowData row) async {
    final scaffoldMessenger = ScaffoldMessenger.of(context);
    final budgetProvider = context.read<BudgetProvider>();

    final String? action = await showModalBottomSheet<String>(
      context: context,
      builder: (BuildContext sheetContext) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            ListTile(
              leading: const Icon(Icons.edit),
              title: const Text('Edit budget limit'),
              onTap: () => Navigator.of(sheetContext).pop('edit'),
            ),
            ListTile(
              leading: const Icon(Icons.delete_outline, color: Colors.red),
              title: const Text('Delete budget'),
              onTap: () => Navigator.of(sheetContext).pop('delete'),
            ),
          ],
        ),
      ),
    );

    if (!mounted || action == null) return;

    if (action == 'edit') {
      if (!context.mounted) return;
      await _showEditBudgetDialog(context, row);
      return;
    }

    if (action == 'delete') {
      if (!context.mounted) return;
      final bool confirm = await showDialog<bool>(
            context: context,
            builder: (BuildContext dialogContext) {
              return AlertDialog(
                title: const Text('Delete Budget'),
                content: Text('Delete budget for ${row.category.name}?'),
                actions: <Widget>[
                  TextButton(
                    onPressed: () => Navigator.of(dialogContext).pop(false),
                    child: const Text('Cancel'),
                  ),
                  FilledButton(
                    onPressed: () => Navigator.of(dialogContext).pop(true),
                    style: FilledButton.styleFrom(backgroundColor: Colors.red),
                    child: const Text('Delete'),
                  ),
                ],
              );
            },
          ) ??
          false;

      if (!confirm || !mounted) return;
      await budgetProvider.deleteBudget(row.budget.id);
      scaffoldMessenger.showSnackBar(
        const SnackBar(content: Text('Budget deleted.')),
      );
    }
  }

  Future<void> _showEditBudgetDialog(
    BuildContext context,
    _BudgetRowData row,
  ) async {
    final AppState appState = context.read<AppState>();
    final BudgetProvider budgetProvider = context.read<BudgetProvider>();
    final ScaffoldMessengerState scaffoldMessenger = ScaffoldMessenger.of(context);
    final TextEditingController amountController = TextEditingController(
      text: row.budget.limit.toStringAsFixed(
        appState.currencyConfig.decimalDigits > 0 ? appState.currencyConfig.decimalDigits : 0,
      ),
    );

    final bool? saved = await showDialog<bool>(
      context: context,
      builder: (BuildContext dialogContext) {
        return AlertDialog(
          title: Text('Edit ${row.category.name} Budget'),
          content: TextField(
            controller: amountController,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: const InputDecoration(
              labelText: 'Monthly limit',
              hintText: '0.00',
            ),
          ),
          actions: <Widget>[
            TextButton(
              onPressed: () => Navigator.of(dialogContext).pop(false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                final int limitCents =
                    CurrencyFormatter.parseToCents(amountController.text.trim());
                if (limitCents <= 0) {
                  ScaffoldMessenger.of(dialogContext).showSnackBar(
                    const SnackBar(content: Text('Enter a valid amount greater than zero.')),
                  );
                  return;
                }
                budgetProvider.setBudget(
                      categoryId: row.budget.categoryId,
                      limitCents: limitCents,
                    );
                Navigator.of(dialogContext).pop(true);
              },
              child: const Text('Save'),
            ),
          ],
        );
      },
    );

    amountController.dispose();

    if (saved == true && mounted) {
      scaffoldMessenger.showSnackBar(
        const SnackBar(content: Text('Budget updated.')),
      );
    }
  }
}

class _BudgetRowData {
  final BudgetRule budget;
  final Category category;
  final int spentCents;
  final double percentage;

  const _BudgetRowData({
    required this.budget,
    required this.category,
    required this.spentCents,
    required this.percentage,
  });
}

class _CategorySpendingData {
  final Category category;
  final int amountCents;

  const _CategorySpendingData({
    required this.category,
    required this.amountCents,
  });
}
