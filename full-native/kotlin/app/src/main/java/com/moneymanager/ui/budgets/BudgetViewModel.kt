package com.moneymanager.ui.budgets

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.BudgetRule
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.CategoryType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.YearMonth

data class BudgetCategoryState(
    val category: Category,
    val limitCents: Long,
    val spentCents: Long
) {
    val remainingCents: Long get() = limitCents - spentCents
    val progressPercent: Int get() = if (limitCents > 0) ((spentCents * 100) / limitCents).toInt() else 0
    val isWarning: Boolean get() = progressPercent in 80..99
    val isOverBudget: Boolean get() = progressPercent >= 100
}

data class BudgetScreenState(
    val budgetedCategories: List<BudgetCategoryState> = emptyList(),
    val unbudgetedSpending: List<Pair<Category, Long>> = emptyList(),
    val expenseCategories: List<Category> = emptyList(),
    val currentMonth: YearMonth = YearMonth.now(),
    val isLoading: Boolean = true
)

data class BudgetFormState(
    val categoryId: Long? = null,
    val limitText: String = "",
    val error: String? = null
)

class BudgetViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val budgetRepo = app.budgetRepository
    private val transactionRepo = app.transactionRepository
    private val categoryRepo = app.categoryRepository

    private val _state = MutableStateFlow(BudgetScreenState())
    val state: StateFlow<BudgetScreenState> = _state.asStateFlow()

    private val _formState = MutableStateFlow(BudgetFormState())
    val formState: StateFlow<BudgetFormState> = _formState.asStateFlow()

    init {
        loadBudgets()
    }

    fun loadBudgets(month: YearMonth = YearMonth.now()) {
        viewModelScope.launch {
            _state.value = _state.value.copy(isLoading = true, currentMonth = month)

            val monthStr = month.toString()
            val startDate = month.atDay(1)
            val endDate = month.atEndOfMonth()
            val budgets = budgetRepo.getBudgetsForMonthOnce(monthStr)
            val expenseCategories = categoryRepo.getByTypeOnce(CategoryType.EXPENSE)

            val budgetedIds = budgets.map { it.categoryId }.toSet()

            val budgetedList = budgets.mapNotNull { budget ->
                val cat = expenseCategories.find { it.id == budget.categoryId } ?: return@mapNotNull null
                val spent = transactionRepo.totalSpentForCategory(budget.categoryId, startDate, endDate)
                BudgetCategoryState(
                    category = cat,
                    limitCents = budget.limitCents,
                    spentCents = spent
                )
            }.sortedByDescending { it.progressPercent }

            val unbudgeted = expenseCategories
                .filter { it.id !in budgetedIds }
                .mapNotNull { cat ->
                    val spent = transactionRepo.totalSpentForCategory(cat.id, startDate, endDate)
                    if (spent > 0) Pair(cat, spent) else null
                }

            _state.value = BudgetScreenState(
                budgetedCategories = budgetedList,
                unbudgetedSpending = unbudgeted,
                expenseCategories = expenseCategories,
                currentMonth = month,
                isLoading = false
            )
        }
    }

    fun setFormCategory(id: Long) {
        _formState.value = _formState.value.copy(categoryId = id, error = null)
    }

    fun setFormLimit(text: String) {
        _formState.value = _formState.value.copy(limitText = text, error = null)
    }

    fun loadBudgetForEdit(categoryId: Long) {
        viewModelScope.launch {
            val month = _state.value.currentMonth.toString()
            val existing = budgetRepo.getForCategoryAndMonth(categoryId, month)
            _formState.value = BudgetFormState(
                categoryId = categoryId,
                limitText = if (existing != null) {
                    String.format("%.2f", existing.limitCents / 100.0)
                } else ""
            )
        }
    }

    fun saveBudget() {
        val s = _formState.value
        val categoryId = s.categoryId
        if (categoryId == null) {
            _formState.value = s.copy(error = "Select a category")
            return
        }
        val cents = parseCents(s.limitText)
        if (cents == null || cents <= 0) {
            _formState.value = s.copy(error = "Budget amount must be greater than zero")
            return
        }

        viewModelScope.launch {
            val monthStr = _state.value.currentMonth.toString()
            budgetRepo.upsert(BudgetRule(categoryId = categoryId, month = monthStr, limitCents = cents))
            _formState.value = BudgetFormState()
            loadBudgets(_state.value.currentMonth)
        }
    }

    fun deleteBudget(categoryId: Long) {
        viewModelScope.launch {
            budgetRepo.delete(categoryId, _state.value.currentMonth.toString())
            loadBudgets(_state.value.currentMonth)
        }
    }

    fun resetForm() {
        _formState.value = BudgetFormState()
    }

    private fun parseCents(input: String): Long? {
        if (input.isBlank()) return null
        val cleaned = input.replace(Regex("[^\\d.]"), "")
        return try {
            (cleaned.toDouble() * 100).toLong()
        } catch (_: NumberFormatException) {
            null
        }
    }
}
