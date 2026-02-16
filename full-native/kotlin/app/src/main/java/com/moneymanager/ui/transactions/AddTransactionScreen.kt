package com.moneymanager.ui.transactions

import android.app.DatePickerDialog
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.Category
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.util.CurrencyFormatter
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddTransactionScreen(
    editTransactionId: Long? = null,
    sharedText: String? = null,
    onSaved: () -> Unit
) {
    val viewModel: AddTransactionViewModel = viewModel()
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }
    val context = LocalContext.current
    var showRecurringEditDialog by remember { mutableStateOf(false) }
    var closeAfterSave by remember { mutableStateOf(false) }

    LaunchedEffect(editTransactionId) {
        if (editTransactionId != null) {
            viewModel.loadTransaction(editTransactionId)
        }
    }

    LaunchedEffect(sharedText) {
        if (!sharedText.isNullOrBlank()) {
            viewModel.setShorthandText(sharedText)
            viewModel.parseShorthand()
        }
    }

    LaunchedEffect(state.saveSuccess) {
        if (state.saveSuccess) {
            snackbarHostState.showSnackbar("Transaction saved")
            viewModel.clearSaveSuccess()
        }
    }

    val categories = when (state.transactionType) {
        TransactionType.EXPENSE -> state.expenseCategories
        TransactionType.INCOME -> state.incomeCategories
        TransactionType.TRANSFER -> emptyList()
    }

    val amountCents = CurrencyFormatter.centsFromString(state.amountText) ?: 0L
    val splitTotalCents = state.splitItems.sumOf { CurrencyFormatter.centsFromString(it.amountText) ?: 0L }
    val dateFormatter = remember { DateTimeFormatter.ofPattern("EEE, MMM d, yyyy", Locale.getDefault()) }

    fun requestSave(saveAndClose: Boolean) {
        if (state.isRecurringInstance) {
            closeAfterSave = saveAndClose
            showRecurringEditDialog = true
        } else {
            viewModel.save()
            if (saveAndClose) {
                onSaved()
            }
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(paddingValues)
                .padding(horizontal = 16.dp, vertical = 12.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            TabRow(selectedTabIndex = state.transactionType.ordinal) {
                TransactionType.entries.forEach { type ->
                    Tab(
                        selected = state.transactionType == type,
                        onClick = { viewModel.setTransactionType(type) },
                        text = {
                            Text(
                                text = when (type) {
                                    TransactionType.EXPENSE -> "Expense"
                                    TransactionType.INCOME -> "Income"
                                    TransactionType.TRANSFER -> "Transfer"
                                }
                            )
                        }
                    )
                }
            }

            if (state.transactionType == TransactionType.EXPENSE) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = state.shorthandText,
                        onValueChange = viewModel::setShorthandText,
                        modifier = Modifier.weight(1f),
                        singleLine = true,
                        label = { Text("Quick input") },
                        placeholder = { Text("e.g. $45 groceries at Walmart") }
                    )
                    Button(onClick = viewModel::parseShorthand) {
                        Text("Parse")
                    }
                }
            }

            OutlinedTextField(
                value = state.amountText,
                onValueChange = viewModel::setAmount,
                label = { Text("Amount") },
                placeholder = { Text("0.00") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                prefix = { Text(CurrencyFormatter.currencySymbol()) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                textStyle = MaterialTheme.typography.headlineMedium
            )

            state.error?.let {
                Text(
                    text = it,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall
                )
            }

            AccountDropdown(
                accounts = state.accounts,
                selectedAccountId = state.accountId,
                label = "Account",
                onSelect = viewModel::setAccount
            )

            if (state.transactionType == TransactionType.TRANSFER) {
                AccountDropdown(
                    accounts = state.accounts,
                    selectedAccountId = state.toAccountId,
                    label = "To Account",
                    onSelect = viewModel::setToAccount
                )
            }

            if (state.transactionType != TransactionType.TRANSFER) {
                CategoryDropdown(
                    categories = categories,
                    selectedCategoryId = state.categoryId,
                    label = "Category",
                    onSelect = viewModel::setCategory
                )
            }

            Button(
                onClick = {
                    val currentDate = state.date
                    DatePickerDialog(
                        context,
                        { _, year, month, dayOfMonth ->
                            viewModel.setDate(LocalDate.of(year, month + 1, dayOfMonth))
                        },
                        currentDate.year,
                        currentDate.monthValue - 1,
                        currentDate.dayOfMonth
                    ).show()
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Date: ${state.date.format(dateFormatter)}")
            }

            if (state.transactionType == TransactionType.EXPENSE) {
                OutlinedTextField(
                    value = state.merchant,
                    onValueChange = viewModel::setMerchant,
                    label = { Text("Merchant") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
            }

            OutlinedTextField(
                value = state.note,
                onValueChange = viewModel::setNote,
                label = { Text("Note") },
                modifier = Modifier.fillMaxWidth()
            )

            if (state.transactionType != TransactionType.TRANSFER) {
                Button(
                    onClick = viewModel::toggleSplit,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(if (state.isSplit) "Disable Split" else "Split")
                }

                if (state.isSplit) {
                    Text(
                        text = "Split total: ${CurrencyFormatter.format(splitTotalCents)} / ${CurrencyFormatter.format(amountCents)}",
                        color = if (splitTotalCents == amountCents) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodyMedium
                    )

                    state.splitItems.forEachIndexed { index, item ->
                        SplitLineItemRow(
                            index = index,
                            item = item,
                            categories = categories,
                            canRemove = state.splitItems.size > 2,
                            onAmountChange = { amount ->
                                viewModel.updateSplitItem(index = index, amountText = amount)
                            },
                            onCategoryChange = { categoryId ->
                                viewModel.updateSplitItem(index = index, categoryId = categoryId)
                            },
                            onRemove = {
                                viewModel.removeSplitItem(index)
                            }
                        )
                    }

                    Button(
                        onClick = viewModel::addSplitItem,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Add item")
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = { requestSave(saveAndClose = false) },
                    enabled = !state.isSaving,
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Save")
                }
                Button(
                    onClick = { requestSave(saveAndClose = true) },
                    enabled = !state.isSaving,
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Save & Close")
                }
            }
        }
    }

    state.balanceWarning?.let { warning ->
        AlertDialog(
            onDismissRequest = viewModel::dismissWarning,
            title = { Text("Warning") },
            text = { Text(warning) },
            confirmButton = {
                TextButton(onClick = { viewModel.save(proceedDespiteWarning = true) }) {
                    Text("Continue")
                }
            },
            dismissButton = {
                TextButton(onClick = viewModel::dismissWarning) {
                    Text("Cancel")
                }
            }
        )
    }

    state.budgetWarning?.let { warning ->
        AlertDialog(
            onDismissRequest = viewModel::dismissWarning,
            title = { Text("Warning") },
            text = { Text(warning) },
            confirmButton = {
                TextButton(onClick = { viewModel.save(proceedDespiteWarning = true) }) {
                    Text("Continue")
                }
            },
            dismissButton = {
                TextButton(onClick = viewModel::dismissWarning) {
                    Text("Cancel")
                }
            }
        )
    }

    if (showRecurringEditDialog) {
        AlertDialog(
            onDismissRequest = { showRecurringEditDialog = false },
            title = { Text("Recurring transaction") },
            text = { Text("How would you like to apply this edit?") },
            confirmButton = {
                TextButton(
                    onClick = {
                        showRecurringEditDialog = false
                        viewModel.save()
                        if (closeAfterSave) {
                            onSaved()
                        }
                    }
                ) {
                    Text("Edit this instance only", textAlign = TextAlign.Center)
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        showRecurringEditDialog = false
                        viewModel.save()
                        if (closeAfterSave) {
                            onSaved()
                        }
                    }
                ) {
                    Text("Edit this and all future instances", textAlign = TextAlign.Center)
                }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AccountDropdown(
    accounts: List<Account>,
    selectedAccountId: Long?,
    label: String,
    onSelect: (Long) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedName = accounts.firstOrNull { it.id == selectedAccountId }?.name.orEmpty()

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded }
    ) {
        OutlinedTextField(
            value = selectedName,
            onValueChange = {},
            readOnly = true,
            modifier = Modifier
                .menuAnchor()
                .fillMaxWidth(),
            label = { Text(label) },
            placeholder = { Text("Select") },
            trailingIcon = {
                ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
            }
        )

        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            accounts.forEach { account ->
                DropdownMenuItem(
                    text = { Text(account.name) },
                    onClick = {
                        expanded = false
                        onSelect(account.id)
                    }
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CategoryDropdown(
    categories: List<Category>,
    selectedCategoryId: Long?,
    label: String,
    onSelect: (Long) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedName = categories.firstOrNull { it.id == selectedCategoryId }?.name.orEmpty()

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded }
    ) {
        OutlinedTextField(
            value = selectedName,
            onValueChange = {},
            readOnly = true,
            modifier = Modifier
                .menuAnchor()
                .fillMaxWidth(),
            label = { Text(label) },
            placeholder = { Text("Select") },
            trailingIcon = {
                ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
            }
        )

        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            categories.forEach { category ->
                DropdownMenuItem(
                    text = { Text(category.name) },
                    onClick = {
                        expanded = false
                        onSelect(category.id)
                    }
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SplitLineItemRow(
    index: Int,
    item: SplitLineItem,
    categories: List<Category>,
    canRemove: Boolean,
    onAmountChange: (String) -> Unit,
    onCategoryChange: (Long) -> Unit,
    onRemove: () -> Unit
) {
    var expanded by remember(index) { mutableStateOf(false) }
    val selectedCategoryName = categories.firstOrNull { it.id == item.categoryId }?.name.orEmpty()

    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            text = "Item ${index + 1}",
            style = MaterialTheme.typography.titleSmall
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = item.amountText,
                onValueChange = onAmountChange,
                label = { Text("Amount") },
                modifier = Modifier.weight(0.45f),
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                prefix = { Text(CurrencyFormatter.currencySymbol()) }
            )

            ExposedDropdownMenuBox(
                expanded = expanded,
                onExpandedChange = { expanded = !expanded },
                modifier = Modifier.weight(0.45f)
            ) {
                OutlinedTextField(
                    value = selectedCategoryName,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Category") },
                    placeholder = { Text("Select") },
                    trailingIcon = {
                        ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
                    },
                    modifier = Modifier
                        .menuAnchor()
                        .fillMaxWidth()
                )

                ExposedDropdownMenu(
                    expanded = expanded,
                    onDismissRequest = { expanded = false }
                ) {
                    categories.forEach { category ->
                        DropdownMenuItem(
                            text = { Text(category.name) },
                            onClick = {
                                expanded = false
                                onCategoryChange(category.id)
                            }
                        )
                    }
                }
            }

            if (canRemove) {
                IconButton(onClick = onRemove, modifier = Modifier.weight(0.1f)) {
                    Icon(imageVector = Icons.Default.Delete, contentDescription = "Remove item")
                }
            }
        }
    }
}
