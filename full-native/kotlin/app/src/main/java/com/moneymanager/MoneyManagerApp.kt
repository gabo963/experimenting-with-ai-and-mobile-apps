package com.moneymanager

import android.app.Application
import com.moneymanager.data.db.AppDatabase
import com.moneymanager.data.repository.AccountRepository
import com.moneymanager.data.repository.BudgetRepository
import com.moneymanager.data.repository.CategoryRepository
import com.moneymanager.data.repository.RecurringRuleRepository
import com.moneymanager.data.repository.TransactionRepository
import com.moneymanager.data.repository.UserSettingsRepository

class MoneyManagerApp : Application() {

    val database: AppDatabase by lazy { AppDatabase.getInstance(this) }

    val accountRepository: AccountRepository by lazy {
        AccountRepository(database.accountDao())
    }
    val categoryRepository: CategoryRepository by lazy {
        CategoryRepository(database.categoryDao())
    }
    val transactionRepository: TransactionRepository by lazy {
        TransactionRepository(database.transactionDao(), database.accountDao())
    }
    val budgetRepository: BudgetRepository by lazy {
        BudgetRepository(database.budgetRuleDao())
    }
    val recurringRuleRepository: RecurringRuleRepository by lazy {
        RecurringRuleRepository(database.recurringRuleDao())
    }
    val userSettingsRepository: UserSettingsRepository by lazy {
        UserSettingsRepository(database.userSettingsDao())
    }
}
