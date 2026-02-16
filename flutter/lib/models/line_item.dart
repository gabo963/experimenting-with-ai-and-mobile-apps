class LineItem {
  final String id;
  final String transactionId;
  final int amountCents;
  final String categoryId;

  LineItem({
    required this.id,
    required this.transactionId,
    required this.amountCents,
    required this.categoryId,
  });

  double get amount => amountCents / 100.0;

  LineItem copyWith({
    String? id,
    String? transactionId,
    int? amountCents,
    String? categoryId,
  }) {
    return LineItem(
      id: id ?? this.id,
      transactionId: transactionId ?? this.transactionId,
      amountCents: amountCents ?? this.amountCents,
      categoryId: categoryId ?? this.categoryId,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'transaction_id': transactionId,
      'amount_cents': amountCents,
      'category_id': categoryId,
    };
  }

  factory LineItem.fromMap(Map<String, dynamic> map) {
    return LineItem(
      id: map['id'] as String,
      transactionId: map['transaction_id'] as String,
      amountCents: map['amount_cents'] as int,
      categoryId: map['category_id'] as String,
    );
  }
}
