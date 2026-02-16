package com.moneymanager.data.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

enum class CategoryType {
    EXPENSE,
    INCOME
}

@Entity(tableName = "categories")
data class Category(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val type: CategoryType,
    @ColumnInfo(name = "color_hex") val colorHex: String = "#9E9E9E",
    @ColumnInfo(name = "icon_name") val iconName: String = "category",
    @ColumnInfo(name = "sort_order") val sortOrder: Int = 0
)
