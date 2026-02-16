import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/models/recurring_rule.dart';
import 'package:money_app/models/line_item.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/providers/account_provider.dart';

const _uuid = Uuid();

class RecurringProvider extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;
  List<RecurringRule> _rules = [];
  List<String> _lastProcessedSummary = [];

  List<RecurringRule> get rules => _rules;
  List<RecurringRule> get activeRules =>
      _rules.where((r) => r.status == RecurringStatus.active).toList();
  List<String> get lastProcessedSummary => _lastProcessedSummary;

  Future<void> loadRules() async {
    final db = await _db.database;
    final maps = await db.query('recurring_rules');
    _rules = maps.map((m) => RecurringRule.fromMap(m)).toList();
    notifyListeners();
  }

  Future<RecurringRule> createRule({
    required int amountCents,
    required String accountId,
    required String categoryId,
    String? merchant,
    required RecurringFrequency frequency,
    required int dayOfRecurrence,
    required DateTime startDate,
    DateTime? endDate,
    required RecurringType type,
  }) async {
    final rule = RecurringRule(
      id: _uuid.v4(),
      amountCents: amountCents,
      accountId: accountId,
      categoryId: categoryId,
      merchant: merchant,
      frequency: frequency,
      dayOfRecurrence: dayOfRecurrence,
      startDate: startDate,
      endDate: endDate,
      status: RecurringStatus.active,
      type: type,
    );

    final db = await _db.database;
    await db.insert('recurring_rules', rule.toMap());
    _rules.add(rule);
    notifyListeners();
    return rule;
  }

  Future<void> updateRule(RecurringRule rule) async {
    final db = await _db.database;
    await db.update(
      'recurring_rules',
      rule.toMap(),
      where: 'id = ?',
      whereArgs: [rule.id],
    );
    final index = _rules.indexWhere((r) => r.id == rule.id);
    if (index != -1) _rules[index] = rule;
    notifyListeners();
  }

  Future<void> pauseRule(String ruleId) async {
    final index = _rules.indexWhere((r) => r.id == ruleId);
    if (index == -1) return;
    final updated = _rules[index].copyWith(status: RecurringStatus.paused);
    await updateRule(updated);
  }

  Future<void> resumeRule(String ruleId) async {
    final index = _rules.indexWhere((r) => r.id == ruleId);
    if (index == -1) return;
    // When resuming, set lastProcessedDate to now so it doesn't back-create
    final updated = _rules[index].copyWith(
      status: RecurringStatus.active,
      lastProcessedDate: DateTime.now(),
    );
    await updateRule(updated);
  }

  Future<void> deleteRule(String ruleId) async {
    final db = await _db.database;
    await db.delete('recurring_rules', where: 'id = ?', whereArgs: [ruleId]);
    _rules.removeWhere((r) => r.id == ruleId);
    notifyListeners();
  }

  /// Process all active recurring rules on app launch.
  /// Creates missed transactions and returns summary.
  Future<List<String>> processRecurringRules(
    TransactionProvider txProvider,
    AccountProvider acctProvider,
  ) async {
    _lastProcessedSummary = [];
    final today = DateTime.now();

    for (final rule in activeRules) {
      if (rule.endDate != null && today.isAfter(rule.endDate!)) continue;

      final dates = _calculateMissedDates(rule, today);
      for (final date in dates) {
        try {
          if (rule.type == RecurringType.expense) {
            await txProvider.createExpense(
              amountCents: rule.amountCents,
              date: date,
              accountId: rule.accountId,
              lineItems: [
                LineItem(
                  id: '',
                  transactionId: '',
                  amountCents: rule.amountCents,
                  categoryId: rule.categoryId,
                ),
              ],
              merchant: rule.merchant,
              recurringRuleId: rule.id,
            );
          } else {
            await txProvider.createIncome(
              amountCents: rule.amountCents,
              date: date,
              accountId: rule.accountId,
              categoryId: rule.categoryId,
              source: rule.merchant,
              recurringRuleId: rule.id,
            );
          }

          final typeLabel = rule.type == RecurringType.expense
              ? (rule.merchant ?? 'Expense')
              : (rule.merchant ?? 'Income');
          final amount = (rule.amountCents / 100).toStringAsFixed(2);
          final dateStr =
              '${date.month}/${date.day}';
          _lastProcessedSummary.add('$typeLabel \$$amount on $dateStr');

          // Update last processed date
          final updated = rule.copyWith(lastProcessedDate: date);
          await _updateRuleLastProcessed(updated);
        } catch (e) {
          // Don't update lastProcessedDate if creation failed
          debugPrint('Failed to create recurring transaction: $e');
        }
      }
    }

    await acctProvider.loadAccounts(); // Refresh balances
    notifyListeners();
    return _lastProcessedSummary;
  }

  Future<void> _updateRuleLastProcessed(RecurringRule rule) async {
    final db = await _db.database;
    await db.update(
      'recurring_rules',
      {'last_processed_date': rule.lastProcessedDate?.toIso8601String().substring(0, 10)},
      where: 'id = ?',
      whereArgs: [rule.id],
    );
    final index = _rules.indexWhere((r) => r.id == rule.id);
    if (index != -1) _rules[index] = rule;
  }

  List<DateTime> _calculateMissedDates(RecurringRule rule, DateTime today) {
    final dates = <DateTime>[];
    final startFrom = rule.lastProcessedDate != null
        ? rule.lastProcessedDate!.add(const Duration(days: 1))
        : rule.startDate;

    if (startFrom.isAfter(today)) return dates;

    DateTime current = startFrom;

    while (!current.isAfter(today)) {
      DateTime? nextOccurrence;

      switch (rule.frequency) {
        case RecurringFrequency.weekly:
          // Find next occurrence of the specified day of week
          nextOccurrence = _nextWeekday(current, rule.dayOfRecurrence);
          break;
        case RecurringFrequency.biWeekly:
          nextOccurrence = _nextBiWeekly(current, rule);
          break;
        case RecurringFrequency.monthly:
          nextOccurrence = _nextMonthly(current, rule.dayOfRecurrence);
          break;
      }

      if (nextOccurrence == null || nextOccurrence.isAfter(today)) break;
      if (rule.endDate != null && nextOccurrence.isAfter(rule.endDate!)) break;

      dates.add(nextOccurrence);
      current = nextOccurrence.add(const Duration(days: 1));
    }

    return dates;
  }

  DateTime? _nextWeekday(DateTime from, int dayOfWeek) {
    // dayOfWeek: 1=Monday, 7=Sunday
    var date = from;
    while (date.weekday != dayOfWeek) {
      date = date.add(const Duration(days: 1));
    }
    return date;
  }

  DateTime? _nextBiWeekly(DateTime from, RecurringRule rule) {
    // Calculate based on start date
    final startWeekday = _nextWeekday(rule.startDate, rule.dayOfRecurrence);
    if (startWeekday == null) return null;

    var current = startWeekday;
    while (current.isBefore(from)) {
      current = current.add(const Duration(days: 14));
    }
    return current;
  }

  DateTime? _nextMonthly(DateTime from, int dayOfMonth) {
    var year = from.year;
    var month = from.month;

    // Clamp day to actual days in month
    var day = _clampDay(year, month, dayOfMonth);
    var candidate = DateTime(year, month, day);

    if (candidate.isBefore(from)) {
      // Move to next month
      month++;
      if (month > 12) {
        month = 1;
        year++;
      }
      day = _clampDay(year, month, dayOfMonth);
      candidate = DateTime(year, month, day);
    }

    return candidate;
  }

  int _clampDay(int year, int month, int day) {
    final daysInMonth = DateTime(year, month + 1, 0).day;
    return day > daysInMonth ? daysInMonth : day;
  }
}
