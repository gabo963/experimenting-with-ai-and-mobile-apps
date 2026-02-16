package com.moneymanager.util

import com.moneymanager.data.entity.RecurringFrequency
import com.moneymanager.data.entity.RecurringRule
import com.moneymanager.data.entity.Transaction
import com.moneymanager.data.entity.TransactionLineItem
import com.moneymanager.data.entity.TransactionType
import com.moneymanager.data.repository.RecurringRuleRepository
import com.moneymanager.data.repository.TransactionRepository
import java.time.LocalDate
import java.time.YearMonth
import java.time.temporal.ChronoUnit

data class CreatedRecurringTransaction(
    val ruleMerchant: String?,
    val amountCents: Long,
    val date: LocalDate
)

class RecurringRuleProcessor(
    private val recurringRuleRepository: RecurringRuleRepository,
    private val transactionRepository: TransactionRepository
) {

    suspend fun processAllRules(today: LocalDate = LocalDate.now()): List<CreatedRecurringTransaction> {
        val activeRules = recurringRuleRepository.getActiveRules()
        val created = mutableListOf<CreatedRecurringTransaction>()

        for (rule in activeRules) {
            if (rule.endDate != null && today.isAfter(rule.endDate)) continue

            val dates = computeMissedDates(rule, today)
            for (date in dates) {
                val transaction = Transaction(
                    amountCents = rule.amountCents,
                    date = date,
                    type = rule.type,
                    merchant = rule.merchant,
                    accountId = rule.accountId,
                    recurringRuleId = rule.id
                )
                val lineItem = TransactionLineItem(
                    transactionId = 0,
                    amountCents = rule.amountCents,
                    categoryId = rule.categoryId
                )
                transactionRepository.createWithLineItems(transaction, listOf(lineItem))
                recurringRuleRepository.updateLastProcessedDate(rule.id, date)

                created.add(
                    CreatedRecurringTransaction(
                        ruleMerchant = rule.merchant,
                        amountCents = rule.amountCents,
                        date = date
                    )
                )
            }
        }

        return created
    }

    private fun computeMissedDates(rule: RecurringRule, today: LocalDate): List<LocalDate> {
        val startFrom = if (rule.lastProcessedDate != null) {
            rule.lastProcessedDate.plusDays(1)
        } else {
            rule.startDate
        }

        if (startFrom.isAfter(today)) return emptyList()

        val dates = mutableListOf<LocalDate>()
        var candidate = computeFirstOccurrence(rule, startFrom)

        while (candidate != null && !candidate.isAfter(today)) {
            if (rule.endDate == null || !candidate.isAfter(rule.endDate)) {
                if (!candidate.isBefore(startFrom)) {
                    dates.add(candidate)
                }
            }
            candidate = computeNextOccurrence(rule, candidate)
        }

        return dates
    }

    private fun computeFirstOccurrence(rule: RecurringRule, from: LocalDate): LocalDate? {
        return when (rule.frequency) {
            RecurringFrequency.MONTHLY -> {
                val ym = YearMonth.of(from.year, from.month)
                val dayInMonth = minOf(rule.dayOfRecurrence, ym.lengthOfMonth())
                val candidate = ym.atDay(dayInMonth)
                if (candidate.isBefore(from)) {
                    val nextYm = ym.plusMonths(1)
                    val nextDay = minOf(rule.dayOfRecurrence, nextYm.lengthOfMonth())
                    nextYm.atDay(nextDay)
                } else {
                    candidate
                }
            }
            RecurringFrequency.WEEKLY -> {
                val targetDow = rule.dayOfRecurrence
                val currentDow = from.dayOfWeek.value
                val daysUntil = ((targetDow - currentDow) % 7 + 7) % 7
                from.plusDays(daysUntil.toLong())
            }
            RecurringFrequency.BI_WEEKLY -> {
                val targetDow = rule.dayOfRecurrence
                val currentDow = from.dayOfWeek.value
                val daysUntil = ((targetDow - currentDow) % 7 + 7) % 7
                val firstCandidate = from.plusDays(daysUntil.toLong())

                val weeksSinceStart = ChronoUnit.WEEKS.between(rule.startDate, firstCandidate)
                if (weeksSinceStart % 2 == 0L) {
                    firstCandidate
                } else {
                    firstCandidate.plusWeeks(1)
                }
            }
        }
    }

    private fun computeNextOccurrence(rule: RecurringRule, current: LocalDate): LocalDate? {
        return when (rule.frequency) {
            RecurringFrequency.MONTHLY -> {
                val nextYm = YearMonth.of(current.year, current.month).plusMonths(1)
                val dayInMonth = minOf(rule.dayOfRecurrence, nextYm.lengthOfMonth())
                nextYm.atDay(dayInMonth)
            }
            RecurringFrequency.WEEKLY -> current.plusWeeks(1)
            RecurringFrequency.BI_WEEKLY -> current.plusWeeks(2)
        }
    }
}
