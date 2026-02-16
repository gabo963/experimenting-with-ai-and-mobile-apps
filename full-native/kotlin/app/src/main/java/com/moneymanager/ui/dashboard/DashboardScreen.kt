package com.moneymanager.ui.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.data.entity.Account
import com.moneymanager.data.entity.AccountType
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.util.CurrencyFormatter
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.absoluteValue

@Composable
fun DashboardScreen(
    onNavigateToAdd: () -> Unit,
    onNavigateToAccount: (Long) -> Unit,
    onNavigateToBudgets: () -> Unit,
    onNavigateToTransaction: (Long) -> Unit
) {
    val viewModel: DashboardViewModel = viewModel()
    val state by viewModel.state.collectAsStateWithLifecycle()
    val recurringMessage by viewModel.recurringMessage.collectAsStateWithLifecycle()
    val dateFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.getDefault())

    Surface(color = MaterialTheme.colorScheme.background) {
        LazyColumn(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item { Spacer(modifier = Modifier.height(8.dp)) }

            if (recurringMessage != null) {
                item {
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.secondaryContainer
                        )
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = recurringMessage.orEmpty(),
                                modifier = Modifier.weight(1f),
                                color = MaterialTheme.colorScheme.onSecondaryContainer,
                                style = MaterialTheme.typography.bodyMedium
                            )
                            TextButton(onClick = viewModel::dismissRecurringMessage) {
                                Text("Dismiss")
                            }
                        }
                    }
                }
            }

            item {
                Card {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp)
                    ) {
                        Text(
                            text = "Net Worth",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        val netWorthColor = if (state.netWorth >= 0L) {
                            Color(0xFF2E7D32)
                        } else {
                            MaterialTheme.colorScheme.error
                        }
                        Text(
                            text = CurrencyFormatter.format(state.netWorth),
                            style = MaterialTheme.typography.headlineLarge,
                            fontWeight = FontWeight.Bold,
                            color = netWorthColor
                        )
                    }
                }
            }

            item {
                Text(
                    text = "Accounts",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.SemiBold
                )
            }

            if (state.accounts.isEmpty()) {
                item {
                    Card {
                        Text(
                            text = "No accounts yet",
                            modifier = Modifier.padding(16.dp),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            } else {
                items(state.accounts, key = { it.id }) { account ->
                    AccountCard(
                        account = account,
                        onClick = { onNavigateToAccount(account.id) }
                    )
                }
            }

            if (state.budgetAlerts.isNotEmpty()) {
                item {
                    Text(
                        text = "Budget Alerts",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                items(state.budgetAlerts, key = { it.categoryName }) { alert ->
                    BudgetAlertCard(
                        alert = alert,
                        onClick = onNavigateToBudgets
                    )
                }
            }

            item {
                Text(
                    text = "Recent Transactions",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.SemiBold
                )
            }

            val transactions = state.recentTransactions.take(5)
            if (transactions.isEmpty()) {
                item {
                    Card {
                        Text(
                            text = "No transactions yet",
                            modifier = Modifier.padding(16.dp),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            } else {
                items(transactions, key = { it.id }) { tx ->
                    TransactionRow(
                        transaction = tx,
                        dateFormatter = dateFormatter,
                        onClick = { onNavigateToTransaction(tx.id) }
                    )
                }
            }

            if (state.isLoading) {
                item {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }
            }

            item {
                Button(
                    onClick = onNavigateToAdd,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Quick Add")
                }
            }

            item { Spacer(modifier = Modifier.height(12.dp)) }
        }
    }
}

@Composable
private fun AccountCard(
    account: Account,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = account.name,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = accountTypeLabel(account.type),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            if (account.type == AccountType.CREDIT_CARD) {
                val owed = account.balanceCents.absoluteValue
                val available = account.creditLimitCents - account.balanceCents
                Text(
                    text = "Balance Owed: ${CurrencyFormatter.format(owed)}",
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.error,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "Available Credit: ${CurrencyFormatter.format(available)}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFF2E7D32)
                )
            } else {
                val balanceColor = if (account.balanceCents >= 0L) {
                    Color(0xFF2E7D32)
                } else {
                    MaterialTheme.colorScheme.error
                }
                Text(
                    text = CurrencyFormatter.format(account.balanceCents),
                    style = MaterialTheme.typography.bodyLarge,
                    color = balanceColor,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

@Composable
private fun BudgetAlertCard(
    alert: BudgetAlert,
    onClick: () -> Unit
) {
    val ratio = if (alert.limitCents <= 0L) 1f else alert.spentCents.toFloat() / alert.limitCents.toFloat()
    val progress = ratio.coerceIn(0f, 1f)
    val progressColor = if (ratio >= 1f) Color(0xFFC62828) else Color(0xFFF9A825)
    val accentColor = parseHexColor(alert.colorHex, progressColor)

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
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
                Text(
                    text = alert.categoryName,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "${(ratio * 100).toInt()}%",
                    style = MaterialTheme.typography.labelLarge,
                    color = progressColor,
                    fontWeight = FontWeight.Bold
                )
            }

            Text(
                text = "${CurrencyFormatter.format(alert.spentCents)} / ${CurrencyFormatter.format(alert.limitCents)}",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            LinearProgressIndicator(
                progress = { progress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .background(MaterialTheme.colorScheme.surfaceVariant),
                color = progressColor,
                trackColor = accentColor.copy(alpha = 0.25f)
            )
        }
    }
}

@Composable
private fun TransactionRow(
    transaction: Transaction,
    dateFormatter: DateTimeFormatter,
    onClick: () -> Unit
) {
    val signedAmount = when (transaction.type) {
        TransactionType.EXPENSE -> -transaction.amountCents.absoluteValue
        TransactionType.INCOME -> transaction.amountCents.absoluteValue
        TransactionType.TRANSFER -> transaction.amountCents
    }
    val amountColor = if (signedAmount >= 0L) Color(0xFF2E7D32) else MaterialTheme.colorScheme.error
    val title = transaction.merchant?.takeIf { it.isNotBlank() }
        ?: transaction.note?.takeIf { it.isNotBlank() }
        ?: "Transaction"

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.bodyLarge,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = transaction.date.format(dateFormatter),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Spacer(modifier = Modifier.width(8.dp))

            Text(
                text = CurrencyFormatter.format(signedAmount),
                style = MaterialTheme.typography.bodyLarge,
                color = amountColor,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

private fun accountTypeLabel(type: AccountType): String {
    return when (type) {
        AccountType.CASH -> "Cash"
        AccountType.DEBIT_CHECKING -> "Checking"
        AccountType.SAVINGS -> "Savings"
        AccountType.CREDIT_CARD -> "Credit Card"
    }
}

private fun parseHexColor(hex: String, fallback: Color): Color {
    return runCatching {
        Color(android.graphics.Color.parseColor(hex))
    }.getOrElse { fallback }
}
