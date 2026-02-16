package com.moneymanager.data.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "user_settings")
data class UserSettings(
    @PrimaryKey val id: Int = 1,
    @ColumnInfo(name = "currency_code") val currencyCode: String,
    @ColumnInfo(name = "setup_completed") val setupCompleted: Boolean = false
)
