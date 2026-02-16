import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';
import 'package:intl/intl.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/models/budget_rule.dart';

const _uuid = Uuid();

class BudgetProvider extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;
  List<BudgetRule> _budgets = [];

  List<BudgetRule> get budgets => _budgets;

  String get currentMonth => DateFormat('yyyy-MM').format(DateTime.now());

  List<BudgetRule> get currentMonthBudgets =>
      _budgets.where((b) => b.month == currentMonth).toList();

  Future<void> loadBudgets() async {
    final db = await _db.database;
    final maps = await db.query('budget_rules');
    _budgets = maps.map((m) => BudgetRule.fromMap(m)).toList();
    notifyListeners();
  }

  Future<void> setBudget({
    required String categoryId,
    required int limitCents,
    String? month,
  }) async {
    final budgetMonth = month ?? currentMonth;
    final db = await _db.database;

    // Check if budget exists for this category+month
    final existing = _budgets.where(
      (b) => b.categoryId == categoryId && b.month == budgetMonth,
    ).firstOrNull;

    if (existing != null) {
      // Update
      final updated = existing.copyWith(limitCents: limitCents);
      await db.update(
        'budget_rules',
        updated.toMap(),
        where: 'id = ?',
        whereArgs: [updated.id],
      );
      final index = _budgets.indexWhere((b) => b.id == existing.id);
      if (index != -1) _budgets[index] = updated;
    } else {
      // Create
      final budget = BudgetRule(
        id: _uuid.v4(),
        categoryId: categoryId,
        limitCents: limitCents,
        month: budgetMonth,
      );
      await db.insert('budget_rules', budget.toMap());
      _budgets.add(budget);
    }

    // Also create for future months (carry forward)
    // The spec says "Budget applies to current calendar month and all future months until changed"
    // We'll handle this by copying to future months when viewing them
    notifyListeners();
  }

  Future<void> deleteBudget(String budgetId) async {
    final db = await _db.database;
    await db.delete('budget_rules', where: 'id = ?', whereArgs: [budgetId]);
    _budgets.removeWhere((b) => b.id == budgetId);
    notifyListeners();
  }

  BudgetRule? getBudgetForCategory(String categoryId, {String? month}) {
    final m = month ?? currentMonth;
    return _budgets.where(
      (b) => b.categoryId == categoryId && b.month == m,
    ).firstOrNull;
  }

  /// Ensure budgets carry forward to given month
  Future<void> ensureBudgetsForMonth(String month) async {
    if (month == currentMonth) return;

    // Find the most recent month that has budgets
    final existingMonths = _budgets.map((b) => b.month).toSet().toList()
      ..sort();

    if (existingMonths.isEmpty) return;

    // Check if month already has budgets
    final hasMonth = _budgets.any((b) => b.month == month);
    if (hasMonth) return;

    // Copy from most recent month
    final latestMonth = existingMonths.last;
    final latestBudgets = _budgets.where((b) => b.month == latestMonth);

    final db = await _db.database;
    final batch = db.batch();
    final newBudgets = <BudgetRule>[];

    for (final b in latestBudgets) {
      final newBudget = BudgetRule(
        id: _uuid.v4(),
        categoryId: b.categoryId,
        limitCents: b.limitCents,
        month: month,
      );
      batch.insert('budget_rules', newBudget.toMap());
      newBudgets.add(newBudget);
    }

    await batch.commit(noResult: true);
    _budgets.addAll(newBudgets);
    notifyListeners();
  }
}
