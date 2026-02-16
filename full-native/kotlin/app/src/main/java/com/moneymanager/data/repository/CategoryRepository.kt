package com.moneymanager.data.repository

import com.moneymanager.data.db.dao.CategoryDao
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.CategoryType
import kotlinx.coroutines.flow.Flow

class CategoryRepository(private val categoryDao: CategoryDao) {

    fun getAll(): Flow<List<Category>> = categoryDao.getAll()

    fun getByType(type: CategoryType): Flow<List<Category>> = categoryDao.getByType(type)

    suspend fun getByTypeOnce(type: CategoryType): List<Category> = categoryDao.getByTypeOnce(type)

    suspend fun getById(id: Long): Category? = categoryDao.getById(id)

    suspend fun create(category: Category): Long = categoryDao.insert(category)

    suspend fun update(category: Category) = categoryDao.update(category)

    suspend fun deleteById(id: Long) = categoryDao.deleteById(id)

    suspend fun count(): Int = categoryDao.count()

    suspend fun existsByNameAndType(name: String, type: CategoryType): Boolean =
        categoryDao.existsByNameAndType(name, type)

    suspend fun seedDefaults() {
        if (categoryDao.count() > 0) return

        val expenseCategories = listOf(
            Category(name = "Housing", type = CategoryType.EXPENSE, colorHex = "#E57373", iconName = "home", sortOrder = 0),
            Category(name = "Groceries", type = CategoryType.EXPENSE, colorHex = "#81C784", iconName = "shopping_cart", sortOrder = 1),
            Category(name = "Transport", type = CategoryType.EXPENSE, colorHex = "#64B5F6", iconName = "directions_car", sortOrder = 2),
            Category(name = "Dining Out", type = CategoryType.EXPENSE, colorHex = "#FFB74D", iconName = "restaurant", sortOrder = 3),
            Category(name = "Entertainment", type = CategoryType.EXPENSE, colorHex = "#BA68C8", iconName = "movie", sortOrder = 4),
            Category(name = "Health", type = CategoryType.EXPENSE, colorHex = "#F06292", iconName = "local_hospital", sortOrder = 5),
            Category(name = "Utilities", type = CategoryType.EXPENSE, colorHex = "#4DB6AC", iconName = "bolt", sortOrder = 6),
            Category(name = "Shopping", type = CategoryType.EXPENSE, colorHex = "#FF8A65", iconName = "shopping_bag", sortOrder = 7),
            Category(name = "Education", type = CategoryType.EXPENSE, colorHex = "#7986CB", iconName = "school", sortOrder = 8),
            Category(name = "Subscriptions", type = CategoryType.EXPENSE, colorHex = "#A1887F", iconName = "subscriptions", sortOrder = 9),
            Category(name = "Other", type = CategoryType.EXPENSE, colorHex = "#90A4AE", iconName = "category", sortOrder = 10)
        )

        val incomeCategories = listOf(
            Category(name = "Salary", type = CategoryType.INCOME, colorHex = "#66BB6A", iconName = "work", sortOrder = 0),
            Category(name = "Freelance", type = CategoryType.INCOME, colorHex = "#42A5F5", iconName = "laptop", sortOrder = 1),
            Category(name = "Gift", type = CategoryType.INCOME, colorHex = "#EC407A", iconName = "card_giftcard", sortOrder = 2),
            Category(name = "Refund", type = CategoryType.INCOME, colorHex = "#AB47BC", iconName = "replay", sortOrder = 3),
            Category(name = "Investment", type = CategoryType.INCOME, colorHex = "#26A69A", iconName = "trending_up", sortOrder = 4),
            Category(name = "Other", type = CategoryType.INCOME, colorHex = "#78909C", iconName = "category", sortOrder = 5)
        )

        categoryDao.insertAll(expenseCategories + incomeCategories)
    }
}
