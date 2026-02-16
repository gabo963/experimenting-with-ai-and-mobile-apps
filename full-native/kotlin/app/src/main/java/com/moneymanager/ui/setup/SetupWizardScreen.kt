package com.moneymanager.ui.setup

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.data.entity.AccountType
import com.moneymanager.data.entity.RecurringFrequency

private data class CurrencyOption(val code: String, val symbol: String)

private data class CategoryOption(val id: Long, val name: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SetupWizardScreen(onSetupComplete: () -> Unit) {
    val viewModel: SetupViewModel = viewModel()
    val state by viewModel.state.collectAsStateWithLifecycle()

    LaunchedEffect(state.isComplete) {
        if (state.isComplete) {
            onSetupComplete()
        }
    }

    val currencies = remember {
        listOf(
            CurrencyOption("USD", "$"),
            CurrencyOption("EUR", "€"),
            CurrencyOption("GBP", "£"),
            CurrencyOption("CAD", "C$"),
            CurrencyOption("AUD", "A$"),
            CurrencyOption("JPY", "¥"),
            CurrencyOption("CHF", "CHF"),
            CurrencyOption("CNY", "¥"),
            CurrencyOption("INR", "₹"),
            CurrencyOption("BRL", "R$"),
            CurrencyOption("MXN", "$"),
            CurrencyOption("KRW", "₩")
        )
    }

    val categories = remember {
        listOf(
            CategoryOption(1L, "Salary"),
            CategoryOption(2L, "Freelance"),
            CategoryOption(3L, "Gift"),
            CategoryOption(4L, "Refund"),
            CategoryOption(5L, "Investment"),
            CategoryOption(6L, "Other")
        )
    }

    val accountTypeOptions = remember {
        listOf(
            AccountType.CASH to "Cash",
            AccountType.DEBIT_CHECKING to "Debit-Checking",
            AccountType.SAVINGS to "Savings",
            AccountType.CREDIT_CARD to "Credit Card"
        )
    }

    val frequencyOptions = remember {
        listOf(
            RecurringFrequency.WEEKLY to "Weekly",
            RecurringFrequency.BI_WEEKLY to "Bi-Weekly",
            RecurringFrequency.MONTHLY to "Monthly"
        )
    }

    val selectedCurrencyText = remember(state.currencyCode, currencies) {
        currencies.firstOrNull { it.code == state.currencyCode }?.let { "${it.code} - ${it.symbol}" } ?: ""
    }

    var currencyExpanded by remember { mutableStateOf(false) }
    var currencyQuery by rememberSaveable { mutableStateOf("") }

    LaunchedEffect(selectedCurrencyText) {
        if (selectedCurrencyText.isNotEmpty() && currencyQuery.isEmpty()) {
            currencyQuery = selectedCurrencyText
        }
    }

    val filteredCurrencies = remember(currencyQuery, currencies) {
        val q = currencyQuery.trim()
        if (q.isBlank()) {
            currencies
        } else {
            currencies.filter {
                it.code.contains(q, ignoreCase = true) ||
                    it.symbol.contains(q, ignoreCase = true) ||
                    "${it.code} - ${it.symbol}".contains(q, ignoreCase = true)
            }
        }
    }

    var accountTypeExpanded by remember { mutableStateOf(false) }
    var categoryExpanded by remember { mutableStateOf(false) }
    var frequencyExpanded by remember { mutableStateOf(false) }
    var destinationAccountExpanded by remember { mutableStateOf(false) }

    val currentAccountTypeLabel = accountTypeOptions.firstOrNull { it.first == state.accountType }?.second ?: "Cash"
    val currentFrequencyLabel = frequencyOptions.firstOrNull { it.first == state.recurringFrequency }?.second ?: "Monthly"
    val currentCategoryLabel = categories.firstOrNull { it.id == state.recurringCategoryId }?.name ?: "Salary"
    val destinationAccountLabel = state.accountName.ifBlank { "First Account" }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Setup Wizard",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.SemiBold
        )

        StepProgressIndicator(currentStep = state.currentStep, totalSteps = 3)

        when (state.currentStep) {
            0 -> {
                Text(
                    text = "Select your currency. This cannot be changed later.",
                    style = MaterialTheme.typography.bodyLarge
                )

                ExposedDropdownMenuBox(
                    expanded = currencyExpanded,
                    onExpandedChange = { currencyExpanded = !currencyExpanded }
                ) {
                    OutlinedTextField(
                        value = currencyQuery,
                        onValueChange = {
                            currencyQuery = it
                            currencyExpanded = true
                        },
                        label = { Text("Currency") },
                        placeholder = { Text("Search currency code or symbol") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = currencyExpanded)
                        },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )

                    ExposedDropdownMenu(
                        expanded = currencyExpanded,
                        onDismissRequest = { currencyExpanded = false }
                    ) {
                        filteredCurrencies.forEach { option ->
                            val text = "${option.code} - ${option.symbol}"
                            DropdownMenuItem(
                                text = { Text(text) },
                                onClick = {
                                    currencyQuery = text
                                    viewModel.setCurrency(option.code)
                                    currencyExpanded = false
                                }
                            )
                        }
                    }
                }

                state.error?.let {
                    Text(
                        text = it,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall
                    )
                }

                Button(
                    onClick = { viewModel.completeCurrencyStep() },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Continue")
                }
            }

            1 -> {
                Text(
                    text = "Create your first account to start tracking money.",
                    style = MaterialTheme.typography.bodyLarge
                )

                OutlinedTextField(
                    value = state.accountName,
                    onValueChange = viewModel::setAccountName,
                    label = { Text("Account Name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                ExposedDropdownMenuBox(
                    expanded = accountTypeExpanded,
                    onExpandedChange = { accountTypeExpanded = !accountTypeExpanded }
                ) {
                    OutlinedTextField(
                        value = currentAccountTypeLabel,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Type") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = accountTypeExpanded)
                        },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )

                    ExposedDropdownMenu(
                        expanded = accountTypeExpanded,
                        onDismissRequest = { accountTypeExpanded = false }
                    ) {
                        accountTypeOptions.forEach { (type, label) ->
                            DropdownMenuItem(
                                text = { Text(label) },
                                onClick = {
                                    viewModel.setAccountType(type)
                                    accountTypeExpanded = false
                                }
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = state.openingBalance,
                    onValueChange = viewModel::setOpeningBalance,
                    label = { Text("Opening Balance") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                if (state.accountType == AccountType.CREDIT_CARD) {
                    OutlinedTextField(
                        value = state.creditLimit,
                        onValueChange = viewModel::setCreditLimit,
                        label = { Text("Credit Limit") },
                        keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                }

                state.error?.let {
                    Text(
                        text = it,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall
                    )
                }

                Button(
                    onClick = { viewModel.completeAccountStep() },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Continue")
                }
            }

            else -> {
                Text(
                    text = "Do you have regular income like a paycheck? Set it up now or skip.",
                    style = MaterialTheme.typography.bodyLarge
                )

                OutlinedTextField(
                    value = state.recurringAmount,
                    onValueChange = viewModel::setRecurringAmount,
                    label = { Text("Amount") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                ExposedDropdownMenuBox(
                    expanded = destinationAccountExpanded,
                    onExpandedChange = { destinationAccountExpanded = !destinationAccountExpanded }
                ) {
                    OutlinedTextField(
                        value = destinationAccountLabel,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Destination Account") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = destinationAccountExpanded)
                        },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )

                    ExposedDropdownMenu(
                        expanded = destinationAccountExpanded,
                        onDismissRequest = { destinationAccountExpanded = false }
                    ) {
                        DropdownMenuItem(
                            text = { Text(destinationAccountLabel) },
                            onClick = { destinationAccountExpanded = false }
                        )
                    }
                }

                ExposedDropdownMenuBox(
                    expanded = categoryExpanded,
                    onExpandedChange = { categoryExpanded = !categoryExpanded }
                ) {
                    OutlinedTextField(
                        value = currentCategoryLabel,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Category") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = categoryExpanded)
                        },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )

                    ExposedDropdownMenu(
                        expanded = categoryExpanded,
                        onDismissRequest = { categoryExpanded = false }
                    ) {
                        categories.forEach { category ->
                            DropdownMenuItem(
                                text = { Text(category.name) },
                                onClick = {
                                    viewModel.setRecurringCategoryId(category.id)
                                    categoryExpanded = false
                                }
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = state.recurringSource,
                    onValueChange = viewModel::setRecurringSource,
                    label = { Text("Source") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                ExposedDropdownMenuBox(
                    expanded = frequencyExpanded,
                    onExpandedChange = { frequencyExpanded = !frequencyExpanded }
                ) {
                    OutlinedTextField(
                        value = currentFrequencyLabel,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Frequency") },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = frequencyExpanded)
                        },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )

                    ExposedDropdownMenu(
                        expanded = frequencyExpanded,
                        onDismissRequest = { frequencyExpanded = false }
                    ) {
                        frequencyOptions.forEach { (frequency, label) ->
                            DropdownMenuItem(
                                text = { Text(label) },
                                onClick = {
                                    viewModel.setRecurringFrequency(frequency)
                                    frequencyExpanded = false
                                }
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = state.recurringDay.toString(),
                    onValueChange = { value ->
                        val day = value.filter { it.isDigit() }.toIntOrNull()
                        if (day != null) {
                            viewModel.setRecurringDay(day)
                        }
                    },
                    label = { Text("Day of recurrence") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                state.error?.let {
                    Text(
                        text = it,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Button(
                        onClick = { viewModel.saveRecurringIncome() },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("Save")
                    }
                    Button(
                        onClick = { viewModel.skipRecurringAndFinish() },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("Skip for now")
                    }
                }
            }
        }
    }
}

@Composable
private fun StepProgressIndicator(currentStep: Int, totalSteps: Int) {
    val safeStep = currentStep.coerceIn(0, totalSteps - 1)
    val progress = (safeStep + 1) / totalSteps.toFloat()

    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        LinearProgressIndicator(
            progress = { progress },
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            repeat(totalSteps) { index ->
                val isActive = index <= safeStep
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .background(
                                color = if (isActive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                shape = CircleShape
                            )
                    )
                    Text(
                        text = "Step ${index + 1}",
                        style = MaterialTheme.typography.labelMedium,
                        color = if (isActive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        fontWeight = if (index == safeStep) FontWeight.Bold else FontWeight.Normal
                    )
                }
            }
        }
    }
}
