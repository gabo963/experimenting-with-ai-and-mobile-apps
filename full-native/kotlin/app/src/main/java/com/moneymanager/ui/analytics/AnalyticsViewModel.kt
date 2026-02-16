package com.moneymanager.ui.analytics

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.Transaction
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.YearMonth

enum class TimePeriod(val label: String) {
    THIS_MONTH("This Month"),
    LAST_MONTH("Last Month"),
    LAST_3_MONTHS("Last 3 Months"),
    LAST_6_MONTHS("Last 6 Months"),
    LAST_12_MONTHS("Last 12 Months"),
    CUSTOM("Custom Range")
}

enum class TrendGranularity { WEEKLY, MONTHLY }

enum class TrendDirection { UP, DOWN, STABLE }

data class CategorySpendingItem(
    val category: Category,
    val amountCents: Long,
    val percentage: Float
)

data class MonthlyIncomeExpense(
    val month: YearMonth,
    val incomeCents: Long,
    val expenseCents: Long
) {
    val netCents: Long get() = incomeCents - expenseCents
}

data class SpendingTrendPoint(
    val label: String,
    val amountCents: Long
)

data class AnalyticsState(
    val timePeriod: TimePeriod = TimePeriod.THIS_MONTH,
    val customStart: LocalDate? = null,
    val customEnd: LocalDate? = null,
    val spendingByCategory: List<CategorySpendingItem> = emptyList(),
    val monthlyIncomeExpense: List<MonthlyIncomeExpense> = emptyList(),
    val spendingTrend: List<SpendingTrendPoint> = emptyList(),
    val trendGranularity: TrendGranularity = TrendGranularity.MONTHLY,
    val trendDirection: TrendDirection = TrendDirection.STABLE,
    val currentPeriodTotal: Long = 0,
    val previousPeriodTotal: Long = 0,
    val changePercent: Float = 0f,
    val selectedAccountId: Long? = null,
    val accountTransactions: List<Transaction> = emptyList(),
    val accounts: List<Account> = emptyList(),
    val categories: List<Category> = emptyList(),
    val isLoading: Boolean = true
)

class AnalyticsViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val transactionRepo = app.transactionRepository
    private val categoryRepo = app.categoryRepository
    private val accountRepo = app.accountRepository

    private val _state = MutableStateFlow(AnalyticsState())
    val state: StateFlow<AnalyticsState> = _state.asStateFlow()

    val accounts: StateFlow<List<Account>> = accountRepo.getActiveAccounts()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        loadAnalytics()
    }

    fun setTimePeriod(period: TimePeriod) {
        _state.value = _state.value.copy(timePeriod = period)
        loadAnalytics()
    }

    fun setCustomRange(start: LocalDate, end: LocalDate) {
        _state.value = _state.value.copy(
            timePeriod = TimePeriod.CUSTOM,
            customStart = start,
            customEnd = end
        )
        loadAnalytics()
    }

    fun setTrendGranularity(granularity: TrendGranularity) {
        _state.value = _state.value.copy(trendGranularity = granularity)
        loadAnalytics()
    }

    fun selectAccount(accountId: Long?) {
        _state.value = _state.value.copy(selectedAccountId = accountId)
        if (accountId != null) loadAccountBreakdown(accountId)
    }

    fun loadAnalytics() {
        viewModelScope.launch {
            _state.value = _state.value.copy(isLoading = true)
            val (start, end) = resolveDateRange()

            val categorySpending = loadSpendingByCategory(start, end)
            val monthlyData = loadMonthlyIncomeExpense()
            val trendData = loadSpendingTrend()
            val categories = categoryRepo.getByTypeOnce(com.moneymanager.data.entity.CategoryType.EXPENSE)

            _state.value = _state.value.copy(
                spendingByCategory = categorySpending,
                monthlyIncomeExpense = monthlyData,
                spendingTrend = trendData.first,
                trendDirection = trendData.second,
                currentPeriodTotal = trendData.third.first,
                previousPeriodTotal = trendData.third.second,
                changePercent = trendData.third.third,
                categories = categories,
                isLoading = false
            )
        }
    }

    private fun loadAccountBreakdown(accountId: Long) {
        viewModelScope.launch {
            val (start, end) = resolveDateRange()
            transactionRepo.getTransactionsForAccountBetween(accountId, start, end)
                .collect { transactions ->
                    _state.value = _state.value.copy(accountTransactions = transactions)
                }
        }
    }

    private suspend fun loadSpendingByCategory(
        start: LocalDate, end: LocalDate
    ): List<CategorySpendingItem> {
        val spending = transactionRepo.spendingByCategory(start, end)
        val totalSpending = spending.sumOf { it.total }
        if (totalSpending == 0L) return emptyList()

        return spending.mapNotNull { cs ->
            val cat = categoryRepo.getById(cs.categoryId) ?: return@mapNotNull null
            CategorySpendingItem(
                category = cat,
                amountCents = cs.total,
                percentage = (cs.total * 100f) / totalSpending
            )
        }
    }

    private suspend fun loadMonthlyIncomeExpense(): List<MonthlyIncomeExpense> {
        val result = mutableListOf<MonthlyIncomeExpense>()
        val now = YearMonth.now()
        for (i in 11 downTo 0) {
            val month = now.minusMonths(i.toLong())
            val start = month.atDay(1)
            val end = month.atEndOfMonth()
            val income = transactionRepo.totalIncome(start, end)
            val expenses = transactionRepo.totalExpenses(start, end)
            result.add(MonthlyIncomeExpense(month, income, expenses))
        }
        return result
    }

    private suspend fun loadSpendingTrend(): Triple<List<SpendingTrendPoint>, TrendDirection, Triple<Long, Long, Float>> {
        val points = mutableListOf<SpendingTrendPoint>()
        val granularity = _state.value.trendGranularity

        when (granularity) {
            TrendGranularity.MONTHLY -> {
                val now = YearMonth.now()
                for (i in 11 downTo 0) {
                    val month = now.minusMonths(i.toLong())
                    val start = month.atDay(1)
                    val end = month.atEndOfMonth()
                    val total = transactionRepo.totalExpenses(start, end)
                    points.add(SpendingTrendPoint(
                        label = "${month.month.name.take(3)} ${month.year}",
                        amountCents = total
                    ))
                }
            }
            TrendGranularity.WEEKLY -> {
                val today = LocalDate.now()
                for (i in 11 downTo 0) {
                    val weekEnd = today.minusWeeks(i.toLong())
                    val weekStart = weekEnd.minusDays(6)
                    val total = transactionRepo.totalExpenses(weekStart, weekEnd)
                    points.add(SpendingTrendPoint(
                        label = "${weekStart.monthValue}/${weekStart.dayOfMonth}",
                        amountCents = total
                    ))
                }
            }
        }

        val current = points.lastOrNull()?.amountCents ?: 0
        val previous = if (points.size >= 2) points[points.size - 2].amountCents else 0

        val changePercent = if (previous > 0) {
            ((current - previous) * 100f) / previous
        } else 0f

        val direction = when {
            changePercent > 5f -> TrendDirection.UP
            changePercent < -5f -> TrendDirection.DOWN
            else -> TrendDirection.STABLE
        }

        return Triple(points, direction, Triple(current, previous, changePercent))
    }

    private fun resolveDateRange(): Pair<LocalDate, LocalDate> {
        return when (_state.value.timePeriod) {
            TimePeriod.THIS_MONTH -> {
                val ym = YearMonth.now()
                Pair(ym.atDay(1), ym.atEndOfMonth())
            }
            TimePeriod.LAST_MONTH -> {
                val ym = YearMonth.now().minusMonths(1)
                Pair(ym.atDay(1), ym.atEndOfMonth())
            }
            TimePeriod.LAST_3_MONTHS -> {
                Pair(LocalDate.now().minusMonths(3), LocalDate.now())
            }
            TimePeriod.LAST_6_MONTHS -> {
                Pair(LocalDate.now().minusMonths(6), LocalDate.now())
            }
            TimePeriod.LAST_12_MONTHS -> {
                Pair(LocalDate.now().minusMonths(12), LocalDate.now())
            }
            TimePeriod.CUSTOM -> {
                val start = _state.value.customStart ?: YearMonth.now().atDay(1)
                val end = _state.value.customEnd ?: LocalDate.now()
                Pair(start, end)
            }
        }
    }
}
