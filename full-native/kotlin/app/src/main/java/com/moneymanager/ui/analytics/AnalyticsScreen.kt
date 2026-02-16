package com.moneymanager.ui.analytics

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.TrendingDown
import androidx.compose.material.icons.filled.TrendingFlat
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.moneymanager.data.entity.*
import com.moneymanager.util.CurrencyFormatter
import kotlin.math.abs
import kotlin.math.max

@Composable
fun AnalyticsScreen() {
    val viewModel: AnalyticsViewModel = viewModel()
    val state by viewModel.state.collectAsStateWithLifecycle()

    Scaffold { paddingValues ->
        if (state.isLoading) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(horizontal = 16.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Spacer(modifier = Modifier.height(6.dp))
                SpendingByCategorySection(
                    state = state,
                    onPeriodChange = viewModel::setTimePeriod
                )
                IncomeExpenseSection(state = state)
                SpendingTrendsSection(
                    state = state,
                    onGranularityChange = viewModel::setTrendGranularity
                )
                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }
}

@Composable
private fun SpendingByCategorySection(
    state: AnalyticsState,
    onPeriodChange: (TimePeriod) -> Unit
) {
    Surface(
        tonalElevation = 2.dp,
        shape = MaterialTheme.shapes.large,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Spending by Category",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                TimePeriod.entries.forEach { period ->
                    FilterChip(
                        selected = state.timePeriod == period,
                        onClick = { onPeriodChange(period) },
                        label = { Text(period.label) }
                    )
                }
            }

            if (state.spendingByCategory.isEmpty()) {
                Text(
                    text = "No spending for selected period",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                val maxAmount = state.spendingByCategory.maxOf { it.amountCents }.coerceAtLeast(1L)
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    state.spendingByCategory.forEach { item ->
                        val barColor = parseHexColor(item.category.colorHex, MaterialTheme.colorScheme.primary)
                        val ratio = item.amountCents.toFloat() / maxAmount.toFloat()
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        modifier = Modifier
                                            .size(10.dp)
                                            .background(barColor, CircleShape)
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(item.category.name)
                                }
                                Text(
                                    text = "${CurrencyFormatter.format(item.amountCents)} (${String.format("%.1f", item.percentage)}%)",
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    style = MaterialTheme.typography.bodySmall
                                )
                            }
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(14.dp)
                                    .background(MaterialTheme.colorScheme.surfaceVariant, MaterialTheme.shapes.small)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth(ratio)
                                        .height(14.dp)
                                        .background(barColor, MaterialTheme.shapes.small)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun IncomeExpenseSection(state: AnalyticsState) {
    Surface(
        tonalElevation = 2.dp,
        shape = MaterialTheme.shapes.large,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Income vs Expenses",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )

            if (state.monthlyIncomeExpense.isEmpty()) {
                Text(
                    text = "No monthly data",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                val maxAmount = state.monthlyIncomeExpense.maxOf {
                    max(it.incomeCents, it.expenseCents)
                }.coerceAtLeast(1L)

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    state.monthlyIncomeExpense.forEach { month ->
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier.height(120.dp),
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                verticalAlignment = Alignment.Bottom
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(12.dp)
                                        .height(((month.incomeCents.toFloat() / maxAmount.toFloat()) * 110f).dp)
                                        .background(Color(0xFF2E7D32), MaterialTheme.shapes.small)
                                )
                                Box(
                                    modifier = Modifier
                                        .width(12.dp)
                                        .height(((month.expenseCents.toFloat() / maxAmount.toFloat()) * 110f).dp)
                                        .background(Color(0xFFC62828), MaterialTheme.shapes.small)
                                )
                            }

                            Text(
                                text = month.month.month.name.take(3),
                                style = MaterialTheme.typography.labelSmall
                            )
                            Text(
                                text = "Net ${CurrencyFormatter.format(month.netCents)}",
                                style = MaterialTheme.typography.labelSmall,
                                textAlign = TextAlign.Center,
                                color = if (month.netCents >= 0L) Color(0xFF2E7D32) else Color(0xFFC62828)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SpendingTrendsSection(
    state: AnalyticsState,
    onGranularityChange: (TrendGranularity) -> Unit
) {
    Surface(
        tonalElevation = 2.dp,
        shape = MaterialTheme.shapes.large,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Spending Trends",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TrendGranularity.entries.forEach { granularity ->
                    FilterChip(
                        selected = state.trendGranularity == granularity,
                        onClick = { onGranularityChange(granularity) },
                        label = { Text(if (granularity == TrendGranularity.WEEKLY) "Weekly" else "Monthly") }
                    )
                }
            }

            if (state.spendingTrend.size < 2) {
                Text(
                    text = "Not enough trend data",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                TrendLineChart(points = state.spendingTrend)
            }

            val trendLabel = when (state.trendDirection) {
                TrendDirection.UP -> "Up"
                TrendDirection.DOWN -> "Down"
                TrendDirection.STABLE -> "Stable"
            }
            val trendIcon = when (state.trendDirection) {
                TrendDirection.UP -> Icons.Default.TrendingUp
                TrendDirection.DOWN -> Icons.Default.TrendingDown
                TrendDirection.STABLE -> Icons.Default.TrendingFlat
            }
            val trendColor = when (state.trendDirection) {
                TrendDirection.UP -> Color(0xFFC62828)
                TrendDirection.DOWN -> Color(0xFF2E7D32)
                TrendDirection.STABLE -> MaterialTheme.colorScheme.onSurfaceVariant
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = trendIcon,
                    contentDescription = trendLabel,
                    tint = trendColor
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "This month: ${CurrencyFormatter.format(state.currentPeriodTotal)}. Last month: ${CurrencyFormatter.format(state.previousPeriodTotal)}. $trendLabel ${String.format("%.1f", abs(state.changePercent))}%",
                    color = trendColor,
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    }
}

@Composable
private fun TrendLineChart(points: List<SpendingTrendPoint>) {
    val maxValue = remember(points) { points.maxOf { it.amountCents }.coerceAtLeast(1L) }
    val primaryColor = MaterialTheme.colorScheme.primary
    val surfaceColor = MaterialTheme.colorScheme.surface
    val axisColor = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f)

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(170.dp)
    ) {
        val leftPadding = 12.dp.toPx()
        val rightPadding = 12.dp.toPx()
        val topPadding = 10.dp.toPx()
        val bottomPadding = 18.dp.toPx()
        val chartWidth = size.width - leftPadding - rightPadding
        val chartHeight = size.height - topPadding - bottomPadding
        val stepX = if (points.size > 1) chartWidth / (points.size - 1) else 0f

        val pointOffsets = points.mapIndexed { index, point ->
            val x = leftPadding + (index * stepX)
            val normalized = point.amountCents.toFloat() / maxValue.toFloat()
            val y = topPadding + ((1f - normalized) * chartHeight)
            Offset(x, y)
        }

        for (i in 0 until pointOffsets.lastIndex) {
            drawLine(
                color = primaryColor,
                start = pointOffsets[i],
                end = pointOffsets[i + 1],
                strokeWidth = 3.dp.toPx(),
                cap = StrokeCap.Round
            )
        }

        pointOffsets.forEach {
            drawCircle(
                color = primaryColor,
                radius = 4.dp.toPx(),
                center = it
            )
            drawCircle(
                color = surfaceColor,
                radius = 2.dp.toPx(),
                center = it
            )
        }

        drawLine(
            color = axisColor,
            start = Offset(leftPadding, size.height - bottomPadding),
            end = Offset(size.width - rightPadding, size.height - bottomPadding),
            strokeWidth = 1.dp.toPx(),
            cap = StrokeCap.Round
        )
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        points.forEach { point ->
            Text(
                text = point.label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

private fun parseHexColor(hex: String, fallback: Color): Color {
    return runCatching {
        Color(android.graphics.Color.parseColor(hex))
    }.getOrElse { fallback }
}
