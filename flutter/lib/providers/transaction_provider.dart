import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/models/transaction.dart';
import 'package:money_app/models/line_item.dart';

const _uuid = Uuid();

class TransactionWithItems {
  final Transaction transaction;
  final List<LineItem> lineItems;

  TransactionWithItems({required this.transaction, required this.lineItems});
}

class TransactionProvider extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;
  List<TransactionWithItems> _transactions = [];

  List<TransactionWithItems> get transactions => _transactions;

  List<TransactionWithItems> get recentTransactions {
    final sorted = List<TransactionWithItems>.from(_transactions)
      ..sort((a, b) => b.transaction.date.compareTo(a.transaction.date));
    return sorted.take(5).toList();
  }

  Future<void> loadTransactions() async {
    final db = await _db.database;
    final txMaps = await db.query('transactions_', orderBy: 'date DESC');
    final liMaps = await db.query('line_items');

    final lineItemsByTx = <String, List<LineItem>>{};
    for (final li in liMaps) {
      final item = LineItem.fromMap(li);
      lineItemsByTx.putIfAbsent(item.transactionId, () => []).add(item);
    }

    _transactions = txMaps.map((m) {
      final tx = Transaction.fromMap(m);
      return TransactionWithItems(
        transaction: tx,
        lineItems: lineItemsByTx[tx.id] ?? [],
      );
    }).toList();

    notifyListeners();
  }

  Future<TransactionWithItems> createExpense({
    required int amountCents,
    required DateTime date,
    required String accountId,
    required List<LineItem> lineItems,
    String? note,
    String? merchant,
    String? recurringRuleId,
  }) async {
    final tx = Transaction(
      id: _uuid.v4(),
      amountCents: amountCents,
      date: date,
      type: TransactionType.expense,
      note: note,
      merchant: merchant,
      accountId: accountId,
      recurringRuleId: recurringRuleId,
    );

    final items = lineItems.map((li) => li.copyWith(
      id: li.id.isEmpty ? _uuid.v4() : li.id,
      transactionId: tx.id,
    )).toList();

    final db = await _db.database;
    await db.transaction((txn) async {
      await txn.insert('transactions_', tx.toMap());
      for (final item in items) {
        await txn.insert('line_items', item.toMap());
      }
      // Decrease account balance
      await txn.rawUpdate(
        'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
        [amountCents, accountId],
      );
    });

    final result = TransactionWithItems(transaction: tx, lineItems: items);
    _transactions.insert(0, result);
    notifyListeners();
    return result;
  }

  Future<TransactionWithItems> createIncome({
    required int amountCents,
    required DateTime date,
    required String accountId,
    required String categoryId,
    String? note,
    String? source,
    String? recurringRuleId,
  }) async {
    final tx = Transaction(
      id: _uuid.v4(),
      amountCents: amountCents,
      date: date,
      type: TransactionType.income,
      note: note,
      merchant: source,
      accountId: accountId,
      recurringRuleId: recurringRuleId,
    );

    final item = LineItem(
      id: _uuid.v4(),
      transactionId: tx.id,
      amountCents: amountCents,
      categoryId: categoryId,
    );

    final db = await _db.database;
    await db.transaction((txn) async {
      await txn.insert('transactions_', tx.toMap());
      await txn.insert('line_items', item.toMap());
      // Increase account balance
      await txn.rawUpdate(
        'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
        [amountCents, accountId],
      );
    });

    final result = TransactionWithItems(transaction: tx, lineItems: [item]);
    _transactions.insert(0, result);
    notifyListeners();
    return result;
  }

  Future<TransactionWithItems> createTransfer({
    required int amountCents,
    required DateTime date,
    required String fromAccountId,
    required String toAccountId,
    String? note,
  }) async {
    final tx = Transaction(
      id: _uuid.v4(),
      amountCents: amountCents,
      date: date,
      type: TransactionType.transfer,
      note: note,
      fromAccountId: fromAccountId,
      toAccountId: toAccountId,
    );

    final db = await _db.database;
    await db.transaction((txn) async {
      await txn.insert('transactions_', tx.toMap());
      // Debit from-account
      await txn.rawUpdate(
        'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
        [amountCents, fromAccountId],
      );
      // Credit to-account
      await txn.rawUpdate(
        'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
        [amountCents, toAccountId],
      );
    });

    final result = TransactionWithItems(transaction: tx, lineItems: []);
    _transactions.insert(0, result);
    notifyListeners();
    return result;
  }

  Future<void> updateTransaction({
    required TransactionWithItems old,
    required Transaction newTx,
    required List<LineItem> newLineItems,
  }) async {
    final db = await _db.database;
    final oldTx = old.transaction;

    await db.transaction((txn) async {
      // Reverse old balance effects
      if (oldTx.type == TransactionType.expense) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [oldTx.amountCents, oldTx.accountId],
        );
      } else if (oldTx.type == TransactionType.income) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [oldTx.amountCents, oldTx.accountId],
        );
      } else if (oldTx.type == TransactionType.transfer) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [oldTx.amountCents, oldTx.fromAccountId],
        );
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [oldTx.amountCents, oldTx.toAccountId],
        );
      }

      // Apply new balance effects
      if (newTx.type == TransactionType.expense) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [newTx.amountCents, newTx.accountId],
        );
      } else if (newTx.type == TransactionType.income) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [newTx.amountCents, newTx.accountId],
        );
      } else if (newTx.type == TransactionType.transfer) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [newTx.amountCents, newTx.fromAccountId],
        );
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [newTx.amountCents, newTx.toAccountId],
        );
      }

      // Update transaction record
      await txn.update('transactions_', newTx.toMap(),
          where: 'id = ?', whereArgs: [newTx.id]);

      // Replace line items
      await txn.delete('line_items',
          where: 'transaction_id = ?', whereArgs: [newTx.id]);
      for (final item in newLineItems) {
        final li = item.copyWith(
          id: item.id.isEmpty ? _uuid.v4() : item.id,
          transactionId: newTx.id,
        );
        await txn.insert('line_items', li.toMap());
      }
    });

    final index = _transactions.indexWhere(
        (t) => t.transaction.id == newTx.id);
    if (index != -1) {
      _transactions[index] = TransactionWithItems(
        transaction: newTx,
        lineItems: newLineItems,
      );
    }
    notifyListeners();
  }

  Future<void> deleteTransaction(TransactionWithItems twi) async {
    final tx = twi.transaction;
    final db = await _db.database;

    await db.transaction((txn) async {
      // Reverse balance effects
      if (tx.type == TransactionType.expense) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [tx.amountCents, tx.accountId],
        );
      } else if (tx.type == TransactionType.income) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [tx.amountCents, tx.accountId],
        );
      } else if (tx.type == TransactionType.transfer) {
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
          [tx.amountCents, tx.fromAccountId],
        );
        await txn.rawUpdate(
          'UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?',
          [tx.amountCents, tx.toAccountId],
        );
      }

      await txn.delete('line_items',
          where: 'transaction_id = ?', whereArgs: [tx.id]);
      await txn.delete('transactions_', where: 'id = ?', whereArgs: [tx.id]);
    });

    _transactions.removeWhere((t) => t.transaction.id == tx.id);
    notifyListeners();
  }

  /// Get transactions for a specific account
  List<TransactionWithItems> getForAccount(String accountId) {
    return _transactions.where((t) {
      final tx = t.transaction;
      return tx.accountId == accountId ||
          tx.fromAccountId == accountId ||
          tx.toAccountId == accountId;
    }).toList()
      ..sort((a, b) => b.transaction.date.compareTo(a.transaction.date));
  }

  /// Get spending by category for date range
  Map<String, int> getSpendingByCategory(DateTime start, DateTime end) {
    final result = <String, int>{};
    for (final twi in _transactions) {
      final tx = twi.transaction;
      if (tx.type != TransactionType.expense) continue;
      if (tx.date.isBefore(start) || tx.date.isAfter(end)) continue;
      for (final li in twi.lineItems) {
        result[li.categoryId] = (result[li.categoryId] ?? 0) + li.amountCents;
      }
    }
    return result;
  }

  /// Get total income for date range
  int getTotalIncome(DateTime start, DateTime end) {
    int total = 0;
    for (final twi in _transactions) {
      final tx = twi.transaction;
      if (tx.type != TransactionType.income) continue;
      if (tx.date.isBefore(start) || tx.date.isAfter(end)) continue;
      total += tx.amountCents;
    }
    return total;
  }

  /// Get total expenses for date range
  int getTotalExpenses(DateTime start, DateTime end) {
    int total = 0;
    for (final twi in _transactions) {
      final tx = twi.transaction;
      if (tx.type != TransactionType.expense) continue;
      if (tx.date.isBefore(start) || tx.date.isAfter(end)) continue;
      total += tx.amountCents;
    }
    return total;
  }

  /// Get merchant history for shorthand parser
  Map<String, String> getMerchantCategoryHistory() {
    final result = <String, String>{};
    for (final twi in _transactions) {
      final tx = twi.transaction;
      if (tx.merchant != null &&
          tx.merchant!.isNotEmpty &&
          twi.lineItems.isNotEmpty) {
        result[tx.merchant!.toLowerCase()] = twi.lineItems.first.categoryId;
      }
    }
    return result;
  }

  /// Get category usage counts for shorthand parser
  Map<String, int> getCategoryUsageCounts() {
    final result = <String, int>{};
    for (final twi in _transactions) {
      for (final li in twi.lineItems) {
        result[li.categoryId] = (result[li.categoryId] ?? 0) + 1;
      }
    }
    return result;
  }

  /// Get unique merchants for autocomplete
  List<String> getUniqueMerchants() {
    final merchants = <String>{};
    for (final twi in _transactions) {
      if (twi.transaction.merchant != null &&
          twi.transaction.merchant!.isNotEmpty) {
        merchants.add(twi.transaction.merchant!);
      }
    }
    return merchants.toList()..sort();
  }
}
