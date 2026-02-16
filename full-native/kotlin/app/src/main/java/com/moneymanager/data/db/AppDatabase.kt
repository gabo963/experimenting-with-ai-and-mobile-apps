package com.moneymanager.data.db

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.moneymanager.data.db.dao.AccountDao
import com.moneymanager.data.db.dao.BudgetRuleDao
import com.moneymanager.data.db.dao.CategoryDao
import com.moneymanager.data.db.dao.RecurringRuleDao
import com.moneymanager.data.db.dao.TransactionDao
import com.moneymanager.data.db.dao.UserSettingsDao
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.BudgetRule
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.RecurringRule
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionLineItem
import com.moneymanager.data.entity.UserSettings

@Database(
    entities = [
        Account::class,
        Transaction::class,
        TransactionLineItem::class,
        Category::class,
        BudgetRule::class,
        RecurringRule::class,
        UserSettings::class
    ],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class AppDatabase : RoomDatabase() {

    abstract fun accountDao(): AccountDao
    abstract fun transactionDao(): TransactionDao
    abstract fun categoryDao(): CategoryDao
    abstract fun budgetRuleDao(): BudgetRuleDao
    abstract fun recurringRuleDao(): RecurringRuleDao
    abstract fun userSettingsDao(): UserSettingsDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "money_manager.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
