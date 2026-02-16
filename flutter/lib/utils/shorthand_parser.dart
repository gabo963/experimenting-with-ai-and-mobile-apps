import 'package:money_app/models/category.dart';
import 'package:money_app/models/account.dart';

class ParsedExpense {
  double? amount;
  String? categoryId;
  String? categoryName;
  String? merchant;
  String? accountId;
  String? note;
  bool needsCategoryConfirmation;

  ParsedExpense({
    this.amount,
    this.categoryId,
    this.categoryName,
    this.merchant,
    this.accountId,
    this.note,
    this.needsCategoryConfirmation = false,
  });
}

class ShorthandParser {
  final List<Category> categories;
  final List<Account> accounts;
  final Map<String, String> merchantCategoryHistory; // merchant -> categoryId
  final Map<String, int> categoryUsageCount; // categoryId -> usage count

  ShorthandParser({
    required this.categories,
    required this.accounts,
    required this.merchantCategoryHistory,
    required this.categoryUsageCount,
  });

  // Default keyword mappings
  static const Map<String, String> defaultKeywords = {
    'groceries': 'Groceries',
    'grocery': 'Groceries',
    'groc': 'Groceries',
    'food': 'Groceries',
    'transport': 'Transport',
    'uber': 'Transport',
    'lyft': 'Transport',
    'gas': 'Transport',
    'transit': 'Transport',
    'dining': 'Dining Out',
    'restaurant': 'Dining Out',
    'coffee': 'Dining Out',
    'cafe': 'Dining Out',
    'rent': 'Housing',
    'mortgage': 'Housing',
    'housing': 'Housing',
    'utilities': 'Utilities',
    'electric': 'Utilities',
    'water': 'Utilities',
    'internet': 'Utilities',
    'phone': 'Utilities',
    'entertainment': 'Entertainment',
    'movies': 'Entertainment',
    'health': 'Health',
    'medical': 'Health',
    'pharmacy': 'Health',
    'fitness': 'Health',
    'gym': 'Health',
    'shopping': 'Shopping',
    'clothes': 'Shopping',
    'clothing': 'Shopping',
    'electronics': 'Shopping',
    'education': 'Education',
    'tuition': 'Education',
    'books': 'Education',
    'subscription': 'Subscriptions',
    'subscriptions': 'Subscriptions',
    'netflix': 'Subscriptions',
    'spotify': 'Subscriptions',
    'streaming': 'Subscriptions',
  };

  ParsedExpense parse(String input) {
    final result = ParsedExpense();
    var text = input.trim();

    if (text.isEmpty) return result;

    // Extract amount (with or without currency symbol)
    final amountRegex = RegExp(r'[\$\u20AC\u00A3]?\s*(\d+(?:[.,]\d{1,2})?)');
    final amountMatch = amountRegex.firstMatch(text);

    if (amountMatch != null) {
      final amountStr = amountMatch.group(1)!.replaceAll(',', '.');
      result.amount = double.tryParse(amountStr);
    }

    // Remove amount from text for further parsing
    var remaining = text.replaceAll(amountRegex, '').trim();

    // Check for "from [account]" pattern
    final fromRegex = RegExp(r'\bfrom\s+(.+)$', caseSensitive: false);
    final fromMatch = fromRegex.firstMatch(remaining);
    if (fromMatch != null) {
      final accountName = fromMatch.group(1)!.trim();
      final matchedAccount = _matchAccount(accountName);
      if (matchedAccount != null) {
        result.accountId = matchedAccount.id;
      }
      remaining = remaining.replaceAll(fromRegex, '').trim();
    }

    // Check for "at [merchant]" pattern
    final atRegex = RegExp(r'\bat\s+(.+?)(?:\s+from\b|$)', caseSensitive: false);
    final atMatch = atRegex.firstMatch(remaining);
    if (atMatch != null) {
      result.merchant = atMatch.group(1)!.trim();
      remaining = remaining.replaceAll(RegExp(r'\bat\s+.+?(?:\s+from\b|$)', caseSensitive: false), '').trim();
    }

    // Try to match remaining text as category keyword
    if (remaining.isNotEmpty) {
      final matchedCategory = _matchCategory(remaining);
      if (matchedCategory != null) {
        result.categoryId = matchedCategory.id;
        result.categoryName = matchedCategory.name;
      } else {
        // Check if it's a known merchant
        final merchantKey = remaining.toLowerCase();
        if (merchantCategoryHistory.containsKey(merchantKey)) {
          result.merchant = remaining;
          result.categoryId = merchantCategoryHistory[merchantKey];
        } else if (result.merchant == null) {
          // If we haven't found a merchant from "at" pattern, treat as merchant
          result.merchant = remaining;
          result.needsCategoryConfirmation = true;
        } else {
          // Unrecognized text goes to note
          result.note = remaining;
        }
      }
    }

    // If we found a merchant but no category, try merchant history
    if (result.merchant != null && result.categoryId == null) {
      final merchantKey = result.merchant!.toLowerCase();
      if (merchantCategoryHistory.containsKey(merchantKey)) {
        result.categoryId = merchantCategoryHistory[merchantKey];
      } else {
        result.needsCategoryConfirmation = true;
      }
    }

    return result;
  }

  Category? _matchCategory(String keyword) {
    final lower = keyword.toLowerCase().trim();

    // First check default keywords
    final defaultMatch = defaultKeywords[lower];
    if (defaultMatch != null) {
      final cat = categories.where(
        (c) => c.type == CategoryType.expense && c.name.toLowerCase() == defaultMatch.toLowerCase(),
      ).firstOrNull;
      if (cat != null) return cat;
    }

    // Check user categories (exact match)
    final exactMatch = categories.where(
      (c) => c.type == CategoryType.expense && c.name.toLowerCase() == lower,
    ).firstOrNull;
    if (exactMatch != null) return exactMatch;

    // Partial match
    final partialMatches = categories.where(
      (c) => c.type == CategoryType.expense && c.name.toLowerCase().startsWith(lower),
    ).toList();

    if (partialMatches.isEmpty) return null;
    if (partialMatches.length == 1) return partialMatches.first;

    // Multiple matches: pick most frequently used
    partialMatches.sort((a, b) {
      final countA = categoryUsageCount[a.id] ?? 0;
      final countB = categoryUsageCount[b.id] ?? 0;
      if (countA != countB) return countB.compareTo(countA);
      return a.name.compareTo(b.name); // alphabetical tiebreaker
    });

    return partialMatches.first;
  }

  Account? _matchAccount(String name) {
    final lower = name.toLowerCase().trim();
    return accounts.where(
      (a) => a.isActive && a.name.toLowerCase() == lower,
    ).firstOrNull;
  }
}
