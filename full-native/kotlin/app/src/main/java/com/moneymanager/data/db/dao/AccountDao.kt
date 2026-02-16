package com.moneymanager.data.db.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountStatus
import kotlinx.coroutines.flow.Flow

@Dao
interface AccountDao {

    @Insert
    suspend fun insert(account: Account): Long

    @Update
    suspend fun update(account: Account)

    @Query("SELECT * FROM accounts WHERE status = :status ORDER BY name ASC")
    fun getByStatus(status: AccountStatus = AccountStatus.ACTIVE): Flow<List<Account>>

    @Query("SELECT * FROM accounts ORDER BY name ASC")
    fun getAll(): Flow<List<Account>>

    @Query("SELECT * FROM accounts WHERE id = :id")
    suspend fun getById(id: Long): Account?

    @Query("SELECT * FROM accounts WHERE id = :id")
    fun observeById(id: Long): Flow<Account?>

    @Query("UPDATE accounts SET balance_cents = balance_cents + :deltaCents WHERE id = :id")
    suspend fun adjustBalance(id: Long, deltaCents: Long)

    @Query("SELECT COUNT(*) FROM accounts WHERE status = 'ACTIVE'")
    suspend fun activeCount(): Int
}
