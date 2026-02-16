enum AccountType { cash, debitChecking, savings, creditCard }

enum AccountStatus { active, closed }

class Account {
  final String id;
  final String name;
  final AccountType type;
  final int balanceCents; // stored as cents to avoid floating point
  final int creditLimitCents; // only for credit cards
  final AccountStatus status;

  Account({
    required this.id,
    required this.name,
    required this.type,
    this.balanceCents = 0,
    this.creditLimitCents = 0,
    this.status = AccountStatus.active,
  });

  double get balance => balanceCents / 100.0;
  double get creditLimit => creditLimitCents / 100.0;
  double get availableCredit => (creditLimitCents - balanceCents) / 100.0;

  bool get isCreditCard => type == AccountType.creditCard;
  bool get isActive => status == AccountStatus.active;

  Account copyWith({
    String? id,
    String? name,
    AccountType? type,
    int? balanceCents,
    int? creditLimitCents,
    AccountStatus? status,
  }) {
    return Account(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      balanceCents: balanceCents ?? this.balanceCents,
      creditLimitCents: creditLimitCents ?? this.creditLimitCents,
      status: status ?? this.status,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'type': type.index,
      'balance_cents': balanceCents,
      'credit_limit_cents': creditLimitCents,
      'status': status.index,
    };
  }

  factory Account.fromMap(Map<String, dynamic> map) {
    return Account(
      id: map['id'] as String,
      name: map['name'] as String,
      type: AccountType.values[map['type'] as int],
      balanceCents: map['balance_cents'] as int,
      creditLimitCents: map['credit_limit_cents'] as int? ?? 0,
      status: AccountStatus.values[map['status'] as int],
    );
  }

  static String typeLabel(AccountType type) {
    switch (type) {
      case AccountType.cash:
        return 'Cash';
      case AccountType.debitChecking:
        return 'Debit/Checking';
      case AccountType.savings:
        return 'Savings';
      case AccountType.creditCard:
        return 'Credit Card';
    }
  }
}
