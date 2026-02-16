import Foundation
import SwiftData

enum AccountType: String, Codable, CaseIterable, Identifiable {
    case cash
    case debitChecking = "debit-checking"
    case savings
    case creditCard = "credit-card"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .cash: "Cash"
        case .debitChecking: "Checking"
        case .savings: "Savings"
        case .creditCard: "Credit Card"
        }
    }

    var iconName: String {
        switch self {
        case .cash: "banknote"
        case .debitChecking: "creditcard"
        case .savings: "building.columns"
        case .creditCard: "creditcard.fill"
        }
    }

    var hasCreditLimit: Bool {
        self == .creditCard
    }
}

enum AccountStatus: String, Codable {
    case active
    case closed
}

@Model
final class Account {
    var name: String
    var typeRaw: String
    var balance: Decimal
    var creditLimit: Decimal
    var statusRaw: String
    var createdAt: Date

    @Relationship(deleteRule: .deny, inverse: \Transaction.sourceAccount)
    var sourceTransactions: [Transaction] = []

    @Relationship(deleteRule: .deny, inverse: \Transaction.destinationAccount)
    var destinationTransactions: [Transaction] = []

    @Relationship(deleteRule: .cascade, inverse: \RecurringRule.account)
    var recurringRules: [RecurringRule] = []

    var accountType: AccountType {
        get { AccountType(rawValue: typeRaw) ?? .cash }
        set { typeRaw = newValue.rawValue }
    }

    var status: AccountStatus {
        get { AccountStatus(rawValue: statusRaw) ?? .active }
        set { statusRaw = newValue.rawValue }
    }

    var isActive: Bool { status == .active }

    var availableCredit: Decimal {
        guard accountType == .creditCard else { return 0 }
        return creditLimit - balance
    }

    init(
        name: String,
        accountType: AccountType,
        balance: Decimal = 0,
        creditLimit: Decimal = 0
    ) {
        self.name = name
        self.typeRaw = accountType.rawValue
        self.balance = balance
        self.creditLimit = creditLimit
        self.statusRaw = AccountStatus.active.rawValue
        self.createdAt = Date()
    }
}
