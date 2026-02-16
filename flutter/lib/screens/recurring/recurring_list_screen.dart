import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:money_app/models/recurring_rule.dart';
import 'package:money_app/models/account.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/recurring_provider.dart';
import 'package:money_app/utils/currency.dart';

class RecurringListScreen extends StatefulWidget {
  const RecurringListScreen({super.key});

  @override
  State<RecurringListScreen> createState() => _RecurringListScreenState();
}

class _RecurringListScreenState extends State<RecurringListScreen> {
  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final recurringProvider = context.watch<RecurringProvider>();
    final accountProvider = context.watch<AccountProvider>();
    final categoryProvider = context.watch<CategoryProvider>();

    final activeRules = recurringProvider.rules
        .where((r) => r.status == RecurringStatus.active)
        .toList();
    final pausedRules = recurringProvider.rules
        .where((r) => r.status == RecurringStatus.paused)
        .toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Recurring Rules')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showCreateSheet(context),
        child: const Icon(Icons.add),
      ),
      body: recurringProvider.rules.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.repeat, size: 64, color: Colors.grey.shade400),
                    const SizedBox(height: 16),
                    const Text(
                      'No recurring rules yet.\nTap + to create one.',
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (activeRules.isNotEmpty) ...[
                  Text('Active', style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 8),
                  ...activeRules.map((rule) => _RuleCard(
                        rule: rule,
                        appState: appState,
                        accountProvider: accountProvider,
                        categoryProvider: categoryProvider,
                        onActions: () => _showActions(context, rule),
                      )),
                ],
                if (pausedRules.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  Text('Paused',
                      style: Theme.of(context)
                          .textTheme
                          .titleMedium
                          ?.copyWith(color: Colors.grey)),
                  const SizedBox(height: 8),
                  ...pausedRules.map((rule) => _RuleCard(
                        rule: rule,
                        appState: appState,
                        accountProvider: accountProvider,
                        categoryProvider: categoryProvider,
                        onActions: () => _showActions(context, rule),
                        dimmed: true,
                      )),
                ],
              ],
            ),
    );
  }

  Future<void> _showActions(BuildContext context, RecurringRule rule) async {
    final scaffoldMessenger = ScaffoldMessenger.of(context);
    final recurringProvider = context.read<RecurringProvider>();
    final isPaused = rule.status == RecurringStatus.paused;

    final action = await showModalBottomSheet<String>(
      context: context,
      builder: (sheetCtx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.edit),
              title: const Text('Edit'),
              onTap: () => Navigator.pop(sheetCtx, 'edit'),
            ),
            ListTile(
              leading: Icon(isPaused ? Icons.play_arrow : Icons.pause),
              title: Text(isPaused ? 'Resume' : 'Pause'),
              onTap: () => Navigator.pop(sheetCtx, 'toggle'),
            ),
            ListTile(
              leading: const Icon(Icons.delete_outline, color: Colors.red),
              title:
                  const Text('Delete', style: TextStyle(color: Colors.red)),
              onTap: () => Navigator.pop(sheetCtx, 'delete'),
            ),
          ],
        ),
      ),
    );

    if (!mounted || action == null) return;

    if (action == 'edit') {
      if (!context.mounted) return;
      _showEditSheet(context, rule);
      return;
    }

    if (action == 'toggle') {
      if (isPaused) {
        await recurringProvider.resumeRule(rule.id);
        scaffoldMessenger
            .showSnackBar(const SnackBar(content: Text('Rule resumed.')));
      } else {
        await recurringProvider.pauseRule(rule.id);
        scaffoldMessenger
            .showSnackBar(const SnackBar(content: Text('Rule paused.')));
      }
      return;
    }

    if (action == 'delete') {
      if (!context.mounted) return;
      final confirm = await showDialog<bool>(
            context: context,
            builder: (dlgCtx) => AlertDialog(
              title: const Text('Delete Rule?'),
              content: const Text(
                  'This will not remove previously created transactions.'),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(dlgCtx, false),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(dlgCtx, true),
                  style: FilledButton.styleFrom(backgroundColor: Colors.red),
                  child: const Text('Delete'),
                ),
              ],
            ),
          ) ??
          false;

      if (!confirm || !mounted) return;
      await recurringProvider.deleteRule(rule.id);
      scaffoldMessenger
          .showSnackBar(const SnackBar(content: Text('Rule deleted.')));
    }
  }

  void _showCreateSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _RecurringFormSheet(),
    );
  }

  void _showEditSheet(BuildContext context, RecurringRule rule) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (_) => _RecurringFormSheet(existingRule: rule),
    );
  }
}

// ---------------------------------------------------------------------------
// Rule Card
// ---------------------------------------------------------------------------

class _RuleCard extends StatelessWidget {
  final RecurringRule rule;
  final AppState appState;
  final AccountProvider accountProvider;
  final CategoryProvider categoryProvider;
  final VoidCallback onActions;
  final bool dimmed;

  const _RuleCard({
    required this.rule,
    required this.appState,
    required this.accountProvider,
    required this.categoryProvider,
    required this.onActions,
    this.dimmed = false,
  });

  @override
  Widget build(BuildContext context) {
    final account = accountProvider.getAccountById(rule.accountId);
    final isExpense = rule.type == RecurringType.expense;
    final categories =
        isExpense ? categoryProvider.expenseCategories : categoryProvider.incomeCategories;
    final category = categories.where((c) => c.id == rule.categoryId).firstOrNull;

    final color = isExpense ? Colors.red : Colors.green;
    final icon = isExpense ? Icons.arrow_downward : Icons.arrow_upward;

    return Card(
      color: dimmed ? Colors.grey.shade100 : null,
      margin: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onActions,
        onLongPress: onActions,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              CircleAvatar(
                backgroundColor: color.withValues(alpha: 0.15),
                child: Icon(icon, color: color),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      rule.merchant ??
                          (category?.name ?? (isExpense ? 'Expense' : 'Income')),
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${_frequencyLabel(rule.frequency)} · ${_dayLabel(rule)} · ${account?.name ?? 'Unknown'}',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                    if (category != null)
                      Text(
                        category.name,
                        style: Theme.of(context)
                            .textTheme
                            .bodySmall
                            ?.copyWith(color: category.color),
                      ),
                  ],
                ),
              ),
              Text(
                appState.formatCents(rule.amountCents),
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  static String _frequencyLabel(RecurringFrequency f) {
    switch (f) {
      case RecurringFrequency.weekly:
        return 'Weekly';
      case RecurringFrequency.biWeekly:
        return 'Bi-weekly';
      case RecurringFrequency.monthly:
        return 'Monthly';
    }
  }

  static String _dayLabel(RecurringRule rule) {
    if (rule.frequency == RecurringFrequency.monthly) {
      return 'Day ${rule.dayOfRecurrence}';
    }
    return _weekdayName(rule.dayOfRecurrence);
  }

  static String _weekdayName(int day) {
    const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (day >= 1 && day <= 7) return names[day - 1];
    return 'Day $day';
  }
}

// ---------------------------------------------------------------------------
// Create / Edit Form Sheet
// ---------------------------------------------------------------------------

class _RecurringFormSheet extends StatefulWidget {
  final RecurringRule? existingRule;

  const _RecurringFormSheet({this.existingRule});

  @override
  State<_RecurringFormSheet> createState() => _RecurringFormSheetState();
}

class _RecurringFormSheetState extends State<_RecurringFormSheet> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _amountController;
  late final TextEditingController _merchantController;

  late RecurringType _type;
  String? _accountId;
  String? _categoryId;
  late RecurringFrequency _frequency;
  late int _dayOfRecurrence;
  late DateTime _startDate;
  DateTime? _endDate;

  bool get _isEditing => widget.existingRule != null;

  @override
  void initState() {
    super.initState();
    final rule = widget.existingRule;
    _type = rule?.type ?? RecurringType.expense;
    _frequency = rule?.frequency ?? RecurringFrequency.monthly;
    _dayOfRecurrence = rule?.dayOfRecurrence ?? 1;
    _startDate = rule?.startDate ?? DateTime.now();
    _endDate = rule?.endDate;
    _accountId = rule?.accountId;
    _categoryId = rule?.categoryId;
    _amountController = TextEditingController(
      text: rule != null ? rule.amount.toStringAsFixed(2) : '',
    );
    _merchantController = TextEditingController(text: rule?.merchant ?? '');
  }

  @override
  void dispose() {
    _amountController.dispose();
    _merchantController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final accountProvider = context.watch<AccountProvider>();
    final categoryProvider = context.watch<CategoryProvider>();
    final activeAccounts = accountProvider.activeAccounts;
    final categories = _type == RecurringType.expense
        ? categoryProvider.expenseCategories
        : categoryProvider.incomeCategories;

    // Align defaults
    final accountIds = activeAccounts.map((a) => a.id).toSet();
    if (_accountId == null || !accountIds.contains(_accountId)) {
      _accountId = activeAccounts.firstOrNull?.id;
    }
    final catIds = categories.map((c) => c.id).toSet();
    if (_categoryId == null || !catIds.contains(_categoryId)) {
      _categoryId = categories.firstOrNull?.id;
    }

    final maxDay = _maxDayForFrequency(_frequency);
    if (_dayOfRecurrence > maxDay) _dayOfRecurrence = maxDay;

    return Padding(
      padding: EdgeInsets.only(
        left: 16,
        right: 16,
        top: 16,
        bottom: MediaQuery.of(context).viewInsets.bottom + 16,
      ),
      child: Form(
        key: _formKey,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                _isEditing ? 'Edit Recurring Rule' : 'New Recurring Rule',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 16),
              SegmentedButton<RecurringType>(
                segments: const [
                  ButtonSegment(value: RecurringType.expense, label: Text('Expense')),
                  ButtonSegment(value: RecurringType.income, label: Text('Income')),
                ],
                selected: {_type},
                onSelectionChanged: (sel) {
                  setState(() {
                    _type = sel.first;
                    _categoryId = null; // reset category for new type
                  });
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _amountController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(
                  labelText: 'Amount',
                  hintText: '0.00',
                  border: OutlineInputBorder(),
                ),
                validator: (v) {
                  final cents = CurrencyFormatter.parseToCents(v ?? '');
                  if (cents <= 0) return 'Enter an amount greater than 0';
                  return null;
                },
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                initialValue: _accountId,
                decoration: const InputDecoration(
                  labelText: 'Account',
                  border: OutlineInputBorder(),
                ),
                items: activeAccounts
                    .map((a) => DropdownMenuItem(
                          value: a.id,
                          child: Text('${a.name} (${Account.typeLabel(a.type)})'),
                        ))
                    .toList(),
                onChanged: (v) => setState(() => _accountId = v),
                validator: (v) => v == null ? 'Select an account' : null,
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                initialValue: _categoryId,
                decoration: const InputDecoration(
                  labelText: 'Category',
                  border: OutlineInputBorder(),
                ),
                items: categories
                    .map((c) => DropdownMenuItem(
                          value: c.id,
                          child: Row(
                            children: [
                              Icon(c.icon, color: c.color, size: 20),
                              const SizedBox(width: 8),
                              Text(c.name),
                            ],
                          ),
                        ))
                    .toList(),
                onChanged: (v) => setState(() => _categoryId = v),
                validator: (v) => v == null ? 'Select a category' : null,
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<RecurringFrequency>(
                initialValue: _frequency,
                decoration: const InputDecoration(
                  labelText: 'Frequency',
                  border: OutlineInputBorder(),
                ),
                items: RecurringFrequency.values
                    .map((f) => DropdownMenuItem(
                          value: f,
                          child: Text(_frequencyLabel(f)),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v == null) return;
                  setState(() {
                    _frequency = v;
                    final max = _maxDayForFrequency(v);
                    if (_dayOfRecurrence > max) _dayOfRecurrence = max;
                  });
                },
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<int>(
                initialValue: _dayOfRecurrence,
                decoration: InputDecoration(
                  labelText: _frequency == RecurringFrequency.monthly
                      ? 'Day of month'
                      : 'Day of week',
                  border: const OutlineInputBorder(),
                ),
                items: List.generate(maxDay, (i) => i + 1)
                    .map((d) => DropdownMenuItem(
                          value: d,
                          child: Text(
                            _frequency == RecurringFrequency.monthly
                                ? d.toString()
                                : _weekdayName(d),
                          ),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setState(() => _dayOfRecurrence = v);
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _merchantController,
                decoration: InputDecoration(
                  labelText:
                      _type == RecurringType.expense ? 'Merchant (optional)' : 'Source (optional)',
                  border: const OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 16),
              _DateField(
                label: 'Start date',
                value: _startDate,
                onTap: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _startDate,
                    firstDate: DateTime(2000),
                    lastDate: DateTime(2100),
                  );
                  if (picked != null) setState(() => _startDate = picked);
                },
              ),
              const SizedBox(height: 16),
              _DateField(
                label: 'End date (optional)',
                value: _endDate,
                placeholder: 'No end date',
                onTap: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _endDate ?? DateTime.now(),
                    firstDate: DateTime(2000),
                    lastDate: DateTime(2100),
                  );
                  if (picked != null) setState(() => _endDate = picked);
                },
              ),
              if (_endDate != null)
                Align(
                  alignment: Alignment.centerRight,
                  child: TextButton(
                    onPressed: () => setState(() => _endDate = null),
                    child: const Text('Clear end date'),
                  ),
                ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _save,
                child: Text(_isEditing ? 'Save Changes' : 'Create Rule'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    final amountCents = CurrencyFormatter.parseToCents(_amountController.text);
    if (_accountId == null || _categoryId == null) return;

    final scaffoldMessenger = ScaffoldMessenger.of(context);
    final navigator = Navigator.of(context);
    final recurringProvider = context.read<RecurringProvider>();

    final merchant =
        _merchantController.text.trim().isEmpty ? null : _merchantController.text.trim();

    if (_isEditing) {
      final updated = widget.existingRule!.copyWith(
        amountCents: amountCents,
        accountId: _accountId,
        categoryId: _categoryId,
        merchant: merchant,
        frequency: _frequency,
        dayOfRecurrence: _dayOfRecurrence,
        startDate: _startDate,
        endDate: _endDate,
        type: _type,
      );
      await recurringProvider.updateRule(updated);
      scaffoldMessenger.showSnackBar(const SnackBar(content: Text('Rule updated.')));
    } else {
      await recurringProvider.createRule(
        amountCents: amountCents,
        accountId: _accountId!,
        categoryId: _categoryId!,
        merchant: merchant,
        frequency: _frequency,
        dayOfRecurrence: _dayOfRecurrence,
        startDate: _startDate,
        endDate: _endDate,
        type: _type,
      );
      scaffoldMessenger.showSnackBar(const SnackBar(content: Text('Rule created.')));
    }

    navigator.pop();
  }

  String _frequencyLabel(RecurringFrequency f) {
    switch (f) {
      case RecurringFrequency.weekly:
        return 'Weekly';
      case RecurringFrequency.biWeekly:
        return 'Bi-weekly';
      case RecurringFrequency.monthly:
        return 'Monthly';
    }
  }

  String _weekdayName(int day) {
    const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (day >= 1 && day <= 7) return names[day - 1];
    return 'Day $day';
  }

  int _maxDayForFrequency(RecurringFrequency f) {
    switch (f) {
      case RecurringFrequency.weekly:
      case RecurringFrequency.biWeekly:
        return 7;
      case RecurringFrequency.monthly:
        return 31;
    }
  }
}

// ---------------------------------------------------------------------------
// Shared date field widget
// ---------------------------------------------------------------------------

class _DateField extends StatelessWidget {
  final String label;
  final DateTime? value;
  final String? placeholder;
  final VoidCallback onTap;

  const _DateField({
    required this.label,
    required this.value,
    this.placeholder,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
          suffixIcon: const Icon(Icons.calendar_today),
        ),
        child: Text(
          value != null ? DateFormat.yMMMd().format(value!) : (placeholder ?? ''),
        ),
      ),
    );
  }
}
