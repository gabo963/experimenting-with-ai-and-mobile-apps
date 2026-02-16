package com.moneymanager.data.db.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionLineItem
import com.moneymanager.data.entity.TransactionType
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

@Dao
interface TransactionDao {

    @Insert
    suspend fun insertTransaction(transaction: Transaction): Long

    @Update
    suspend fun updateTransaction(transaction: Transaction)

    @Query("DELETE FROM transactions WHERE id = :id")
    suspend fun deleteTransaction(id: Long)

    @Insert
    suspend fun insertLineItem(lineItem: TransactionLineItem): Long

    @Insert
    suspend fun insertLineItems(lineItems: List<TransactionLineItem>)

    @Query("DELETE FROM transaction_line_items WHERE transaction_id = :transactionId")
    suspend fun deleteLineItemsForTransaction(transactionId: Long)

    @Query("SELECT * FROM transaction_line_items WHERE transaction_id = :transactionId")
    suspend fun getLineItemsForTransaction(transactionId: Long): List<TransactionLineItem>

    @Query("SELECT * FROM transactions ORDER BY date DESC, id DESC")
    fun getAllTransactions(): Flow<List<Transaction>>

    @Query("SELECT * FROM transactions WHERE id = :id")
    suspend fun getById(id: Long): Transaction?

    @Query("""
        SELECT * FROM transactions 
        WHERE date BETWEEN :startDate AND :endDate
        ORDER BY date DESC, id DESC
    """)
    fun getTransactionsBetween(startDate: LocalDate, endDate: LocalDate): Flow<List<Transaction>>

    @Query("""
        SELECT * FROM transactions 
        WHERE account_id = :accountId OR to_account_id = :accountId
        ORDER BY date DESC, id DESC
    """)
    fun getTransactionsForAccount(accountId: Long): Flow<List<Transaction>>

    @Query("""
        SELECT * FROM transactions 
        WHERE (account_id = :accountId OR to_account_id = :accountId)
        AND date BETWEEN :startDate AND :endDate
        ORDER BY date DESC, id DESC
    """)
    fun getTransactionsForAccountBetween(
        accountId: Long,
        startDate: LocalDate,
        endDate: LocalDate
    ): Flow<List<Transaction>>

    @Query("""
        SELECT li.* FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE li.category_id = :categoryId
        AND t.date BETWEEN :startDate AND :endDate
    """)
    suspend fun getLineItemsForCategoryBetween(
        categoryId: Long,
        startDate: LocalDate,
        endDate: LocalDate
    ): List<TransactionLineItem>

    @Query("""
        SELECT COALESCE(SUM(li.amount_cents), 0) FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE li.category_id = :categoryId
        AND t.type = 'EXPENSE'
        AND t.date BETWEEN :startDate AND :endDate
    """)
    suspend fun totalSpentForCategoryBetween(
        categoryId: Long,
        startDate: LocalDate,
        endDate: LocalDate
    ): Long

    @Query("""
        SELECT COALESCE(SUM(li.amount_cents), 0) FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE t.type = 'EXPENSE'
        AND t.date BETWEEN :startDate AND :endDate
    """)
    suspend fun totalExpensesBetween(startDate: LocalDate, endDate: LocalDate): Long

    @Query("""
        SELECT COALESCE(SUM(amount_cents), 0) FROM transactions
        WHERE type = 'INCOME'
        AND date BETWEEN :startDate AND :endDate
    """)
    suspend fun totalIncomeBetween(startDate: LocalDate, endDate: LocalDate): Long

    @Query("SELECT COUNT(*) FROM transaction_line_items WHERE category_id = :categoryId")
    suspend fun countLineItemsForCategory(categoryId: Long): Int

    @Query("UPDATE transaction_line_items SET category_id = :newCategoryId WHERE category_id = :oldCategoryId")
    suspend fun reassignCategory(oldCategoryId: Long, newCategoryId: Long)

    @Query("""
        SELECT * FROM transactions 
        WHERE (merchant LIKE '%' || :query || '%' OR note LIKE '%' || :query || '%')
        ORDER BY date DESC, id DESC
    """)
    fun searchTransactions(query: String): Flow<List<Transaction>>

    @Query("SELECT DISTINCT merchant FROM transactions WHERE merchant IS NOT NULL AND merchant != '' ORDER BY merchant ASC")
    suspend fun getAllMerchants(): List<String>

    @Query("""
        SELECT li.category_id FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE t.merchant = :merchant AND t.type = 'EXPENSE'
        GROUP BY li.category_id
        ORDER BY COUNT(*) DESC
        LIMIT 1
    """)
    suspend fun mostUsedCategoryForMerchant(merchant: String): Long?

    @Query("SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT :limit")
    fun getRecentTransactions(limit: Int): Flow<List<Transaction>>

    @Query("""
        SELECT li.category_id, SUM(li.amount_cents) as total FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE t.type = 'EXPENSE'
        AND t.date BETWEEN :startDate AND :endDate
        GROUP BY li.category_id
        ORDER BY total DESC
    """)
    suspend fun spendingByCategoryBetween(
        startDate: LocalDate,
        endDate: LocalDate
    ): List<CategorySpending>

    @Query("""
        SELECT li.category_id, COUNT(*) as usageCount FROM transaction_line_items li
        INNER JOIN transactions t ON li.transaction_id = t.id
        WHERE t.type = 'EXPENSE'
        GROUP BY li.category_id
        ORDER BY usageCount DESC
        LIMIT 1
    """)
    suspend fun mostUsedExpenseCategory(): CategoryUsage?
}

data class CategorySpending(
    @androidx.room.ColumnInfo(name = "category_id") val categoryId: Long,
    val total: Long
)

data class CategoryUsage(
    @androidx.room.ColumnInfo(name = "category_id") val categoryId: Long,
    val usageCount: Int
)
