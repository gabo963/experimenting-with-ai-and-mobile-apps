package com.moneymanager.ui.accounts

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.data.entity.*
import com.moneymanager.util.CurrencyFormatter
import kotlin.math.absoluteValue

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountsScreen(onNavigateBack: () -> Unit) {
    val viewModel: AccountsViewModel = viewModel()
    val accounts by viewModel.accounts.collectAsStateWithLifecycle()
    val formState by viewModel.formState.collectAsStateWithLifecycle()
    val closeError by viewModel.closeError.collectAsStateWithLifecycle()

    val snackbarHostState = remember { SnackbarHostState() }
    var showForm by remember { mutableStateOf(false) }

    LaunchedEffect(closeError) {
        val message = closeError ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(message)
        viewModel.dismissCloseError()
    }

    val activeAccounts = remember(accounts) { accounts.filter { it.status == AccountStatus.ACTIVE } }
    val closedAccounts = remember(accounts) { accounts.filter { it.status == AccountStatus.CLOSED } }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Accounts") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        },
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
        floatingActionButton = {
            FloatingActionButton(
                onClick = {
                    viewModel.resetForm()
                    showForm = true
                }
            ) {
                Icon(Icons.Filled.Add, contentDescription = "Add account")
            }
        }
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item { Spacer(modifier = Modifier.height(4.dp)) }

            item {
                Text(
                    text = "Active Accounts",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }

            if (activeAccounts.isEmpty()) {
                item {
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Text(
                            text = "No active accounts yet",
                            modifier = Modifier.padding(16.dp),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            } else {
                items(activeAccounts, key = { it.id }) { account ->
                    AccountCard(
                        account = account,
                        isClosed = false,
                        onEdit = {
                            viewModel.loadAccountForEdit(account)
                            showForm = true
                        },
                        onClose = { viewModel.closeAccount(account.id) }
                    )
                }
            }

            if (closedAccounts.isNotEmpty()) {
                item {
                    Spacer(modifier = Modifier.height(8.dp))
                }

                item {
                    Text(
                        text = "Closed Accounts",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                items(closedAccounts, key = { it.id }) { account ->
                    AccountCard(
                        account = account,
                        isClosed = true,
                        onEdit = {
                            viewModel.loadAccountForEdit(account)
                            showForm = true
                        },
                        onClose = {}
                    )
                }
            }

            item { Spacer(modifier = Modifier.height(80.dp)) }
        }
    }

    if (showForm) {
        AccountFormDialog(
            formState = formState,
            onNameChange = viewModel::setFormName,
            onTypeChange = viewModel::setFormType,
            onBalanceChange = viewModel::setFormBalance,
            onCreditLimitChange = viewModel::setFormCreditLimit,
            onDismiss = {
                viewModel.resetForm()
                showForm = false
            },
            onSave = {
                viewModel.saveAccount()
                if (formState.error == null) {
                    showForm = false
                }
            }
        )
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun AccountCard(
    account: Account,
    isClosed: Boolean,
    onEdit: () -> Unit,
    onClose: () -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    val titleColor = if (isClosed) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface
    val bodyAlpha = if (isClosed) 0.55f else 1f
    val cardColors = if (isClosed) {
        CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f))
    } else {
        CardDefaults.cardColors()
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .combinedClickable(onClick = {}, onLongClick = { expanded = true }),
        colors = cardColors
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = account.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = titleColor,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = accountTypeLabel(account.type),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = bodyAlpha)
                    )
                }

                Box {
                    IconButton(onClick = { expanded = true }) {
                        Icon(Icons.Filled.MoreVert, contentDescription = "Account options")
                    }
                    DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                        DropdownMenuItem(
                            text = { Text("Edit") },
                            onClick = {
                                expanded = false
                                onEdit()
                            }
                        )
                        if (!isClosed) {
                            DropdownMenuItem(
                                text = { Text("Close") },
                                onClick = {
                                    expanded = false
                                    onClose()
                                }
                            )
                        }
                    }
                }
            }

            if (account.type == AccountType.CREDIT_CARD) {
                val owed = account.balanceCents.absoluteValue
                val available = account.creditLimitCents - account.balanceCents
                Text(
                    text = "Balance: ${CurrencyFormatter.format(owed)}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error.copy(alpha = bodyAlpha),
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "Credit Limit: ${CurrencyFormatter.format(account.creditLimitCents)}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = bodyAlpha)
                )
                Text(
                    text = "Available Credit: ${CurrencyFormatter.format(available)}",
                    style = MaterialTheme.typography.bodySmall,
                    color = if (available >= 0L) Color(0xFF2E7D32).copy(alpha = bodyAlpha) else MaterialTheme.colorScheme.error.copy(alpha = bodyAlpha)
                )
            } else {
                Text(
                    text = CurrencyFormatter.format(account.balanceCents),
                    style = MaterialTheme.typography.bodyLarge,
                    color = if (account.balanceCents >= 0L) Color(0xFF2E7D32).copy(alpha = bodyAlpha) else MaterialTheme.colorScheme.error.copy(alpha = bodyAlpha),
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AccountFormDialog(
    formState: AccountFormState,
    onNameChange: (String) -> Unit,
    onTypeChange: (AccountType) -> Unit,
    onBalanceChange: (String) -> Unit,
    onCreditLimitChange: (String) -> Unit,
    onDismiss: () -> Unit,
    onSave: () -> Unit
) {
    var typeMenuExpanded by remember { mutableStateOf(false) }
    val isNew = formState.editingId == null

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (isNew) "Add Account" else "Edit Account") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = formState.name,
                    onValueChange = onNameChange,
                    label = { Text("Name") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                if (isNew) {
                    ExposedDropdownMenuBox(
                        expanded = typeMenuExpanded,
                        onExpandedChange = { typeMenuExpanded = !typeMenuExpanded }
                    ) {
                        OutlinedTextField(
                            value = accountTypeLabel(formState.type),
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Type") },
                            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = typeMenuExpanded) },
                            modifier = Modifier
                                .menuAnchor()
                                .fillMaxWidth()
                        )
                        ExposedDropdownMenu(
                            expanded = typeMenuExpanded,
                            onDismissRequest = { typeMenuExpanded = false }
                        ) {
                            AccountType.entries.forEach { type ->
                                DropdownMenuItem(
                                    text = { Text(accountTypeLabel(type)) },
                                    onClick = {
                                        onTypeChange(type)
                                        typeMenuExpanded = false
                                    }
                                )
                            }
                        }
                    }
                }

                if (isNew) {
                    OutlinedTextField(
                        value = formState.openingBalance,
                        onValueChange = onBalanceChange,
                        label = { Text("Opening Balance") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions.Default,
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                if (formState.type == AccountType.CREDIT_CARD) {
                    OutlinedTextField(
                        value = formState.creditLimit,
                        onValueChange = onCreditLimitChange,
                        label = { Text("Credit Limit") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions.Default,
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                formState.error?.let {
                    Text(text = it, color = MaterialTheme.colorScheme.error)
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onSave) {
                Text("Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

private fun accountTypeLabel(type: AccountType): String {
    return when (type) {
        AccountType.CASH -> "Cash"
        AccountType.DEBIT_CHECKING -> "Checking"
        AccountType.SAVINGS -> "Savings"
        AccountType.CREDIT_CARD -> "Credit Card"
    }
}
