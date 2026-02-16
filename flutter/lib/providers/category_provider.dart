import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/models/category.dart';
import 'package:money_app/utils/default_categories.dart';

const _uuid = Uuid();

class CategoryProvider extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;
  List<Category> _categories = [];

  List<Category> get categories => _categories;
  List<Category> get expenseCategories =>
      _categories.where((c) => c.type == CategoryType.expense).toList()
        ..sort((a, b) => a.sortOrder.compareTo(b.sortOrder));
  List<Category> get incomeCategories =>
      _categories.where((c) => c.type == CategoryType.income).toList()
        ..sort((a, b) => a.sortOrder.compareTo(b.sortOrder));

  Future<void> loadCategories() async {
    final db = await _db.database;
    final maps = await db.query('categories');
    _categories = maps.map((m) => Category.fromMap(m)).toList();
    notifyListeners();
  }

  Future<void> seedDefaults() async {
    final db = await _db.database;
    final existing = await db.query('categories');
    if (existing.isNotEmpty) return;

    final defaults = getDefaultCategories();
    final batch = db.batch();
    for (final cat in defaults) {
      batch.insert('categories', cat.toMap());
    }
    await batch.commit(noResult: true);
    _categories = defaults;
    notifyListeners();
  }

  Future<Category> createCategory({
    required String name,
    required CategoryType type,
    required int colorValue,
    IconData icon = Icons.category,
  }) async {
    final maxOrder = _categories
        .where((c) => c.type == type)
        .fold<int>(0, (max, c) => c.sortOrder > max ? c.sortOrder : max);

    final category = Category(
      id: _uuid.v4(),
      name: name,
      type: type,
      colorValue: colorValue,
      icon: icon,
      sortOrder: maxOrder + 1,
    );

    final db = await _db.database;
    await db.insert('categories', category.toMap());
    _categories.add(category);
    notifyListeners();
    return category;
  }

  Future<void> updateCategory(Category category) async {
    final db = await _db.database;
    await db.update(
      'categories',
      category.toMap(),
      where: 'id = ?',
      whereArgs: [category.id],
    );
    final index = _categories.indexWhere((c) => c.id == category.id);
    if (index != -1) {
      _categories[index] = category;
    }
    notifyListeners();
  }

  Future<int> getTransactionCount(String categoryId) async {
    final db = await _db.database;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM line_items WHERE category_id = ?',
      [categoryId],
    );
    return result.first['count'] as int;
  }

  Future<void> reassignAndDelete({
    required String oldCategoryId,
    required String newCategoryId,
  }) async {
    final db = await _db.database;
    await db.transaction((txn) async {
      // Reassign all line items
      await txn.update(
        'line_items',
        {'category_id': newCategoryId},
        where: 'category_id = ?',
        whereArgs: [oldCategoryId],
      );
      // Delete budget rules for old category
      await txn.delete(
        'budget_rules',
        where: 'category_id = ?',
        whereArgs: [oldCategoryId],
      );
      // Delete category
      await txn.delete(
        'categories',
        where: 'id = ?',
        whereArgs: [oldCategoryId],
      );
    });
    _categories.removeWhere((c) => c.id == oldCategoryId);
    notifyListeners();
  }

  Future<void> deleteCategory(String categoryId) async {
    final db = await _db.database;
    await db.transaction((txn) async {
      await txn.delete(
        'budget_rules',
        where: 'category_id = ?',
        whereArgs: [categoryId],
      );
      await txn.delete(
        'categories',
        where: 'id = ?',
        whereArgs: [categoryId],
      );
    });
    _categories.removeWhere((c) => c.id == categoryId);
    notifyListeners();
  }

  Future<void> reorderCategories(List<Category> reordered) async {
    final db = await _db.database;
    final batch = db.batch();
    for (var i = 0; i < reordered.length; i++) {
      final updated = reordered[i].copyWith(sortOrder: i);
      batch.update(
        'categories',
        {'sort_order': i},
        where: 'id = ?',
        whereArgs: [updated.id],
      );
      final index = _categories.indexWhere((c) => c.id == updated.id);
      if (index != -1) {
        _categories[index] = updated;
      }
    }
    await batch.commit(noResult: true);
    notifyListeners();
  }

  Category? getCategoryById(String id) {
    return _categories.where((c) => c.id == id).firstOrNull;
  }
}
