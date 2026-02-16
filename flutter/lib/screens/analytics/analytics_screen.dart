import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:money_app/providers/app_state.dart';
import 'package:money_app/providers/account_provider.dart';
import 'package:money_app/providers/category_provider.dart';
import 'package:money_app/providers/transaction_provider.dart';
import 'package:money_app/models/transaction.dart';

class AnalyticsScreen extends StatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  State<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends State<AnalyticsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: const [
            Tab(text: 'By Category'),
            Tab(text: 'Inc vs Exp'),
            Tab(text: 'Trends'),
            Tab(text: 'Accounts'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: const [
          _SpendingByCategoryTab(),
          _IncomeVsExpensesTab(),
          _SpendingTrendsTab(),
          _AccountBreakdownTab(),
        ],
      ),
    );
  }
}

// ──────────────────────────────────────────
// TAB 1: Spending by Category
// ──────────────────────────────────────────
enum _TimePeriod {
  thisMonth,
  lastMonth,
  last3Months,
  last6Months,
  last12Months,
}

class _SpendingByCategoryTab extends StatefulWidget {
  const _SpendingByCategoryTab();

  @override
  State<_SpendingByCategoryTab> createState() => _SpendingByCategoryTabState();
}

class _SpendingByCategoryTabState extends State<_SpendingByCategoryTab> {
  _TimePeriod _period = _TimePeriod.thisMonth;

  DateTimeRange _getRange() {
    final now = DateTime.now();
    switch (_period) {
      case _TimePeriod.thisMonth:
        return DateTimeRange(
          start: DateTime(now.year, now.month, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
      case _TimePeriod.lastMonth:
        return DateTimeRange(
          start: DateTime(now.year, now.month - 1, 1),
          end: DateTime(now.year, now.month, 0),
        );
      case _TimePeriod.last3Months:
        return DateTimeRange(
          start: DateTime(now.year, now.month - 2, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
      case _TimePeriod.last6Months:
        return DateTimeRange(
          start: DateTime(now.year, now.month - 5, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
      case _TimePeriod.last12Months:
        return DateTimeRange(
          start: DateTime(now.year - 1, now.month + 1, 1),
          end: DateTime(now.year, now.month + 1, 0),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final txProvider = context.watch<TransactionProvider>();
    final categoryProvider = context.watch<CategoryProvider>();

    final range = _getRange();
    final spending = txProvider.getSpendingByCategory(range.start, range.end);
    final totalCents =
        spending.values.fold<int>(0, (sum, v) => sum + v);

    // Build sorted entries
    final entries = spending.entries.toList()
      ..sort((a, b) => b.value.compareTo(a.value));

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Period selector
        DropdownButton<_TimePeriod>(
          value: _period,
          isExpanded: true,
          items: _TimePeriod.values.map((p) {
            final label = switch (p) {
              _TimePeriod.thisMonth => 'This Month',
              _TimePeriod.lastMonth => 'Last Month',
              _TimePeriod.last3Months => 'Last 3 Months',
              _TimePeriod.last6Months => 'Last 6 Months',
              _TimePeriod.last12Months => 'Last 12 Months',
            };
            return DropdownMenuItem(value: p, child: Text(label));
          }).toList(),
          onChanged: (v) => setState(() => _period = v!),
        ),
        const SizedBox(height: 16),

        // Pie chart
        if (entries.isNotEmpty)
          SizedBox(
            height: 250,
            child: PieChart(
              PieChartData(
                sections: entries.map((e) {
                  final cat = categoryProvider.getCategoryById(e.key);
                  final pct = totalCents > 0 ? (e.value / totalCents * 100) : 0.0;
                  return PieChartSectionData(
                    value: e.value.toDouble(),
                    color: cat?.color ?? Colors.grey,
                    title: '${pct.toInt()}%',
                    titleStyle: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                    radius: 80,
                  );
                }).toList(),
                sectionsSpace: 2,
                centerSpaceRadius: 40,
              ),
            ),
          )
        else
          const SizedBox(
            height: 200,
            child: Center(child: Text('No spending data for this period')),
          ),

        const SizedBox(height: 16),
        Text(
          'Total: ${appState.formatCents(totalCents)}',
          style: Theme.of(context)
              .textTheme
              .titleMedium
              ?.copyWith(fontWeight: FontWeight.bold),
        ),
        const Divider(),

        // Category list
        ...entries.map((e) {
          final cat = categoryProvider.getCategoryById(e.key);
          final pct = totalCents > 0 ? (e.value / totalCents * 100) : 0.0;
          return ListTile(
            leading: CircleAvatar(
              backgroundColor: cat?.color ?? Colors.grey,
              radius: 16,
              child: Icon(cat?.icon ?? Icons.category,
                  color: Colors.white, size: 16),
            ),
            title: Text(cat?.name ?? 'Unknown'),
            subtitle: Text('${pct.toStringAsFixed(1)}%'),
            trailing: Text(
              appState.formatCents(e.value),
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          );
        }),
      ],
    );
  }
}

// ──────────────────────────────────────────
// TAB 2: Income vs Expenses
// ──────────────────────────────────────────
class _IncomeVsExpensesTab extends StatelessWidget {
  const _IncomeVsExpensesTab();

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final txProvider = context.watch<TransactionProvider>();
    final now = DateTime.now();

    // Last 12 months data
    final months = <_MonthData>[];
    for (var i = 11; i >= 0; i--) {
      final start = DateTime(now.year, now.month - i, 1);
      final end = DateTime(start.year, start.month + 1, 0);
      final income = txProvider.getTotalIncome(start, end);
      final expenses = txProvider.getTotalExpenses(start, end);
      months.add(_MonthData(
        label: DateFormat('MMM').format(start),
        incomeCents: income,
        expenseCents: expenses,
      ));
    }

    final maxVal = months.fold<int>(
        0,
        (max, m) => math.max(
            max, math.max(m.incomeCents, m.expenseCents)));

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'Income vs Expenses (Last 12 Months)',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        const SizedBox(height: 16),
        SizedBox(
          height: 300,
          child: BarChart(
            BarChartData(
              alignment: BarChartAlignment.spaceAround,
              maxY: maxVal > 0 ? maxVal / 100.0 * 1.2 : 100,
              barGroups: months.asMap().entries.map((entry) {
                return BarChartGroupData(
                  x: entry.key,
                  barRods: [
                    BarChartRodData(
                      toY: entry.value.incomeCents / 100.0,
                      color: Colors.green,
                      width: 8,
                    ),
                    BarChartRodData(
                      toY: entry.value.expenseCents / 100.0,
                      color: Colors.red,
                      width: 8,
                    ),
                  ],
                );
              }).toList(),
              titlesData: FlTitlesData(
                bottomTitles: AxisTitles(
                  sideTitles: SideTitles(
                    showTitles: true,
                    getTitlesWidget: (value, meta) {
                      final idx = value.toInt();
                      if (idx >= 0 && idx < months.length) {
                        return Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Text(
                            months[idx].label,
                            style: const TextStyle(fontSize: 10),
                          ),
                        );
                      }
                      return const SizedBox();
                    },
                  ),
                ),
                leftTitles: const AxisTitles(
                  sideTitles: SideTitles(showTitles: false),
                ),
                rightTitles: const AxisTitles(
                  sideTitles: SideTitles(showTitles: false),
                ),
                topTitles: const AxisTitles(
                  sideTitles: SideTitles(showTitles: false),
                ),
              ),
              borderData: FlBorderData(show: false),
              gridData: const FlGridData(show: true),
            ),
          ),
        ),
        const SizedBox(height: 16),
        // Legend
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(width: 12, height: 12, color: Colors.green),
            const SizedBox(width: 4),
            const Text('Income'),
            const SizedBox(width: 16),
            Container(width: 12, height: 12, color: Colors.red),
            const SizedBox(width: 4),
            const Text('Expenses'),
          ],
        ),
        const Divider(height: 32),
        // Monthly breakdown
        ...months.reversed.map((m) {
          final net = m.incomeCents - m.expenseCents;
          return ListTile(
            title: Text(m.label),
            subtitle: Text(
              'Income: ${appState.formatCents(m.incomeCents)}  |  Expenses: ${appState.formatCents(m.expenseCents)}',
            ),
            trailing: Text(
              '${net >= 0 ? '+' : ''}${appState.formatCents(net)}',
              style: TextStyle(
                color: net >= 0 ? Colors.green : Colors.red,
                fontWeight: FontWeight.bold,
              ),
            ),
          );
        }),
      ],
    );
  }
}

class _MonthData {
  final String label;
  final int incomeCents;
  final int expenseCents;
  _MonthData(
      {required this.label,
      required this.incomeCents,
      required this.expenseCents});
}

// ──────────────────────────────────────────
// TAB 3: Spending Trends
// ──────────────────────────────────────────
class _SpendingTrendsTab extends StatefulWidget {
  const _SpendingTrendsTab();

  @override
  State<_SpendingTrendsTab> createState() => _SpendingTrendsTabState();
}

class _SpendingTrendsTabState extends State<_SpendingTrendsTab> {
  bool _monthly = true; // true = monthly, false = weekly

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final txProvider = context.watch<TransactionProvider>();
    final now = DateTime.now();

    List<_TrendPoint> points;
    if (_monthly) {
      points = _getMonthlyTrend(txProvider, now);
    } else {
      points = _getWeeklyTrend(txProvider, now);
    }

    // Comparison
    final currentPeriod = points.isNotEmpty ? points.last.cents : 0;
    final previousPeriod =
        points.length > 1 ? points[points.length - 2].cents : 0;

    String trendLabel;
    IconData trendIcon;
    Color trendColor;

    if (previousPeriod == 0) {
      trendLabel = 'No previous data';
      trendIcon = Icons.remove;
      trendColor = Colors.grey;
    } else {
      final change =
          ((currentPeriod - previousPeriod) / previousPeriod * 100);
      if (change.abs() <= 5) {
        trendLabel = 'Stable (${change.toStringAsFixed(1)}%)';
        trendIcon = Icons.remove;
        trendColor = Colors.grey;
      } else if (change > 0) {
        trendLabel = 'Up ${change.toStringAsFixed(1)}%';
        trendIcon = Icons.arrow_upward;
        trendColor = Colors.red;
      } else {
        trendLabel = 'Down ${change.abs().toStringAsFixed(1)}%';
        trendIcon = Icons.arrow_downward;
        trendColor = Colors.green;
      }
    }

    final maxY = points.fold<double>(
        0, (max, p) => math.max(max, p.cents / 100.0));

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Toggle
        SegmentedButton<bool>(
          segments: const [
            ButtonSegment(value: true, label: Text('Monthly')),
            ButtonSegment(value: false, label: Text('Weekly')),
          ],
          selected: {_monthly},
          onSelectionChanged: (v) => setState(() => _monthly = v.first),
        ),
        const SizedBox(height: 16),

        // Line chart
        if (points.isNotEmpty)
          SizedBox(
            height: 250,
            child: LineChart(
              LineChartData(
                lineBarsData: [
                  LineChartBarData(
                    spots: points.asMap().entries.map((e) {
                      return FlSpot(
                          e.key.toDouble(), e.value.cents / 100.0);
                    }).toList(),
                    isCurved: true,
                    color: Theme.of(context).colorScheme.primary,
                    barWidth: 3,
                    dotData: const FlDotData(show: true),
                    belowBarData: BarAreaData(
                      show: true,
                      color: Theme.of(context)
                          .colorScheme
                          .primary
                          .withAlpha(30),
                    ),
                  ),
                ],
                titlesData: FlTitlesData(
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      interval: _monthly ? 2 : 2,
                      getTitlesWidget: (value, meta) {
                        final idx = value.toInt();
                        if (idx >= 0 && idx < points.length) {
                          return Padding(
                            padding: const EdgeInsets.only(top: 8),
                            child: Text(
                              points[idx].label,
                              style: const TextStyle(fontSize: 9),
                            ),
                          );
                        }
                        return const SizedBox();
                      },
                    ),
                  ),
                  leftTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  rightTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  topTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                ),
                maxY: maxY > 0 ? maxY * 1.2 : 100,
                borderData: FlBorderData(show: false),
                gridData: const FlGridData(show: true),
              ),
            ),
          )
        else
          const SizedBox(
            height: 200,
            child: Center(child: Text('No spending data')),
          ),

        const SizedBox(height: 16),

        // Trend comparison
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Current: ${appState.formatCents(currentPeriod)}',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    Text(
                      'Previous: ${appState.formatCents(previousPeriod)}',
                    ),
                  ],
                ),
                const Spacer(),
                Icon(trendIcon, color: trendColor, size: 28),
                const SizedBox(width: 4),
                Text(
                  trendLabel,
                  style: TextStyle(
                    color: trendColor,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  List<_TrendPoint> _getMonthlyTrend(
      TransactionProvider txProvider, DateTime now) {
    final points = <_TrendPoint>[];
    for (var i = 11; i >= 0; i--) {
      final start = DateTime(now.year, now.month - i, 1);
      final end = DateTime(start.year, start.month + 1, 0);
      final total = txProvider.getTotalExpenses(start, end);
      points.add(_TrendPoint(
        label: DateFormat('MMM').format(start),
        cents: total,
      ));
    }
    return points;
  }

  List<_TrendPoint> _getWeeklyTrend(
      TransactionProvider txProvider, DateTime now) {
    final points = <_TrendPoint>[];
    for (var i = 11; i >= 0; i--) {
      final start = now.subtract(Duration(days: 7 * (i + 1)));
      final end = now.subtract(Duration(days: 7 * i));
      final total = txProvider.getTotalExpenses(start, end);
      points.add(_TrendPoint(
        label: DateFormat('M/d').format(start),
        cents: total,
      ));
    }
    return points;
  }
}

class _TrendPoint {
  final String label;
  final int cents;
  _TrendPoint({required this.label, required this.cents});
}

// ──────────────────────────────────────────
// TAB 4: Per-Account Breakdown
// ──────────────────────────────────────────
class _AccountBreakdownTab extends StatefulWidget {
  const _AccountBreakdownTab();

  @override
  State<_AccountBreakdownTab> createState() => _AccountBreakdownTabState();
}

class _AccountBreakdownTabState extends State<_AccountBreakdownTab> {
  String? _selectedAccountId;

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final accountProvider = context.watch<AccountProvider>();
    final txProvider = context.watch<TransactionProvider>();
    final categoryProvider = context.watch<CategoryProvider>();

    _selectedAccountId ??= accountProvider.activeAccounts.firstOrNull?.id;

    final transactions = _selectedAccountId != null
        ? txProvider.getForAccount(_selectedAccountId!)
        : <TransactionWithItems>[];

    // Summary metrics
    int totalInflows = 0;
    int totalOutflows = 0;
    for (final twi in transactions) {
      final tx = twi.transaction;
      if (tx.type == TransactionType.income) {
        totalInflows += tx.amountCents;
      } else if (tx.type == TransactionType.expense) {
        totalOutflows += tx.amountCents;
      } else if (tx.type == TransactionType.transfer) {
        if (tx.toAccountId == _selectedAccountId) {
          totalInflows += tx.amountCents;
        } else {
          totalOutflows += tx.amountCents;
        }
      }
    }
    final netChange = totalInflows - totalOutflows;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Account selector
        DropdownButton<String>(
          value: _selectedAccountId,
          isExpanded: true,
          items: accountProvider.accounts.map((a) {
            return DropdownMenuItem(
              value: a.id,
              child: Text('${a.name} (${a.balance.toStringAsFixed(2)})'),
            );
          }).toList(),
          onChanged: (v) => setState(() => _selectedAccountId = v),
        ),
        const SizedBox(height: 16),

        // Summary card
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                _MetricRow(
                    label: 'Total Inflows',
                    value: appState.formatCents(totalInflows),
                    color: Colors.green),
                _MetricRow(
                    label: 'Total Outflows',
                    value: appState.formatCents(totalOutflows),
                    color: Colors.red),
                const Divider(),
                _MetricRow(
                    label: 'Net Change',
                    value:
                        '${netChange >= 0 ? '+' : ''}${appState.formatCents(netChange)}',
                    color: netChange >= 0 ? Colors.green : Colors.red),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        Text(
          'Transaction History',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 8),

        if (transactions.isEmpty)
          const Center(
            child: Padding(
              padding: EdgeInsets.all(32),
              child: Text('No transactions'),
            ),
          )
        else
          ...transactions.map((twi) {
            final tx = twi.transaction;
            final isExpense = tx.type == TransactionType.expense;
            final isIncome = tx.type == TransactionType.income;

            String catName = tx.type.name;
            if (twi.lineItems.isNotEmpty) {
              final cat = categoryProvider
                  .getCategoryById(twi.lineItems.first.categoryId);
              if (cat != null) catName = cat.name;
            }

            return ListTile(
              dense: true,
              title: Text(tx.merchant ?? catName),
              subtitle: Text(DateFormat('MMM d, yyyy').format(tx.date)),
              trailing: Text(
                '${isExpense ? '-' : isIncome ? '+' : ''}${appState.formatCents(tx.amountCents)}',
                style: TextStyle(
                  color: isExpense
                      ? Colors.red
                      : isIncome
                          ? Colors.green
                          : Colors.blue,
                  fontWeight: FontWeight.bold,
                ),
              ),
            );
          }),
      ],
    );
  }
}

class _MetricRow extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _MetricRow({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Text(
            value,
            style: TextStyle(fontWeight: FontWeight.bold, color: color),
          ),
        ],
      ),
    );
  }
}
