import Foundation
import SwiftData

enum RecurringFrequency: String, Codable, CaseIterable {
    case weekly
    case biWeekly = "bi-weekly"
    case monthly

    var displayName: String {
        switch self {
        case .weekly: "Weekly"
        case .biWeekly: "Bi-Weekly"
        case .monthly: "Monthly"
        }
    }
}

enum RecurringStatus: String, Codable {
    case active
    case paused
}

@Model
final class RecurringRule {
    var amount: Decimal
    var merchant: String
    var frequencyRaw: String
    var dayOfRecurrence: Int
    var startDate: Date
    var endDate: Date?
    var statusRaw: String
    var lastProcessedDate: Date?
    var transactionTypeRaw: String
    var createdAt: Date

    var account: Account?
    var category: Category?

    var frequency: RecurringFrequency {
        get { RecurringFrequency(rawValue: frequencyRaw) ?? .monthly }
        set { frequencyRaw = newValue.rawValue }
    }

    var recurringStatus: RecurringStatus {
        get { RecurringStatus(rawValue: statusRaw) ?? .active }
        set { statusRaw = newValue.rawValue }
    }

    var transactionType: TransactionType {
        get { TransactionType(rawValue: transactionTypeRaw) ?? .expense }
        set { transactionTypeRaw = newValue.rawValue }
    }

    var isActive: Bool { recurringStatus == .active }

    init(
        amount: Decimal,
        merchant: String = "",
        frequency: RecurringFrequency,
        dayOfRecurrence: Int,
        startDate: Date,
        endDate: Date? = nil,
        transactionType: TransactionType,
        account: Account? = nil,
        category: Category? = nil
    ) {
        self.amount = amount
        self.merchant = merchant
        self.frequencyRaw = frequency.rawValue
        self.dayOfRecurrence = dayOfRecurrence
        self.startDate = startDate
        self.endDate = endDate
        self.statusRaw = RecurringStatus.active.rawValue
        self.lastProcessedDate = nil
        self.transactionTypeRaw = transactionType.rawValue
        self.account = account
        self.category = category
        self.createdAt = Date()
    }
}
