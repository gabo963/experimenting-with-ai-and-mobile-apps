package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.RecurringRuleDao
import com.moneymanager.data.entity.RecurringRule
import com.moneymanager.data.entity.RecurringRuleStatus
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

class RecurringRuleRepository(private val recurringRuleDao: RecurringRuleDao) {

    fun getAll(): Flow<List<RecurringRule>> = recurringRuleDao.getAll()

    suspend fun getActiveRules(): List<RecurringRule> =
        recurringRuleDao.getByStatus(RecurringRuleStatus.ACTIVE)

    suspend fun getById(id: Long): RecurringRule? = recurringRuleDao.getById(id)

    suspend fun create(rule: RecurringRule): Long = recurringRuleDao.insert(rule)

    suspend fun update(rule: RecurringRule) = recurringRuleDao.update(rule)

    suspend fun deleteById(id: Long) = recurringRuleDao.deleteById(id)

    suspend fun updateLastProcessedDate(id: Long, date: LocalDate) =
        recurringRuleDao.updateLastProcessedDate(id, date)
}
