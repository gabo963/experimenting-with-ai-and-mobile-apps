package com.moneymanager.ui.transactions

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.CategoryType
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionLineItem
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.util.ShorthandParser
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate

data class SplitLineItem(
    val amountText: String = "",
    val categoryId: Long? = null
)

data class AddTransactionState(
    val transactionType: TransactionType = TransactionType.EXPENSE,
    val amountText: String = "",
    val accountId: Long? = null,
    val toAccountId: Long? = null,
    val categoryId: Long? = null,
    val date: LocalDate = LocalDate.now(),
    val note: String = "",
    val merchant: String = "",
    val shorthandText: String = "",
    val isSplit: Boolean = false,
    val splitItems: List<SplitLineItem> = listOf(SplitLineItem(), SplitLineItem()),
    val accounts: List<Account> = emptyList(),
    val expenseCategories: List<Category> = emptyList(),
    val incomeCategories: List<Category> = emptyList(),
    val isSaving: Boolean = false,
    val saveSuccess: Boolean = false,
    val error: String? = null,
    val balanceWarning: String? = null,
    val budgetWarning: String? = null,
    val editingTransactionId: Long? = null,
    val isRecurringInstance: Boolean = false,
    val recurringRuleId: Long? = null
)

class AddTransactionViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val accountRepo = app.accountRepository
    private val transactionRepo = app.transactionRepository
    private val categoryRepo = app.categoryRepository
    private val budgetRepo = app.budgetRepository
    private val recurringRuleRepo = app.recurringRuleRepository

    private val _state = MutableStateFlow(AddTransactionState())
    val state: StateFlow<AddTransactionState> = _state.asStateFlow()

    val activeAccounts: StateFlow<List<Account>> = accountRepo.getActiveAccounts()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        viewModelScope.launch {
            val accounts = mutableListOf<Account>()
            accountRepo.getActiveAccounts().collect { list ->
                accounts.clear()
                accounts.addAll(list)
                _state.value = _state.value.copy(accounts = list)
                if (_state.value.accountId == null && list.isNotEmpty()) {
                    _state.value = _state.value.copy(accountId = list.first().id)
                }
                return@collect
            }
        }
        viewModelScope.launch {
            categoryRepo.getByType(CategoryType.EXPENSE).collect { cats ->
                _state.value = _state.value.copy(expenseCategories = cats)
                if (_state.value.categoryId == null && cats.isNotEmpty() && _state.value.transactionType == TransactionType.EXPENSE) {
                    val mostUsedId = transactionRepo.mostUsedExpenseCategoryId()
                    _state.value = _state.value.copy(categoryId = mostUsedId ?: cats.first().id)
                }
            }
        }
        viewModelScope.launch {
            categoryRepo.getByType(CategoryType.INCOME).collect { cats ->
                _state.value = _state.value.copy(incomeCategories = cats)
            }
        }
    }

    fun setTransactionType(type: TransactionType) {
        _state.value = _state.value.copy(
            transactionType = type,
            categoryId = null,
            isSplit = false,
            error = null,
            balanceWarning = null,
            budgetWarning = null
        )
    }

    fun setAmount(text: String) {
        _state.value = _state.value.copy(amountText = text, error = null)
    }

    fun setAccount(id: Long) {
        _state.value = _state.value.copy(accountId = id)
    }

    fun setToAccount(id: Long) {
        _state.value = _state.value.copy(toAccountId = id)
    }

    fun setCategory(id: Long) {
        _state.value = _state.value.copy(categoryId = id)
    }

    fun setDate(date: LocalDate) {
        _state.value = _state.value.copy(date = date)
    }

    fun setNote(note: String) {
        _state.value = _state.value.copy(note = note)
    }

    fun setMerchant(merchant: String) {
        _state.value = _state.value.copy(merchant = merchant)
    }

    fun setShorthandText(text: String) {
        _state.value = _state.value.copy(shorthandText = text)
    }

    fun toggleSplit() {
        _state.value = _state.value.copy(
            isSplit = !_state.value.isSplit,
            splitItems = if (!_state.value.isSplit) listOf(SplitLineItem(), SplitLineItem()) else _state.value.splitItems
        )
    }

    fun updateSplitItem(index: Int, amountText: String? = null, categoryId: Long? = null) {
        val items = _state.value.splitItems.toMutableList()
        if (index < items.size) {
            items[index] = items[index].copy(
                amountText = amountText ?: items[index].amountText,
                categoryId = categoryId ?: items[index].categoryId
            )
            _state.value = _state.value.copy(splitItems = items)
        }
    }

    fun addSplitItem() {
        _state.value = _state.value.copy(
            splitItems = _state.value.splitItems + SplitLineItem()
        )
    }

    fun removeSplitItem(index: Int) {
        if (_state.value.splitItems.size > 2) {
            val items = _state.value.splitItems.toMutableList()
            items.removeAt(index)
            _state.value = _state.value.copy(splitItems = items)
        }
    }

    fun parseShorthand() {
        viewModelScope.launch {
            val s = _state.value
            val categories = s.expenseCategories
            val merchants = transactionRepo.getAllMerchants()
            val accountNames = s.accounts.associate { it.name to it.id }
            
            val merchantCategoryMap = mutableMapOf<String, Long?>()
            merchants.forEach { merchant ->
                merchantCategoryMap[merchant] = transactionRepo.mostUsedCategoryForMerchant(merchant)
            }

            val parsed = ShorthandParser.parse(
                input = s.shorthandText,
                categories = categories,
                knownMerchants = merchants,
                accountNames = accountNames,
                merchantCategoryResolver = { merchant ->
                    merchantCategoryMap[merchant]
                }
            )

            _state.value = s.copy(
                amountText = if (parsed.amountCents != null) {
                    String.format("%.2f", parsed.amountCents / 100.0)
                } else s.amountText,
                categoryId = parsed.categoryId ?: s.categoryId,
                merchant = parsed.merchant ?: s.merchant,
                accountId = parsed.accountId ?: s.accountId,
                note = parsed.note ?: s.note,
                error = null
            )
        }
    }

    fun loadTransaction(transactionId: Long) {
        viewModelScope.launch {
            val tx = transactionRepo.getById(transactionId) ?: return@launch
            val lineItems = transactionRepo.getLineItems(transactionId)

            _state.value = _state.value.copy(
                editingTransactionId = tx.id,
                transactionType = tx.type,
                amountText = String.format("%.2f", tx.amountCents / 100.0),
                accountId = tx.accountId,
                toAccountId = tx.toAccountId,
                date = tx.date,
                note = tx.note ?: "",
                merchant = tx.merchant ?: "",
                isRecurringInstance = tx.recurringRuleId != null,
                recurringRuleId = tx.recurringRuleId,
                isSplit = lineItems.size > 1,
                categoryId = if (lineItems.size == 1) lineItems[0].categoryId else null,
                splitItems = if (lineItems.size > 1) {
                    lineItems.map { SplitLineItem(
                        amountText = String.format("%.2f", it.amountCents / 100.0),
                        categoryId = it.categoryId
                    )}
                } else _state.value.splitItems
            )
        }
    }

    fun save(proceedDespiteWarning: Boolean = false) {
        viewModelScope.launch {
            val s = _state.value
            val amountCents = parseCents(s.amountText)
            if (amountCents == null || amountCents <= 0) {
                _state.value = s.copy(error = "Amount must be greater than zero")
                return@launch
            }
            if (amountCents > 99999999999L) {
                _state.value = s.copy(error = "Amount exceeds maximum (999,999,999.99)")
                return@launch
            }

            val accountId = s.accountId
            if (accountId == null) {
                _state.value = s.copy(error = "Select an account")
                return@launch
            }

            if (s.transactionType == TransactionType.TRANSFER) {
                if (s.toAccountId == null) {
                    _state.value = s.copy(error = "Select destination account")
                    return@launch
                }
                if (s.toAccountId == accountId) {
                    _state.value = s.copy(error = "Cannot transfer to same account")
                    return@launch
                }
            }

            if (!proceedDespiteWarning) {
                val warning = checkBalanceWarning(s.transactionType, accountId, amountCents)
                if (warning != null) {
                    _state.value = s.copy(balanceWarning = warning)
                    return@launch
                }

                if (s.transactionType == TransactionType.EXPENSE) {
                    val budgetWarn = checkBudgetWarning(s, amountCents)
                    if (budgetWarn != null) {
                        _state.value = s.copy(budgetWarning = budgetWarn)
                        return@launch
                    }
                }
            }

            _state.value = s.copy(isSaving = true, error = null, balanceWarning = null, budgetWarning = null)

            try {
                val lineItems = buildLineItems(s, amountCents)
                if (lineItems == null) return@launch

                val transaction = Transaction(
                    id = s.editingTransactionId ?: 0,
                    amountCents = amountCents,
                    date = s.date,
                    type = s.transactionType,
                    note = s.note.ifBlank { null },
                    merchant = s.merchant.ifBlank { null },
                    accountId = accountId,
                    toAccountId = if (s.transactionType == TransactionType.TRANSFER) s.toAccountId else null,
                    recurringRuleId = if (s.editingTransactionId != null) null else s.recurringRuleId
                )

                if (s.editingTransactionId != null) {
                    val oldTx = transactionRepo.getById(s.editingTransactionId)
                    if (oldTx != null) {
                        transactionRepo.updateWithLineItems(oldTx, transaction, lineItems)
                    }
                } else {
                    transactionRepo.createWithLineItems(transaction, lineItems)
                }

                _state.value = AddTransactionState(
                    accounts = s.accounts,
                    expenseCategories = s.expenseCategories,
                    incomeCategories = s.incomeCategories,
                    saveSuccess = true
                )
            } catch (e: Exception) {
                _state.value = _state.value.copy(
                    isSaving = false,
                    error = "Failed to save: ${e.message}"
                )
            }
        }
    }

    fun dismissWarning() {
        _state.value = _state.value.copy(balanceWarning = null, budgetWarning = null)
    }

    fun clearSaveSuccess() {
        _state.value = _state.value.copy(saveSuccess = false)
    }

    private fun buildLineItems(s: AddTransactionState, amountCents: Long): List<TransactionLineItem>? {
        if (s.transactionType == TransactionType.TRANSFER) {
            return emptyList()
        }

        if (s.isSplit) {
            val items = s.splitItems.mapNotNull { split ->
                val cents = parseCents(split.amountText) ?: return@mapNotNull null
                val catId = split.categoryId ?: return@mapNotNull null
                TransactionLineItem(
                    transactionId = 0,
                    amountCents = cents,
                    categoryId = catId
                )
            }
            if (items.size < 2) {
                _state.value = _state.value.copy(error = "Split requires at least 2 valid line items", isSaving = false)
                return null
            }
            val total = items.sumOf { it.amountCents }
            if (total != amountCents) {
                _state.value = _state.value.copy(
                    error = "Split items must sum to transaction total",
                    isSaving = false
                )
                return null
            }
            return items
        }

        val categoryId = s.categoryId
        if (categoryId == null) {
            _state.value = _state.value.copy(error = "Select a category", isSaving = false)
            return null
        }
        return listOf(
            TransactionLineItem(
                transactionId = 0,
                amountCents = amountCents,
                categoryId = categoryId
            )
        )
    }

    private suspend fun checkBalanceWarning(
        type: TransactionType,
        accountId: Long,
        amountCents: Long
    ): String? {
        if (type != TransactionType.EXPENSE && type != TransactionType.TRANSFER) return null
        val account = accountRepo.getById(accountId) ?: return null

        return when (account.type) {
            com.moneymanager.data.entity.AccountType.CREDIT_CARD -> {
                val newBalance = account.balanceCents + amountCents
                if (newBalance > account.creditLimitCents) {
                    val overBy = newBalance - account.creditLimitCents
                    "This will exceed your credit limit by ${com.moneymanager.util.CurrencyFormatter.format(overBy)}. Continue?"
                } else null
            }
            else -> {
                val newBalance = account.balanceCents - amountCents
                if (newBalance < 0) {
                    "This will overdraw your account. Balance will be ${com.moneymanager.util.CurrencyFormatter.format(newBalance)}. Continue?"
                } else null
            }
        }
    }

    private suspend fun checkBudgetWarning(s: AddTransactionState, amountCents: Long): String? {
        if (s.isSplit) return null
        val categoryId = s.categoryId ?: return null
        val month = java.time.YearMonth.from(s.date)
        val budget = budgetRepo.getForCategoryAndMonth(categoryId, month.toString()) ?: return null
        val startDate = month.atDay(1)
        val endDate = month.atEndOfMonth()
        val spent = transactionRepo.totalSpentForCategory(categoryId, startDate, endDate)
        val newSpent = spent + amountCents
        if (newSpent > budget.limitCents) {
            val overBy = newSpent - budget.limitCents
            val cat = categoryRepo.getById(categoryId)
            return "This expense will put ${cat?.name ?: "this category"} over budget by ${com.moneymanager.util.CurrencyFormatter.format(overBy)}. Continue?"
        }
        return null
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
