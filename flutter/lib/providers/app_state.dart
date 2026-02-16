import 'package:flutter/foundation.dart';
import 'package:money_app/database/database_helper.dart';
import 'package:money_app/utils/currency.dart';

class AppState extends ChangeNotifier {
  final DatabaseHelper _db = DatabaseHelper.instance;

  bool _isSetupComplete = false;
  String _currencyCode = 'USD';
  CurrencyFormatter? _formatter;

  bool get isSetupComplete => _isSetupComplete;
  String get currencyCode => _currencyCode;
  CurrencyConfig get currencyConfig => CurrencyConfig.getConfig(_currencyCode);
  CurrencyFormatter get formatter {
    _formatter ??= CurrencyFormatter(currencyConfig);
    return _formatter!;
  }

  Future<void> initialize() async {
    final setupDone = await _db.getSetting('setup_complete');
    _isSetupComplete = setupDone == 'true';

    final currency = await _db.getSetting('currency_code');
    if (currency != null) {
      _currencyCode = currency;
      _formatter = CurrencyFormatter(currencyConfig);
    }
    notifyListeners();
  }

  Future<void> setCurrency(String code) async {
    _currencyCode = code;
    _formatter = CurrencyFormatter(currencyConfig);
    await _db.setSetting('currency_code', code);
    notifyListeners();
  }

  Future<void> completeSetup() async {
    _isSetupComplete = true;
    await _db.setSetting('setup_complete', 'true');
    notifyListeners();
  }

  String formatCents(int cents) => formatter.format(cents);
  String formatAmount(double amount) => formatter.formatDouble(amount);
}
