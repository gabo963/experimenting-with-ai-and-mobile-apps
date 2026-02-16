package com.moneymanager.data.db.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update
import com.moneymanager.data.entity.RecurringRule
import com.moneymanager.data.entity.RecurringRuleStatus
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

@Dao
interface RecurringRuleDao {

    @Insert
    suspend fun insert(rule: RecurringRule): Long

    @Update
    suspend fun update(rule: RecurringRule)

    @Query("DELETE FROM recurring_rules WHERE id = :id")
    suspend fun deleteById(id: Long)

    @Query("SELECT * FROM recurring_rules ORDER BY id DESC")
    fun getAll(): Flow<List<RecurringRule>>

    @Query("SELECT * FROM recurring_rules WHERE status = :status ORDER BY id DESC")
    suspend fun getByStatus(status: RecurringRuleStatus = RecurringRuleStatus.ACTIVE): List<RecurringRule>

    @Query("SELECT * FROM recurring_rules WHERE id = :id")
    suspend fun getById(id: Long): RecurringRule?

    @Query("UPDATE recurring_rules SET last_processed_date = :date WHERE id = :id")
    suspend fun updateLastProcessedDate(id: Long, date: LocalDate)
}
