package com.moneymanager.data.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

enum class AccountType {
    CASH,
    DEBIT_CHECKING,
    SAVINGS,
    CREDIT_CARD
}

enum class AccountStatus {
    ACTIVE,
    CLOSED
}

@Entity(tableName = "accounts")
data class Account(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val type: AccountType,
    /** Balance in cents to avoid floating-point errors. */
    @ColumnInfo(name = "balance_cents") val balanceCents: Long,
    /** Credit limit in cents; only meaningful for CREDIT_CARD. */
    @ColumnInfo(name = "credit_limit_cents") val creditLimitCents: Long = 0,
    val status: AccountStatus = AccountStatus.ACTIVE
)
