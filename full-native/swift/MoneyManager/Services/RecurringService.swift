import Foundation
import SwiftData

struct RecurringCreationResult {
    let count: Int
    let descriptions: [String]
}

struct RecurringService {

    static func processAllRules(context: ModelContext, currencyCode: String) -> RecurringCreationResult {
        let descriptor = FetchDescriptor<RecurringRule>()
        guard let rules = try? context.fetch(descriptor) else {
            return RecurringCreationResult(count: 0, descriptions: [])
        }

        var totalCreated = 0
        var descriptions: [String] = []

        let today = DateHelper.dateOnly(from: Date())

        for rule in rules {
            guard rule.isActive else { continue }
            guard let account = rule.account, let category = rule.category else { continue }

            if let endDate = rule.endDate, today > endDate { continue }

            let missedDates = calculateMissedDates(rule: rule, upTo: today)

            for date in missedDates {
                if rule.transactionType == .expense {
                    _ = TransactionService.createExpense(
                        context: context,
                        amount: rule.amount,
                        date: date,
                        account: account,
                        lineItems: [(amount: rule.amount, category: category)],
                        merchant: rule.merchant,
                        recurringRuleID: rule.persistentModelID.hashValue.description
                    )
                } else if rule.transactionType == .income {
                    _ = TransactionService.createIncome(
                        context: context,
                        amount: rule.amount,
                        date: date,
                        account: account,
                        category: category,
                        source: rule.merchant,
                        recurringRuleID: rule.persistentModelID.hashValue.description
                    )
                }

                rule.lastProcessedDate = date
                totalCreated += 1

                let formattedAmount = CurrencyHelper.format(rule.amount, currencyCode: currencyCode)
                let formattedDate = DateHelper.displayDate(date)
                let label = rule.merchant.isEmpty ? category.name : rule.merchant
                descriptions.append("\(label) \(formattedAmount) on \(formattedDate)")
            }
        }

        try? context.save()
        return RecurringCreationResult(count: totalCreated, descriptions: descriptions)
    }

    private static func calculateMissedDates(rule: RecurringRule, upTo today: Date) -> [Date] {
        let calendar = DateHelper.calendar
        var dates: [Date] = []

        let startFrom: Date
        if let lastProcessed = rule.lastProcessedDate {
            startFrom = calendar.date(byAdding: .day, value: 1, to: lastProcessed)!
        } else {
            startFrom = rule.startDate
        }

        guard startFrom <= today else { return dates }

        var current = startFrom

        while current <= today {
            if let nextDate = nextOccurrence(rule: rule, onOrAfter: current) {
                if nextDate > today { break }
                if let endDate = rule.endDate, nextDate > endDate { break }

                dates.append(nextDate)
                current = calendar.date(byAdding: .day, value: 1, to: nextDate)!
            } else {
                break
            }

            if dates.count > 365 { break }
        }

        return dates
    }

    private static func nextOccurrence(rule: RecurringRule, onOrAfter date: Date) -> Date? {
        let calendar = DateHelper.calendar

        switch rule.frequency {
        case .weekly:
            let targetWeekday = rule.dayOfRecurrence
            let currentWeekday = calendar.component(.weekday, from: date)
            let isoCurrentDay = ((currentWeekday + 5) % 7) + 1
            var daysToAdd = targetWeekday - isoCurrentDay
            if daysToAdd < 0 { daysToAdd += 7 }
            return calendar.date(byAdding: .day, value: daysToAdd, to: date)

        case .biWeekly:
            guard let first = nextOccurrence(
                rule: RecurringRule(
                    amount: rule.amount,
                    frequency: .weekly,
                    dayOfRecurrence: rule.dayOfRecurrence,
                    startDate: rule.startDate,
                    transactionType: rule.transactionType
                ),
                onOrAfter: date
            ) else { return nil }

            let weeksSinceStart = calendar.dateComponents([.weekOfYear], from: rule.startDate, to: first).weekOfYear ?? 0
            if weeksSinceStart % 2 == 0 {
                return first
            } else {
                return calendar.date(byAdding: .weekOfYear, value: 1, to: first)
            }

        case .monthly:
            let year = calendar.component(.year, from: date)
            let month = calendar.component(.month, from: date)
            let adjustedDay = DateHelper.adjustedDay(rule.dayOfRecurrence, inMonth: month, year: year)

            var components = DateComponents()
            components.year = year
            components.month = month
            components.day = adjustedDay

            guard let candidate = calendar.date(from: components) else { return nil }

            if candidate >= date {
                return candidate
            }

            let nextMonth = month == 12 ? 1 : month + 1
            let nextYear = month == 12 ? year + 1 : year
            let nextAdjustedDay = DateHelper.adjustedDay(rule.dayOfRecurrence, inMonth: nextMonth, year: nextYear)

            var nextComponents = DateComponents()
            nextComponents.year = nextYear
            nextComponents.month = nextMonth
            nextComponents.day = nextAdjustedDay

            return calendar.date(from: nextComponents)
        }
    }
}
