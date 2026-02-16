class BudgetRule {
  final String id;
  final String categoryId;
  final int limitCents;
  final String month; // format: "2026-01"

  BudgetRule({
    required this.id,
    required this.categoryId,
    required this.limitCents,
    required this.month,
  });

  double get limit => limitCents / 100.0;

  BudgetRule copyWith({
    String? id,
    String? categoryId,
    int? limitCents,
    String? month,
  }) {
    return BudgetRule(
      id: id ?? this.id,
      categoryId: categoryId ?? this.categoryId,
      limitCents: limitCents ?? this.limitCents,
      month: month ?? this.month,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'category_id': categoryId,
      'limit_cents': limitCents,
      'month': month,
    };
  }

  factory BudgetRule.fromMap(Map<String, dynamic> map) {
    return BudgetRule(
      id: map['id'] as String,
      categoryId: map['category_id'] as String,
      limitCents: map['limit_cents'] as int,
      month: map['month'] as String,
    );
  }
}
