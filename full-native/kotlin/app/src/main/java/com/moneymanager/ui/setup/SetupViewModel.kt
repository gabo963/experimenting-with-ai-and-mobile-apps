package com.moneymanager.ui.setup

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountType
import com.moneymanager.data.entity.RecurringFrequency
import com.moneymanager.data.entity.RecurringRule
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.data.entity.UserSettings
import com.moneymanager.util.CurrencyFormatter
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate

data class SetupState(
    val currentStep: Int = 0,
    val currencyCode: String = "USD",
    val accountName: String = "",
    val accountType: AccountType = AccountType.DEBIT_CHECKING,
    val openingBalance: String = "",
    val creditLimit: String = "",
    val recurringAmount: String = "",
    val recurringAccountId: Long? = null,
    val recurringCategoryId: Long? = null,
    val recurringSource: String = "",
    val recurringFrequency: RecurringFrequency = RecurringFrequency.MONTHLY,
    val recurringDay: Int = 1,
    val isComplete: Boolean = false,
    val error: String? = null,
    val createdAccountId: Long? = null
)

class SetupViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val settingsRepo = app.userSettingsRepository
    private val accountRepo = app.accountRepository
    private val categoryRepo = app.categoryRepository
    private val recurringRuleRepo = app.recurringRuleRepository

    private val _state = MutableStateFlow(SetupState())
    val state: StateFlow<SetupState> = _state.asStateFlow()

    init {
        viewModelScope.launch {
            categoryRepo.seedDefaults()
        }
    }

    fun setCurrency(code: String) {
        _state.value = _state.value.copy(currencyCode = code)
    }

    fun setAccountName(name: String) {
        _state.value = _state.value.copy(accountName = name)
    }

    fun setAccountType(type: AccountType) {
        _state.value = _state.value.copy(accountType = type)
    }

    fun setOpeningBalance(balance: String) {
        _state.value = _state.value.copy(openingBalance = balance)
    }

    fun setCreditLimit(limit: String) {
        _state.value = _state.value.copy(creditLimit = limit)
    }

    fun setRecurringAmount(amount: String) {
        _state.value = _state.value.copy(recurringAmount = amount)
    }

    fun setRecurringAccountId(id: Long) {
        _state.value = _state.value.copy(recurringAccountId = id)
    }

    fun setRecurringCategoryId(id: Long) {
        _state.value = _state.value.copy(recurringCategoryId = id)
    }

    fun setRecurringSource(source: String) {
        _state.value = _state.value.copy(recurringSource = source)
    }

    fun setRecurringFrequency(frequency: RecurringFrequency) {
        _state.value = _state.value.copy(recurringFrequency = frequency)
    }

    fun setRecurringDay(day: Int) {
        _state.value = _state.value.copy(recurringDay = day)
    }

    fun completeCurrencyStep() {
        CurrencyFormatter.init(_state.value.currencyCode)
        _state.value = _state.value.copy(currentStep = 1, error = null)
    }

    fun completeAccountStep() {
        val s = _state.value
        if (s.accountName.isBlank()) {
            _state.value = s.copy(error = "Account name is required")
            return
        }

        val balanceCents = parseCents(s.openingBalance) ?: 0L
        val creditCents = if (s.accountType == AccountType.CREDIT_CARD) {
            parseCents(s.creditLimit) ?: 0L
        } else 0L

        viewModelScope.launch {
            val id = accountRepo.create(
                Account(
                    name = s.accountName,
                    type = s.accountType,
                    balanceCents = balanceCents,
                    creditLimitCents = creditCents
                )
            )
            _state.value = s.copy(
                currentStep = 2,
                error = null,
                createdAccountId = id,
                recurringAccountId = id
            )
        }
    }

    fun saveRecurringIncome() {
        val s = _state.value
        val amountCents = parseCents(s.recurringAmount)
        if (amountCents == null || amountCents <= 0) {
            _state.value = s.copy(error = "Valid amount required")
            return
        }
        val accountId = s.recurringAccountId
        if (accountId == null) {
            _state.value = s.copy(error = "Select an account")
            return
        }
        val categoryId = s.recurringCategoryId
        if (categoryId == null) {
            _state.value = s.copy(error = "Select a category")
            return
        }

        viewModelScope.launch {
            recurringRuleRepo.create(
                RecurringRule(
                    amountCents = amountCents,
                    accountId = accountId,
                    categoryId = categoryId,
                    merchant = s.recurringSource.ifBlank { null },
                    type = TransactionType.INCOME,
                    frequency = s.recurringFrequency,
                    dayOfRecurrence = s.recurringDay,
                    startDate = LocalDate.now()
                )
            )
            completeSetup()
        }
    }

    fun skipRecurringAndFinish() {
        viewModelScope.launch { completeSetup() }
    }

    private suspend fun completeSetup() {
        settingsRepo.save(
            UserSettings(
                currencyCode = _state.value.currencyCode,
                setupCompleted = true
            )
        )
        _state.value = _state.value.copy(isComplete = true)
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
