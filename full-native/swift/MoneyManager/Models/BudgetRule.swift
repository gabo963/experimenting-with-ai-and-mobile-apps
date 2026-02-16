import Foundation
import SwiftData

@Model
final class BudgetRule {
    var monthlyLimit: Decimal
    var yearMonth: String
    var category: Category?

    init(monthlyLimit: Decimal, yearMonth: String, category: Category? = nil) {
        self.monthlyLimit = monthlyLimit
        self.yearMonth = yearMonth
        self.category = category
    }

    static func yearMonthString(from date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM"
        return formatter.string(from: date)
    }

    static func currentYearMonth() -> String {
        yearMonthString(from: Date())
    }
}
