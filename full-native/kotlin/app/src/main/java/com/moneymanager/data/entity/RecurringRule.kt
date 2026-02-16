package com.moneymanager.data.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey
import java.time.LocalDate

enum class RecurringFrequency {
    WEEKLY,
    BI_WEEKLY,
    MONTHLY
}

enum class RecurringRuleStatus {
    ACTIVE,
    PAUSED
}

@Entity(
    tableName = "recurring_rules",
    foreignKeys = [
        ForeignKey(
            entity = Account::class,
            parentColumns = ["id"],
            childColumns = ["account_id"],
            onDelete = ForeignKey.NO_ACTION
        ),
        ForeignKey(
            entity = Category::class,
            parentColumns = ["id"],
            childColumns = ["category_id"],
            onDelete = ForeignKey.NO_ACTION
        )
    ],
    indices = [
        Index("account_id"),
        Index("category_id")
    ]
)
data class RecurringRule(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    @ColumnInfo(name = "amount_cents") val amountCents: Long,
    @ColumnInfo(name = "account_id") val accountId: Long,
    @ColumnInfo(name = "category_id") val categoryId: Long,
    val merchant: String? = null,
    val type: TransactionType,
    val frequency: RecurringFrequency,
    @ColumnInfo(name = "day_of_recurrence") val dayOfRecurrence: Int,
    @ColumnInfo(name = "start_date") val startDate: LocalDate,
    @ColumnInfo(name = "end_date") val endDate: LocalDate? = null,
    val status: RecurringRuleStatus = RecurringRuleStatus.ACTIVE,
    @ColumnInfo(name = "last_processed_date") val lastProcessedDate: LocalDate? = null
)
