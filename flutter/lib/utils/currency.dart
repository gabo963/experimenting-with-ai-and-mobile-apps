import 'package:intl/intl.dart';

class CurrencyConfig {
  final String code;
  final String symbol;
  final bool symbolBefore;
  final int decimalDigits;
  final String decimalSeparator;
  final String thousandsSeparator;

  const CurrencyConfig({
    required this.code,
    required this.symbol,
    required this.symbolBefore,
    required this.decimalDigits,
    required this.decimalSeparator,
    required this.thousandsSeparator,
  });

  static const Map<String, CurrencyConfig> currencies = {
    'USD': CurrencyConfig(
      code: 'USD', symbol: '\$', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'EUR': CurrencyConfig(
      code: 'EUR', symbol: '\u20AC', symbolBefore: false,
      decimalDigits: 2, decimalSeparator: ',', thousandsSeparator: '.',
    ),
    'GBP': CurrencyConfig(
      code: 'GBP', symbol: '\u00A3', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'CAD': CurrencyConfig(
      code: 'CAD', symbol: 'CA\$', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'AUD': CurrencyConfig(
      code: 'AUD', symbol: 'A\$', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'JPY': CurrencyConfig(
      code: 'JPY', symbol: '\u00A5', symbolBefore: true,
      decimalDigits: 0, decimalSeparator: '', thousandsSeparator: ',',
    ),
    'CHF': CurrencyConfig(
      code: 'CHF', symbol: 'CHF', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: "'",
    ),
    'CNY': CurrencyConfig(
      code: 'CNY', symbol: '\u00A5', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'INR': CurrencyConfig(
      code: 'INR', symbol: '\u20B9', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'MXN': CurrencyConfig(
      code: 'MXN', symbol: 'MX\$', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: '.', thousandsSeparator: ',',
    ),
    'BRL': CurrencyConfig(
      code: 'BRL', symbol: 'R\$', symbolBefore: true,
      decimalDigits: 2, decimalSeparator: ',', thousandsSeparator: '.',
    ),
    'KRW': CurrencyConfig(
      code: 'KRW', symbol: '\u20A9', symbolBefore: true,
      decimalDigits: 0, decimalSeparator: '', thousandsSeparator: ',',
    ),
    'SEK': CurrencyConfig(
      code: 'SEK', symbol: 'kr', symbolBefore: false,
      decimalDigits: 2, decimalSeparator: ',', thousandsSeparator: ' ',
    ),
    'NOK': CurrencyConfig(
      code: 'NOK', symbol: 'kr', symbolBefore: false,
      decimalDigits: 2, decimalSeparator: ',', thousandsSeparator: ' ',
    ),
    'COP': CurrencyConfig(
      code: 'COP', symbol: 'COL\$', symbolBefore: true,
      decimalDigits: 0, decimalSeparator: '', thousandsSeparator: '.',
    ),
  };

  static List<String> get availableCodes => currencies.keys.toList();

  static CurrencyConfig getConfig(String code) {
    return currencies[code] ?? currencies['USD']!;
  }
}

class CurrencyFormatter {
  final CurrencyConfig config;
  late final NumberFormat _formatter;

  CurrencyFormatter(this.config) {
    _formatter = NumberFormat.currency(
      symbol: '',
      decimalDigits: config.decimalDigits,
      locale: _localeForConfig(config),
    );
  }

  String _localeForConfig(CurrencyConfig c) {
    // Map config to a locale that produces the right separators
    if (c.decimalSeparator == ',' && c.thousandsSeparator == '.') return 'de';
    if (c.decimalSeparator == ',' && c.thousandsSeparator == ' ') return 'sv';
    return 'en_US';
  }

  /// Format cents value to display string
  String format(int cents) {
    final value = cents / (config.decimalDigits == 0 ? 1.0 : 100.0);
    final formatted = _formatter.format(value).trim();
    if (config.symbolBefore) {
      return '${config.symbol}$formatted';
    } else {
      return '$formatted ${config.symbol}';
    }
  }

  /// Format double value
  String formatDouble(double value) {
    final formatted = _formatter.format(value).trim();
    if (config.symbolBefore) {
      return '${config.symbol}$formatted';
    } else {
      return '$formatted ${config.symbol}';
    }
  }

  /// Parse user input string to cents
  static int parseToCents(String input) {
    // Strip currency symbols and whitespace
    final cleaned = input.replaceAll(RegExp(r'[^\d.,\-]'), '');
    if (cleaned.isEmpty) return 0;

    // Determine decimal separator: last occurrence of . or ,
    final lastDot = cleaned.lastIndexOf('.');
    final lastComma = cleaned.lastIndexOf(',');

    String normalized;
    if (lastDot > lastComma) {
      // Period is decimal separator
      normalized = cleaned.replaceAll(',', '');
    } else if (lastComma > lastDot) {
      // Comma is decimal separator
      normalized = cleaned.replaceAll('.', '').replaceAll(',', '.');
    } else {
      normalized = cleaned;
    }

    final value = double.tryParse(normalized) ?? 0.0;
    return (value * 100).round();
  }
}
