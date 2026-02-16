package com.moneymanager.ui.categories

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.CategoryType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class CategoryFormState(
    val name: String = "",
    val type: CategoryType = CategoryType.EXPENSE,
    val colorHex: String = "#9E9E9E",
    val editingId: Long? = null,
    val error: String? = null
)

data class DeleteConfirmation(
    val category: Category,
    val transactionCount: Int,
    val replacementCategoryId: Long? = null,
    val hasBudget: Boolean = false
)

class CategoriesViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as MoneyManagerApp
    private val categoryRepo = app.categoryRepository
    private val transactionRepo = app.transactionRepository
    private val budgetRepo = app.budgetRepository

    val categories: StateFlow<List<Category>> = categoryRepo.getAll()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _formState = MutableStateFlow(CategoryFormState())
    val formState: StateFlow<CategoryFormState> = _formState.asStateFlow()

    private val _deleteConfirmation = MutableStateFlow<DeleteConfirmation?>(null)
    val deleteConfirmation: StateFlow<DeleteConfirmation?> = _deleteConfirmation.asStateFlow()

    fun setFormName(name: String) {
        _formState.value = _formState.value.copy(name = name, error = null)
    }

    fun setFormType(type: CategoryType) {
        _formState.value = _formState.value.copy(type = type)
    }

    fun setFormColor(hex: String) {
        _formState.value = _formState.value.copy(colorHex = hex)
    }

    fun loadForEdit(category: Category) {
        _formState.value = CategoryFormState(
            name = category.name,
            type = category.type,
            colorHex = category.colorHex,
            editingId = category.id
        )
    }

    fun resetForm() {
        _formState.value = CategoryFormState()
    }

    fun saveCategory() {
        val s = _formState.value
        if (s.name.isBlank()) {
            _formState.value = s.copy(error = "Category name is required")
            return
        }

        viewModelScope.launch {
            if (s.editingId != null) {
                val existing = categoryRepo.getById(s.editingId) ?: return@launch
                categoryRepo.update(existing.copy(name = s.name, colorHex = s.colorHex))
            } else {
                if (categoryRepo.existsByNameAndType(s.name, s.type)) {
                    _formState.value = s.copy(error = "Category name already exists")
                    return@launch
                }
                categoryRepo.create(
                    Category(
                        name = s.name,
                        type = s.type,
                        colorHex = s.colorHex
                    )
                )
            }
            _formState.value = CategoryFormState()
        }
    }

    fun requestDelete(category: Category) {
        viewModelScope.launch {
            val count = transactionRepo.countLineItemsForCategory(category.id)
            val budget = budgetRepo.getLatestForCategory(category.id)
            _deleteConfirmation.value = DeleteConfirmation(
                category = category,
                transactionCount = count,
                hasBudget = budget != null
            )
        }
    }

    fun setDeleteReplacement(categoryId: Long) {
        _deleteConfirmation.value = _deleteConfirmation.value?.copy(
            replacementCategoryId = categoryId
        )
    }

    fun confirmDelete() {
        val confirmation = _deleteConfirmation.value ?: return
        viewModelScope.launch {
            if (confirmation.transactionCount > 0) {
                val replacementId = confirmation.replacementCategoryId ?: return@launch
                transactionRepo.reassignCategory(confirmation.category.id, replacementId)
            }
            budgetRepo.deleteAllForCategory(confirmation.category.id)
            categoryRepo.deleteById(confirmation.category.id)
            _deleteConfirmation.value = null
        }
    }

    fun cancelDelete() {
        _deleteConfirmation.value = null
    }

    fun reorderCategory(category: Category, newOrder: Int) {
        viewModelScope.launch {
            categoryRepo.update(category.copy(sortOrder = newOrder))
        }
    }
}
