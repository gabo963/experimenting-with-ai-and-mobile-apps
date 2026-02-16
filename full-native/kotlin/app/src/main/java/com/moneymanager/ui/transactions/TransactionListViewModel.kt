package com.moneymanager.ui.transactions

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionType
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.YearMonth

enum class DateFilter {
    THIS_MONTH,
    LAST_MONTH,
    LAST_3_MONTHS,
    CUSTOM
}

data class TransactionListState(
    val transactions: List<Transaction> = emptyList(),
    val categories: List<Category> = emptyList(),
    val accounts: List<Account> = emptyList(),
    val dateFilter: DateFilter = DateFilter.THIS_MONTH,
    val customStartDate: LocalDate? = null,
    val customEndDate: LocalDate? = null,
    val selectedCategoryIds: Set<Long> = emptySet(),
    val selectedAccountIds: Set<Long> = emptySet(),
    val selectedTypes: Set<TransactionType> = emptySet(),
    val searchQuery: String = "",
    val isLoading: Boolean = true
)

@OptIn(ExperimentalCoroutinesApi::class)
class TransactionListViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val transactionRepo = app.transactionRepository
    private val categoryRepo = app.categoryRepository
    private val accountRepo = app.accountRepository

    private val _dateFilter = MutableStateFlow(DateFilter.THIS_MONTH)
    private val _customStart = MutableStateFlow<LocalDate?>(null)
    private val _customEnd = MutableStateFlow<LocalDate?>(null)
    private val _searchQuery = MutableStateFlow("")
    private val _selectedCategoryIds = MutableStateFlow<Set<Long>>(emptySet())
    private val _selectedAccountIds = MutableStateFlow<Set<Long>>(emptySet())
    private val _selectedTypes = MutableStateFlow<Set<TransactionType>>(emptySet())

    private val _state = MutableStateFlow(TransactionListState())
    val state: StateFlow<TransactionListState> = _state.asStateFlow()

    init {
        viewModelScope.launch {
            combine(
                _dateFilter,
                _customStart,
                _customEnd,
                _searchQuery,
                _selectedCategoryIds,
                _selectedAccountIds,
                _selectedTypes
            ) { values ->
                @Suppress("UNCHECKED_CAST")
                val dateFilter = values[0] as DateFilter
                val customStart = values[1] as LocalDate?
                val customEnd = values[2] as LocalDate?
                val searchQuery = values[3] as String
                val categoryIds = values[4] as Set<Long>
                val accountIds = values[5] as Set<Long>
                val types = values[6] as Set<TransactionType>

                val (start, end) = resolveDateRange(dateFilter, customStart, customEnd)
                FilterParams(start, end, searchQuery, categoryIds, accountIds, types, dateFilter)
            }.flatMapLatest { params ->
                if (params.searchQuery.isNotBlank()) {
                    transactionRepo.searchTransactions(params.searchQuery)
                } else {
                    transactionRepo.getTransactionsBetween(params.startDate, params.endDate)
                }
            }.combine(categoryRepo.getAll()) { transactions, categories ->
                Pair(transactions, categories)
            }.combine(accountRepo.getAllAccounts()) { (transactions, categories), accounts ->
                val filtered = applyFilters(
                    transactions,
                    _selectedCategoryIds.value,
                    _selectedAccountIds.value,
                    _selectedTypes.value
                )
                TransactionListState(
                    transactions = filtered,
                    categories = categories,
                    accounts = accounts,
                    dateFilter = _dateFilter.value,
                    customStartDate = _customStart.value,
                    customEndDate = _customEnd.value,
                    selectedCategoryIds = _selectedCategoryIds.value,
                    selectedAccountIds = _selectedAccountIds.value,
                    selectedTypes = _selectedTypes.value,
                    searchQuery = _searchQuery.value,
                    isLoading = false
                )
            }.collect { _state.value = it }
        }
    }

    fun setDateFilter(filter: DateFilter) { _dateFilter.value = filter }
    fun setCustomDateRange(start: LocalDate, end: LocalDate) {
        _customStart.value = start
        _customEnd.value = end
        _dateFilter.value = DateFilter.CUSTOM
    }
    fun setSearchQuery(query: String) { _searchQuery.value = query }

    fun toggleCategoryFilter(id: Long) {
        val current = _selectedCategoryIds.value.toMutableSet()
        if (current.contains(id)) current.remove(id) else current.add(id)
        _selectedCategoryIds.value = current
    }

    fun toggleAccountFilter(id: Long) {
        val current = _selectedAccountIds.value.toMutableSet()
        if (current.contains(id)) current.remove(id) else current.add(id)
        _selectedAccountIds.value = current
    }

    fun toggleTypeFilter(type: TransactionType) {
        val current = _selectedTypes.value.toMutableSet()
        if (current.contains(type)) current.remove(type) else current.add(type)
        _selectedTypes.value = current
    }

    fun deleteTransaction(transaction: Transaction) {
        viewModelScope.launch {
            transactionRepo.delete(transaction)
        }
    }

    private fun resolveDateRange(
        filter: DateFilter,
        customStart: LocalDate?,
        customEnd: LocalDate?
    ): Pair<LocalDate, LocalDate> {
        return when (filter) {
            DateFilter.THIS_MONTH -> {
                val ym = YearMonth.now()
                Pair(ym.atDay(1), ym.atEndOfMonth())
            }
            DateFilter.LAST_MONTH -> {
                val ym = YearMonth.now().minusMonths(1)
                Pair(ym.atDay(1), ym.atEndOfMonth())
            }
            DateFilter.LAST_3_MONTHS -> {
                val end = LocalDate.now()
                val start = end.minusMonths(3).withDayOfMonth(1)
                Pair(start, end)
            }
            DateFilter.CUSTOM -> {
                val start = customStart ?: YearMonth.now().atDay(1)
                val end = customEnd ?: LocalDate.now()
                Pair(start, end)
            }
        }
    }

    private suspend fun applyFilters(
        transactions: List<Transaction>,
        categoryIds: Set<Long>,
        accountIds: Set<Long>,
        types: Set<TransactionType>
    ): List<Transaction> {
        var result = transactions

        if (types.isNotEmpty()) {
            result = result.filter { it.type in types }
        }

        if (accountIds.isNotEmpty()) {
            result = result.filter { it.accountId in accountIds || it.toAccountId in accountIds }
        }

        if (categoryIds.isNotEmpty()) {
            result = result.filter { tx ->
                val lineItems = transactionRepo.getLineItems(tx.id)
                lineItems.any { it.categoryId in categoryIds }
            }
        }

        return result
    }
}

private data class FilterParams(
    val startDate: LocalDate,
    val endDate: LocalDate,
    val searchQuery: String,
    val categoryIds: Set<Long>,
    val accountIds: Set<Long>,
    val types: Set<TransactionType>,
    val dateFilter: DateFilter
)
