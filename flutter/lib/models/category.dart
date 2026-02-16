import 'package:flutter/material.dart';

enum CategoryType { expense, income }

class Category {
  final String id;
  final String name;
  final CategoryType type;
  final int colorValue; // Color stored as int
  final IconData icon;
  final int sortOrder;

  Category({
    required this.id,
    required this.name,
    required this.type,
    required this.colorValue,
    this.icon = Icons.category,
    this.sortOrder = 0,
  });

  Color get color => Color(colorValue);

  Category copyWith({
    String? id,
    String? name,
    CategoryType? type,
    int? colorValue,
    IconData? icon,
    int? sortOrder,
  }) {
    return Category(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      colorValue: colorValue ?? this.colorValue,
      icon: icon ?? this.icon,
      sortOrder: sortOrder ?? this.sortOrder,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'type': type.index,
      'color_value': colorValue,
      'icon_code_point': icon.codePoint,
      'sort_order': sortOrder,
    };
  }

  factory Category.fromMap(Map<String, dynamic> map) {
    return Category(
      id: map['id'] as String,
      name: map['name'] as String,
      type: CategoryType.values[map['type'] as int],
      colorValue: map['color_value'] as int,
      icon: IconData(map['icon_code_point'] as int, fontFamily: 'MaterialIcons'),
      sortOrder: map['sort_order'] as int? ?? 0,
    );
  }
}
