package com.moneymanager.data.db.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.moneymanager.data.entity.BudgetRule
import kotlinx.coroutines.flow.Flow

@Dao
interface BudgetRuleDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(budgetRule: BudgetRule)

    @Query("DELETE FROM budget_rules WHERE category_id = :categoryId AND month = :month")
    suspend fun delete(categoryId: Long, month: String)

    @Query("DELETE FROM budget_rules WHERE category_id = :categoryId")
    suspend fun deleteAllForCategory(categoryId: Long)

    @Query("SELECT * FROM budget_rules WHERE month = :month")
    fun getBudgetsForMonth(month: String): Flow<List<BudgetRule>>

    @Query("SELECT * FROM budget_rules WHERE month = :month")
    suspend fun getBudgetsForMonthOnce(month: String): List<BudgetRule>

    @Query("SELECT * FROM budget_rules WHERE category_id = :categoryId ORDER BY month DESC LIMIT 1")
    suspend fun getLatestBudgetForCategory(categoryId: Long): BudgetRule?

    @Query("SELECT * FROM budget_rules WHERE category_id = :categoryId AND month = :month")
    suspend fun getBudgetForCategoryAndMonth(categoryId: Long, month: String): BudgetRule?
}
