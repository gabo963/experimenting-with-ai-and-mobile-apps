package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.BudgetRuleDao
import com.moneymanager.data.entity.BudgetRule
import kotlinx.coroutines.flow.Flow

class BudgetRepository(private val budgetRuleDao: BudgetRuleDao) {

    fun getBudgetsForMonth(month: String): Flow<List<BudgetRule>> =
        budgetRuleDao.getBudgetsForMonth(month)

    suspend fun getBudgetsForMonthOnce(month: String): List<BudgetRule> =
        budgetRuleDao.getBudgetsForMonthOnce(month)

    suspend fun upsert(budgetRule: BudgetRule) = budgetRuleDao.upsert(budgetRule)

    suspend fun delete(categoryId: Long, month: String) =
        budgetRuleDao.delete(categoryId, month)

    suspend fun deleteAllForCategory(categoryId: Long) =
        budgetRuleDao.deleteAllForCategory(categoryId)

    suspend fun getLatestForCategory(categoryId: Long): BudgetRule? =
        budgetRuleDao.getLatestBudgetForCategory(categoryId)

    suspend fun getForCategoryAndMonth(categoryId: Long, month: String): BudgetRule? =
        budgetRuleDao.getBudgetForCategoryAndMonth(categoryId, month)
}
