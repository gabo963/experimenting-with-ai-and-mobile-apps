import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/models/account.dart';

const _uuid = Uuid();

class AccountProvider extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;
  List<Account> _accounts = [];
  String? _lastUsedAccountId;

  List<Account> get accounts => _accounts;
  List<Account> get activeAccounts =>
      _accounts.where((a) => a.isActive).toList();

  Account? get lastUsedAccount {
    if (_lastUsedAccountId != null) {
      return _accounts
          .where((a) => a.id == _lastUsedAccountId && a.isActive)
          .firstOrNull;
    }
    return activeAccounts.firstOrNull;
  }

  double get netWorth {
    double total = 0;
    for (final a in activeAccounts) {
      if (a.isCreditCard) {
        total -= a.balance; // Credit card balance is money owed
      } else {
        total += a.balance;
      }
    }
    return total;
  }

  int get netWorthCents {
    int total = 0;
    for (final a in activeAccounts) {
      if (a.isCreditCard) {
        total -= a.balanceCents;
      } else {
        total += a.balanceCents;
      }
    }
    return total;
  }

  Future<void> loadAccounts() async {
    final db = await _db.database;
    final maps = await db.query('accounts');
    _accounts = maps.map((m) => Account.fromMap(m)).toList();

    _lastUsedAccountId = await _db.getSetting('last_used_account_id');
    notifyListeners();
  }

  Future<Account> createAccount({
    required String name,
    required AccountType type,
    required int openingBalanceCents,
    int creditLimitCents = 0,
  }) async {
    final account = Account(
      id: _uuid.v4(),
      name: name,
      type: type,
      balanceCents: openingBalanceCents,
      creditLimitCents: creditLimitCents,
      status: AccountStatus.active,
    );

    final db = await _db.database;
    await db.insert('accounts', account.toMap());
    _accounts.add(account);
    notifyListeners();
    return account;
  }

  Future<void> updateAccount(Account account) async {
    final db = await _db.database;
    await db.update(
      'accounts',
      account.toMap(),
      where: 'id = ?',
      whereArgs: [account.id],
    );
    final index = _accounts.indexWhere((a) => a.id == account.id);
    if (index != -1) {
      _accounts[index] = account;
    }
    notifyListeners();
  }

  Future<void> updateBalance(String accountId, int deltaCents) async {
    final db = await _db.database;
    await db.rawUpdate(
      'UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?',
      [deltaCents, accountId],
    );
    final index = _accounts.indexWhere((a) => a.id == accountId);
    if (index != -1) {
      _accounts[index] = _accounts[index].copyWith(
        balanceCents: _accounts[index].balanceCents + deltaCents,
      );
    }
    notifyListeners();
  }

  Future<bool> closeAccount(String accountId) async {
    // Cannot close if it would leave zero active accounts
    if (activeAccounts.length <= 1) return false;

    final db = await _db.database;
    await db.update(
      'accounts',
      {'status': AccountStatus.closed.index},
      where: 'id = ?',
      whereArgs: [accountId],
    );
    final index = _accounts.indexWhere((a) => a.id == accountId);
    if (index != -1) {
      _accounts[index] = _accounts[index].copyWith(status: AccountStatus.closed);
    }
    notifyListeners();
    return true;
  }

  Future<void> setLastUsedAccount(String accountId) async {
    _lastUsedAccountId = accountId;
    await _db.setSetting('last_used_account_id', accountId);
  }

  Account? getAccountById(String id) {
    return _accounts.where((a) => a.id == id).firstOrNull;
  }
}
