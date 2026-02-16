package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.AccountDao
import com.moneymanager.data.db.dao.TransactionDao
import com.moneymanager.data.db.dao.CategorySpending
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionLineItem
import com.moneymanager.data.entity.TransactionType
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

class TransactionRepository(
    private val transactionDao: TransactionDao,
    private val accountDao: AccountDao
) {

    fun getAllTransactions(): Flow<List<Transaction>> = transactionDao.getAllTransactions()

    fun getRecentTransactions(limit: Int): Flow<List<Transaction>> =
        transactionDao.getRecentTransactions(limit)

    fun getTransactionsBetween(start: LocalDate, end: LocalDate): Flow<List<Transaction>> =
        transactionDao.getTransactionsBetween(start, end)

    fun getTransactionsForAccount(accountId: Long): Flow<List<Transaction>> =
        transactionDao.getTransactionsForAccount(accountId)

    fun getTransactionsForAccountBetween(
        accountId: Long, start: LocalDate, end: LocalDate
    ): Flow<List<Transaction>> =
        transactionDao.getTransactionsForAccountBetween(accountId, start, end)

    fun searchTransactions(query: String): Flow<List<Transaction>> =
        transactionDao.searchTransactions(query)

    suspend fun getById(id: Long): Transaction? = transactionDao.getById(id)

    suspend fun getLineItems(transactionId: Long): List<TransactionLineItem> =
        transactionDao.getLineItemsForTransaction(transactionId)

    suspend fun createWithLineItems(
        transaction: Transaction,
        lineItems: List<TransactionLineItem>
    ): Long {
        val txId = transactionDao.insertTransaction(transaction)
        val itemsWithTxId = lineItems.map { it.copy(transactionId = txId) }
        transactionDao.insertLineItems(itemsWithTxId)

        when (transaction.type) {
            TransactionType.EXPENSE -> {
                accountDao.adjustBalance(transaction.accountId, -transaction.amountCents)
            }
            TransactionType.INCOME -> {
                accountDao.adjustBalance(transaction.accountId, transaction.amountCents)
            }
            TransactionType.TRANSFER -> {
                accountDao.adjustBalance(transaction.accountId, -transaction.amountCents)
                transaction.toAccountId?.let {
                    accountDao.adjustBalance(it, transaction.amountCents)
                }
            }
        }
        return txId
    }

    suspend fun updateWithLineItems(
        oldTransaction: Transaction,
        newTransaction: Transaction,
        newLineItems: List<TransactionLineItem>
    ) {
        reverseBalanceEffect(oldTransaction)
        transactionDao.updateTransaction(newTransaction)
        transactionDao.deleteLineItemsForTransaction(newTransaction.id)
        val itemsWithTxId = newLineItems.map { it.copy(transactionId = newTransaction.id) }
        transactionDao.insertLineItems(itemsWithTxId)
        applyBalanceEffect(newTransaction)
    }

    suspend fun delete(transaction: Transaction) {
        reverseBalanceEffect(transaction)
        transactionDao.deleteTransaction(transaction.id)
    }

    private suspend fun reverseBalanceEffect(transaction: Transaction) {
        when (transaction.type) {
            TransactionType.EXPENSE -> {
                accountDao.adjustBalance(transaction.accountId, transaction.amountCents)
            }
            TransactionType.INCOME -> {
                accountDao.adjustBalance(transaction.accountId, -transaction.amountCents)
            }
            TransactionType.TRANSFER -> {
                accountDao.adjustBalance(transaction.accountId, transaction.amountCents)
                transaction.toAccountId?.let {
                    accountDao.adjustBalance(it, -transaction.amountCents)
                }
            }
        }
    }

    private suspend fun applyBalanceEffect(transaction: Transaction) {
        when (transaction.type) {
            TransactionType.EXPENSE -> {
                accountDao.adjustBalance(transaction.accountId, -transaction.amountCents)
            }
            TransactionType.INCOME -> {
                accountDao.adjustBalance(transaction.accountId, transaction.amountCents)
            }
            TransactionType.TRANSFER -> {
                accountDao.adjustBalance(transaction.accountId, -transaction.amountCents)
                transaction.toAccountId?.let {
                    accountDao.adjustBalance(it, transaction.amountCents)
                }
            }
        }
    }

    suspend fun totalSpentForCategory(
        categoryId: Long, start: LocalDate, end: LocalDate
    ): Long = transactionDao.totalSpentForCategoryBetween(categoryId, start, end)

    suspend fun totalExpenses(start: LocalDate, end: LocalDate): Long =
        transactionDao.totalExpensesBetween(start, end)

    suspend fun totalIncome(start: LocalDate, end: LocalDate): Long =
        transactionDao.totalIncomeBetween(start, end)

    suspend fun countLineItemsForCategory(categoryId: Long): Int =
        transactionDao.countLineItemsForCategory(categoryId)

    suspend fun reassignCategory(oldCategoryId: Long, newCategoryId: Long) =
        transactionDao.reassignCategory(oldCategoryId, newCategoryId)

    suspend fun spendingByCategory(start: LocalDate, end: LocalDate): List<CategorySpending> =
        transactionDao.spendingByCategoryBetween(start, end)

    suspend fun getAllMerchants(): List<String> = transactionDao.getAllMerchants()

    suspend fun mostUsedCategoryForMerchant(merchant: String): Long? =
        transactionDao.mostUsedCategoryForMerchant(merchant)

    suspend fun mostUsedExpenseCategoryId(): Long? =
        transactionDao.mostUsedExpenseCategory()?.categoryId
}
