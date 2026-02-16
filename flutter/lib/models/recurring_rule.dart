enum RecurringFrequency { weekly, biWeekly, monthly }

enum RecurringStatus { active, paused }

enum RecurringType { expense, income }

class RecurringRule {
  final String id;
  final int amountCents;
  final String accountId;
  final String categoryId;
  final String? merchant;
  final RecurringFrequency frequency;
  final int dayOfRecurrence; // 1-31 for monthly, 1-7 for weekly (1=Monday)
  final DateTime startDate;
  final DateTime? endDate;
  final RecurringStatus status;
  final DateTime? lastProcessedDate;
  final RecurringType type;

  RecurringRule({
    required this.id,
    required this.amountCents,
    required this.accountId,
    required this.categoryId,
    this.merchant,
    required this.frequency,
    required this.dayOfRecurrence,
    required this.startDate,
    this.endDate,
    this.status = RecurringStatus.active,
    this.lastProcessedDate,
    required this.type,
  });

  double get amount => amountCents / 100.0;

  RecurringRule copyWith({
    String? id,
    int? amountCents,
    String? accountId,
    String? categoryId,
    String? merchant,
    RecurringFrequency? frequency,
    int? dayOfRecurrence,
    DateTime? startDate,
    DateTime? endDate,
    RecurringStatus? status,
    DateTime? lastProcessedDate,
    RecurringType? type,
  }) {
    return RecurringRule(
      id: id ?? this.id,
      amountCents: amountCents ?? this.amountCents,
      accountId: accountId ?? this.accountId,
      categoryId: categoryId ?? this.categoryId,
      merchant: merchant ?? this.merchant,
      frequency: frequency ?? this.frequency,
      dayOfRecurrence: dayOfRecurrence ?? this.dayOfRecurrence,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      status: status ?? this.status,
      lastProcessedDate: lastProcessedDate ?? this.lastProcessedDate,
      type: type ?? this.type,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'amount_cents': amountCents,
      'account_id': accountId,
      'category_id': categoryId,
      'merchant': merchant,
      'frequency': frequency.index,
      'day_of_recurrence': dayOfRecurrence,
      'start_date': startDate.toIso8601String().substring(0, 10),
      'end_date': endDate?.toIso8601String().substring(0, 10),
      'status': status.index,
      'last_processed_date':
          lastProcessedDate?.toIso8601String().substring(0, 10),
      'type': type.index,
    };
  }

  factory RecurringRule.fromMap(Map<String, dynamic> map) {
    return RecurringRule(
      id: map['id'] as String,
      amountCents: map['amount_cents'] as int,
      accountId: map['account_id'] as String,
      categoryId: map['category_id'] as String,
      merchant: map['merchant'] as String?,
      frequency: RecurringFrequency.values[map['frequency'] as int],
      dayOfRecurrence: map['day_of_recurrence'] as int,
      startDate: DateTime.parse(map['start_date'] as String),
      endDate: map['end_date'] != null
          ? DateTime.parse(map['end_date'] as String)
          : null,
      status: RecurringStatus.values[map['status'] as int],
      lastProcessedDate: map['last_processed_date'] != null
          ? DateTime.parse(map['last_processed_date'] as String)
          : null,
      type: RecurringType.values[map['type'] as int],
    );
  }
}
