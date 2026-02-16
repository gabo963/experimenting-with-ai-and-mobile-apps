package com.moneymanager.ui.transactions

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.SwipeToDismissBox
import androidx.compose.material3.SwipeToDismissBoxValue
import androidx.compose.material3.Text
import androidx.compose.material3.rememberSwipeToDismissBoxState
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.MoneyManagerApp
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.util.CurrencyFormatter
import java.time.format.DateTimeFormatter
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TransactionListScreen(onNavigateToEdit: (Long) -> Unit) {
    val viewModel: TransactionListViewModel = viewModel()
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = androidx.compose.ui.platform.LocalContext.current
    val app = remember(context) { context.applicationContext as MoneyManagerApp }
    val categoryById = remember(state.categories) { state.categories.associateBy { it.id } }
    val accountById = remember(state.accounts) { state.accounts.associateBy { it.id } }
    val dateFormatter = remember { DateTimeFormatter.ofPattern("EEE, MMM d", Locale.getDefault()) }

    var transactionCategoryIds by remember { mutableStateOf<Map<Long, Long?>>(emptyMap()) }

    LaunchedEffect(state.transactions) {
        val map = mutableMapOf<Long, Long?>()
        val dao = app.database.transactionDao()
        state.transactions.forEach { tx ->
            val categoryId = dao.getLineItemsForTransaction(tx.id).firstOrNull()?.categoryId
            map[tx.id] = categoryId
        }
        transactionCategoryIds = map
    }

    val groupedTransactions = remember(state.transactions) {
        state.transactions
            .groupBy { it.date }
            .toList()
            .sortedByDescending { it.first }
    }

    Surface(color = MaterialTheme.colorScheme.background) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp)
        ) {
            Spacer(modifier = Modifier.height(12.dp))

            OutlinedTextField(
                value = state.searchQuery,
                onValueChange = viewModel::setSearchQuery,
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                label = { Text("Search transactions") }
            )

            Spacer(modifier = Modifier.height(12.dp))

            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(dateFilters, key = { it.name }) { filter ->
                    FilterChip(
                        selected = state.dateFilter == filter,
                        onClick = { viewModel.setDateFilter(filter) },
                        label = { Text(dateFilterLabel(filter)) }
                    )
                }
                items(typeFilters, key = { it.name }) { type ->
                    FilterChip(
                        selected = state.selectedTypes.contains(type),
                        onClick = { viewModel.toggleTypeFilter(type) },
                        label = { Text(typeLabel(type)) }
                    )
                }
            }

            if (state.isLoading) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 24.dp),
                    horizontalArrangement = Arrangement.Center
                ) {
                    CircularProgressIndicator()
                }
            }

            if (!state.isLoading && state.transactions.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No transactions match your filters",
                        style = MaterialTheme.typography.bodyLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(top = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    groupedTransactions.forEach { (date, transactions) ->
                        item(key = "header-$date") {
                            Text(
                                text = date.format(dateFormatter),
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(top = 8.dp, bottom = 4.dp)
                            )
                        }

                        items(transactions, key = { it.id }) { tx ->
                            val category = categoryById[transactionCategoryIds[tx.id]]
                            val accountName = when (tx.type) {
                                TransactionType.TRANSFER -> {
                                    val from = accountById[tx.accountId]?.name ?: "Unknown"
                                    val to = tx.toAccountId?.let { accountById[it]?.name } ?: "Unknown"
                                    "$from -> $to"
                                }
                                else -> accountById[tx.accountId]?.name ?: "Unknown"
                            }
                            val subtitle = tx.merchant?.takeIf { it.isNotBlank() }
                                ?: tx.note?.takeIf { it.isNotBlank() }
                                ?: "Transaction"

                            TransactionRow(
                                transaction = tx,
                                subtitle = subtitle,
                                accountName = accountName,
                                dateText = tx.date.format(dateFormatter),
                                categoryColor = category?.let { parseColor(it.colorHex) } ?: MaterialTheme.colorScheme.outline,
                                amountColor = amountColor(tx.type),
                                onClick = { onNavigateToEdit(tx.id) },
                                onDelete = { viewModel.deleteTransaction(tx) }
                            )
                        }
                    }
                    item { Spacer(modifier = Modifier.height(12.dp)) }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TransactionRow(
    transaction: Transaction,
    subtitle: String,
    accountName: String,
    dateText: String,
    categoryColor: Color,
    amountColor: Color,
    onClick: () -> Unit,
    onDelete: () -> Unit
) {
    val dismissState = rememberSwipeToDismissBoxState(
        confirmValueChange = { value ->
            if (value == SwipeToDismissBoxValue.EndToStart) {
                onDelete()
                true
            } else {
                false
            }
        }
    )

    SwipeToDismissBox(
        state = dismissState,
        backgroundContent = {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.errorContainer)
                    .padding(horizontal = 16.dp),
                contentAlignment = Alignment.CenterEnd
            ) {
                Text(
                    text = "Delete",
                    color = MaterialTheme.colorScheme.onErrorContainer,
                    fontWeight = FontWeight.SemiBold
                )
            }
        },
        enableDismissFromStartToEnd = false,
        enableDismissFromEndToStart = true
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(onClick = onClick),
            tonalElevation = 1.dp,
            shape = MaterialTheme.shapes.medium
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .background(categoryColor, CircleShape)
                )

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodyLarge,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "$accountName • $dateText",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Spacer(modifier = Modifier.width(10.dp))

                Text(
                    text = CurrencyFormatter.format(transaction.amountCents),
                    style = MaterialTheme.typography.bodyLarge,
                    color = amountColor,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

private val dateFilters = listOf(
    DateFilter.THIS_MONTH,
    DateFilter.LAST_MONTH,
    DateFilter.LAST_3_MONTHS,
    DateFilter.CUSTOM
)

private val typeFilters = listOf(
    TransactionType.EXPENSE,
    TransactionType.INCOME,
    TransactionType.TRANSFER
)

private fun dateFilterLabel(filter: DateFilter): String {
    return when (filter) {
        DateFilter.THIS_MONTH -> "This Month"
        DateFilter.LAST_MONTH -> "Last Month"
        DateFilter.LAST_3_MONTHS -> "Last 3 Months"
        DateFilter.CUSTOM -> "Custom"
    }
}

private fun typeLabel(type: TransactionType): String {
    return when (type) {
        TransactionType.EXPENSE -> "Expense"
        TransactionType.INCOME -> "Income"
        TransactionType.TRANSFER -> "Transfer"
    }
}

private fun amountColor(type: TransactionType): Color {
    return when (type) {
        TransactionType.INCOME -> Color(0xFF2E7D32)
        TransactionType.EXPENSE -> Color(0xFFC62828)
        TransactionType.TRANSFER -> Color(0xFF1565C0)
    }
}

private fun parseColor(hex: String): Color {
    return runCatching {
        Color(android.graphics.Color.parseColor(hex))
    }.getOrElse {
        Color(0xFF9E9E9E)
    }
}
