import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('money_app.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);
    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future<void> _createDB(Database db, int version) async {
    await db.execute('''
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    ''');

    await db.execute('''
      CREATE TABLE accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type INTEGER NOT NULL,
        balance_cents INTEGER NOT NULL DEFAULT 0,
        credit_limit_cents INTEGER NOT NULL DEFAULT 0,
        status INTEGER NOT NULL DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type INTEGER NOT NULL,
        color_value INTEGER NOT NULL,
        icon_code_point INTEGER NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    ''');

    await db.execute('''
      CREATE TABLE transactions_ (
        id TEXT PRIMARY KEY,
        amount_cents INTEGER NOT NULL,
        date TEXT NOT NULL,
        type INTEGER NOT NULL,
        note TEXT,
        merchant TEXT,
        account_id TEXT,
        from_account_id TEXT,
        to_account_id TEXT,
        recurring_rule_id TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE line_items (
        id TEXT PRIMARY KEY,
        transaction_id TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        category_id TEXT NOT NULL,
        FOREIGN KEY (transaction_id) REFERENCES transactions_(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      )
    ''');

    await db.execute('''
      CREATE TABLE budget_rules (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL,
        limit_cents INTEGER NOT NULL,
        month TEXT NOT NULL,
        UNIQUE(category_id, month)
      )
    ''');

    await db.execute('''
      CREATE TABLE recurring_rules (
        id TEXT PRIMARY KEY,
        amount_cents INTEGER NOT NULL,
        account_id TEXT NOT NULL,
        category_id TEXT NOT NULL,
        merchant TEXT,
        frequency INTEGER NOT NULL,
        day_of_recurrence INTEGER NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT,
        status INTEGER NOT NULL DEFAULT 0,
        last_processed_date TEXT,
        type INTEGER NOT NULL
      )
    ''');

    // Indexes for performance
    await db.execute(
        'CREATE INDEX idx_transactions_date ON transactions_(date)');
    await db.execute(
        'CREATE INDEX idx_transactions_account ON transactions_(account_id)');
    await db.execute(
        'CREATE INDEX idx_transactions_type ON transactions_(type)');
    await db.execute(
        'CREATE INDEX idx_line_items_transaction ON line_items(transaction_id)');
    await db.execute(
        'CREATE INDEX idx_line_items_category ON line_items(category_id)');
    await db.execute(
        'CREATE INDEX idx_budget_rules_month ON budget_rules(month)');
  }

  // Settings helpers
  Future<void> setSetting(String key, String value) async {
    final db = await database;
    await db.insert(
      'settings',
      {'key': key, 'value': value},
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<String?> getSetting(String key) async {
    final db = await database;
    final result = await db.query(
      'settings',
      where: 'key = ?',
      whereArgs: [key],
    );
    if (result.isEmpty) return null;
    return result.first['value'] as String;
  }

  Future<void> close() async {
    final db = await database;
    db.close();
    _database = null;
  }
}
