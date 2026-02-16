package com.moneymanager.ui.dashboard

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountStatus
import com.moneymanager.data.entity.AccountType
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.Transaction
import com.moneymanager.util.CreatedRecurringTransaction
import com.moneymanager.util.RecurringRuleProcessor
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.YearMonth

data class BudgetAlert(
    val categoryName: String,
    val colorHex: String,
    val spentCents: Long,
    val limitCents: Long
)

data class DashboardState(
    val netWorth: Long = 0,
    val accounts: List<Account> = emptyList(),
    val recentTransactions: List<Transaction> = emptyList(),
    val categories: List<Category> = emptyList(),
    val budgetAlerts: List<BudgetAlert> = emptyList(),
    val recurringCreatedMessage: String? = null,
    val isLoading: Boolean = true
)

class DashboardViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val accountRepo = app.accountRepository
    private val transactionRepo = app.transactionRepository
    private val categoryRepo = app.categoryRepository
    private val budgetRepo = app.budgetRepository
    private val recurringRuleRepo = app.recurringRuleRepository

    private val _recurringMessage = MutableStateFlow<String?>(null)
    val recurringMessage: StateFlow<String?> = _recurringMessage.asStateFlow()

    val state: StateFlow<DashboardState> = combine(
        accountRepo.getAllAccounts(),
        transactionRepo.getRecentTransactions(5),
        categoryRepo.getAll()
    ) { accounts, transactions, categories ->
        val activeAccounts = accounts.filter { it.status == AccountStatus.ACTIVE }
        val netWorth = activeAccounts.sumOf { account ->
            when (account.type) {
                AccountType.CREDIT_CARD -> -account.balanceCents
                else -> account.balanceCents
            }
        }

        val budgetAlerts = loadBudgetAlerts(categories)

        DashboardState(
            netWorth = netWorth,
            accounts = activeAccounts,
            recentTransactions = transactions,
            categories = categories,
            budgetAlerts = budgetAlerts,
            isLoading = false
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), DashboardState())

    init {
        processRecurringRules()
    }

    private fun processRecurringRules() {
        viewModelScope.launch {
            val processor = RecurringRuleProcessor(recurringRuleRepo, transactionRepo)
            val created = processor.processAllRules()
            if (created.isNotEmpty()) {
                _recurringMessage.value = buildRecurringMessage(created)
            }
        }
    }

    fun dismissRecurringMessage() {
        _recurringMessage.value = null
    }

    private suspend fun loadBudgetAlerts(categories: List<Category>): List<BudgetAlert> {
        val now = YearMonth.now()
        val monthStr = now.toString()
        val startDate = now.atDay(1)
        val endDate = now.atEndOfMonth()
        val budgets = budgetRepo.getBudgetsForMonthOnce(monthStr)
        val alerts = mutableListOf<BudgetAlert>()

        for (budget in budgets) {
            val spent = transactionRepo.totalSpentForCategory(budget.categoryId, startDate, endDate)
            val pct = if (budget.limitCents > 0) (spent * 100) / budget.limitCents else 0
            if (pct >= 80) {
                val cat = categories.find { it.id == budget.categoryId }
                if (cat != null) {
                    alerts.add(
                        BudgetAlert(
                            categoryName = cat.name,
                            colorHex = cat.colorHex,
                            spentCents = spent,
                            limitCents = budget.limitCents
                        )
                    )
                }
            }
        }

        return alerts.sortedByDescending {
            if (it.limitCents > 0) (it.spentCents * 100) / it.limitCents else 0
        }
    }

    private fun buildRecurringMessage(created: List<CreatedRecurringTransaction>): String {
        val details = created.joinToString(", ") { tx ->
            val name = tx.ruleMerchant ?: "Recurring"
            val amount = com.moneymanager.util.CurrencyFormatter.format(tx.amountCents)
            "$name $amount on ${tx.date}"
        }
        return "Created ${created.size} recurring transaction(s): $details"
    }
}
