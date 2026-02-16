package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.AccountDao
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountStatus
import kotlinx.coroutines.flow.Flow

class AccountRepository(private val accountDao: AccountDao) {

    fun getActiveAccounts(): Flow<List<Account>> = accountDao.getByStatus(AccountStatus.ACTIVE)

    fun getAllAccounts(): Flow<List<Account>> = accountDao.getAll()

    fun observeAccount(id: Long): Flow<Account?> = accountDao.observeById(id)

    suspend fun getById(id: Long): Account? = accountDao.getById(id)

    suspend fun create(account: Account): Long = accountDao.insert(account)

    suspend fun update(account: Account) = accountDao.update(account)

    suspend fun adjustBalance(accountId: Long, deltaCents: Long) =
        accountDao.adjustBalance(accountId, deltaCents)

    suspend fun closeAccount(id: Long) {
        val account = accountDao.getById(id) ?: return
        accountDao.update(account.copy(status = AccountStatus.CLOSED))
    }

    suspend fun activeCount(): Int = accountDao.activeCount()
}
