enum TransactionType { expense, income, transfer }

class Transaction {
  final String id;
  final int amountCents;
  final DateTime date;
  final TransactionType type;
  final String? note;
  final String? merchant;
  final String? accountId; // source for expense, destination for income
  final String? fromAccountId; // for transfers
  final String? toAccountId; // for transfers
  final String? recurringRuleId; // if created from recurring rule

  Transaction({
    required this.id,
    required this.amountCents,
    required this.date,
    required this.type,
    this.note,
    this.merchant,
    this.accountId,
    this.fromAccountId,
    this.toAccountId,
    this.recurringRuleId,
  });

  double get amount => amountCents / 100.0;

  Transaction copyWith({
    String? id,
    int? amountCents,
    DateTime? date,
    TransactionType? type,
    String? note,
    String? merchant,
    String? accountId,
    String? fromAccountId,
    String? toAccountId,
    String? recurringRuleId,
  }) {
    return Transaction(
      id: id ?? this.id,
      amountCents: amountCents ?? this.amountCents,
      date: date ?? this.date,
      type: type ?? this.type,
      note: note ?? this.note,
      merchant: merchant ?? this.merchant,
      accountId: accountId ?? this.accountId,
      fromAccountId: fromAccountId ?? this.fromAccountId,
      toAccountId: toAccountId ?? this.toAccountId,
      recurringRuleId: recurringRuleId ?? this.recurringRuleId,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'amount_cents': amountCents,
      'date': date.toIso8601String().substring(0, 10),
      'type': type.index,
      'note': note,
      'merchant': merchant,
      'account_id': accountId,
      'from_account_id': fromAccountId,
      'to_account_id': toAccountId,
      'recurring_rule_id': recurringRuleId,
    };
  }

  factory Transaction.fromMap(Map<String, dynamic> map) {
    return Transaction(
      id: map['id'] as String,
      amountCents: map['amount_cents'] as int,
      date: DateTime.parse(map['date'] as String),
      type: TransactionType.values[map['type'] as int],
      note: map['note'] as String?,
      merchant: map['merchant'] as String?,
      accountId: map['account_id'] as String?,
      fromAccountId: map['from_account_id'] as String?,
      toAccountId: map['to_account_id'] as String?,
      recurringRuleId: map['recurring_rule_id'] as String?,
    );
  }
}
