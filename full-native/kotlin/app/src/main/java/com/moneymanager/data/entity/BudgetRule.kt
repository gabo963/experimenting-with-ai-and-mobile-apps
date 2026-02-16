package com.moneymanager.data.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index

@Entity(
    tableName = "budget_rules",
    primaryKeys = ["category_id", "month"],
    foreignKeys = [
        ForeignKey(
            entity = Category::class,
            parentColumns = ["id"],
            childColumns = ["category_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("category_id")]
)
data class BudgetRule(
    @ColumnInfo(name = "category_id") val categoryId: Long,
    val month: String,
    @ColumnInfo(name = "limit_cents") val limitCents: Long
)
