package com.moneymanager.ui.accounts

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountStatus
import com.moneymanager.data.entity.AccountType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class AccountFormState(
    val name: String = "",
    val type: AccountType = AccountType.DEBIT_CHECKING,
    val openingBalance: String = "",
    val creditLimit: String = "",
    val editingId: Long? = null,
    val error: String? = null
)

class AccountsViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val accountRepo = app.accountRepository

    val accounts: StateFlow<List<Account>> = accountRepo.getAllAccounts()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _formState = MutableStateFlow(AccountFormState())
    val formState: StateFlow<AccountFormState> = _formState.asStateFlow()

    private val _closeError = MutableStateFlow<String?>(null)
    val closeError: StateFlow<String?> = _closeError.asStateFlow()

    fun setFormName(name: String) {
        _formState.value = _formState.value.copy(name = name, error = null)
    }

    fun setFormType(type: AccountType) {
        _formState.value = _formState.value.copy(type = type)
    }

    fun setFormBalance(balance: String) {
        _formState.value = _formState.value.copy(openingBalance = balance)
    }

    fun setFormCreditLimit(limit: String) {
        _formState.value = _formState.value.copy(creditLimit = limit)
    }

    fun loadAccountForEdit(account: Account) {
        _formState.value = AccountFormState(
            name = account.name,
            type = account.type,
            creditLimit = if (account.type == AccountType.CREDIT_CARD) {
                String.format("%.2f", account.creditLimitCents / 100.0)
            } else "",
            editingId = account.id
        )
    }

    fun resetForm() {
        _formState.value = AccountFormState()
    }

    fun saveAccount() {
        val s = _formState.value
        if (s.name.isBlank()) {
            _formState.value = s.copy(error = "Account name is required")
            return
        }

        viewModelScope.launch {
            if (s.editingId != null) {
                val existing = accountRepo.getById(s.editingId) ?: return@launch
                val creditCents = if (existing.type == AccountType.CREDIT_CARD) {
                    parseCents(s.creditLimit) ?: existing.creditLimitCents
                } else existing.creditLimitCents

                accountRepo.update(
                    existing.copy(
                        name = s.name,
                        creditLimitCents = creditCents
                    )
                )
            } else {
                val balanceCents = parseCents(s.openingBalance) ?: 0L
                val creditCents = if (s.type == AccountType.CREDIT_CARD) {
                    parseCents(s.creditLimit) ?: 0L
                } else 0L

                accountRepo.create(
                    Account(
                        name = s.name,
                        type = s.type,
                        balanceCents = balanceCents,
                        creditLimitCents = creditCents
                    )
                )
            }
            _formState.value = AccountFormState()
        }
    }

    fun closeAccount(id: Long) {
        viewModelScope.launch {
            val count = accountRepo.activeCount()
            if (count <= 1) {
                _closeError.value = "Cannot close your only active account"
                return@launch
            }
            accountRepo.closeAccount(id)
        }
    }

    fun dismissCloseError() {
        _closeError.value = null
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
