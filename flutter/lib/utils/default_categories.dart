import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import 'package:money_app/models/category.dart';

const _uuid = Uuid();

List<Category> getDefaultCategories() {
  return [
    // Expense categories
    Category(
      id: _uuid.v4(), name: 'Housing', type: CategoryType.expense,
      colorValue: Colors.indigo.toARGB32(), icon: Icons.home, sortOrder: 0,
    ),
    Category(
      id: _uuid.v4(), name: 'Groceries', type: CategoryType.expense,
      colorValue: Colors.green.toARGB32(), icon: Icons.shopping_cart, sortOrder: 1,
    ),
    Category(
      id: _uuid.v4(), name: 'Transport', type: CategoryType.expense,
      colorValue: Colors.blue.toARGB32(), icon: Icons.directions_car, sortOrder: 2,
    ),
    Category(
      id: _uuid.v4(), name: 'Dining Out', type: CategoryType.expense,
      colorValue: Colors.orange.toARGB32(), icon: Icons.restaurant, sortOrder: 3,
    ),
    Category(
      id: _uuid.v4(), name: 'Entertainment', type: CategoryType.expense,
      colorValue: Colors.purple.toARGB32(), icon: Icons.movie, sortOrder: 4,
    ),
    Category(
      id: _uuid.v4(), name: 'Health', type: CategoryType.expense,
      colorValue: Colors.red.toARGB32(), icon: Icons.local_hospital, sortOrder: 5,
    ),
    Category(
      id: _uuid.v4(), name: 'Utilities', type: CategoryType.expense,
      colorValue: Colors.teal.toARGB32(), icon: Icons.bolt, sortOrder: 6,
    ),
    Category(
      id: _uuid.v4(), name: 'Shopping', type: CategoryType.expense,
      colorValue: Colors.pink.toARGB32(), icon: Icons.shopping_bag, sortOrder: 7,
    ),
    Category(
      id: _uuid.v4(), name: 'Education', type: CategoryType.expense,
      colorValue: Colors.amber.toARGB32(), icon: Icons.school, sortOrder: 8,
    ),
    Category(
      id: _uuid.v4(), name: 'Subscriptions', type: CategoryType.expense,
      colorValue: Colors.deepPurple.toARGB32(), icon: Icons.subscriptions, sortOrder: 9,
    ),
    Category(
      id: _uuid.v4(), name: 'Other', type: CategoryType.expense,
      colorValue: Colors.grey.toARGB32(), icon: Icons.more_horiz, sortOrder: 10,
    ),
    // Income categories
    Category(
      id: _uuid.v4(), name: 'Salary', type: CategoryType.income,
      colorValue: Colors.green.shade700.toARGB32(), icon: Icons.work, sortOrder: 0,
    ),
    Category(
      id: _uuid.v4(), name: 'Freelance', type: CategoryType.income,
      colorValue: Colors.lightGreen.toARGB32(), icon: Icons.laptop, sortOrder: 1,
    ),
    Category(
      id: _uuid.v4(), name: 'Gift', type: CategoryType.income,
      colorValue: Colors.pinkAccent.toARGB32(), icon: Icons.card_giftcard, sortOrder: 2,
    ),
    Category(
      id: _uuid.v4(), name: 'Refund', type: CategoryType.income,
      colorValue: Colors.cyan.toARGB32(), icon: Icons.replay, sortOrder: 3,
    ),
    Category(
      id: _uuid.v4(), name: 'Investment', type: CategoryType.income,
      colorValue: Colors.blueGrey.toARGB32(), icon: Icons.trending_up, sortOrder: 4,
    ),
    Category(
      id: _uuid.v4(), name: 'Other', type: CategoryType.income,
      colorValue: Colors.grey.toARGB32(), icon: Icons.more_horiz, sortOrder: 5,
    ),
  ];
}
