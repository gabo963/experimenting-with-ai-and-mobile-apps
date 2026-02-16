import Foundation
import SwiftData

enum TransactionType: String, Codable, CaseIterable {
    case expense
    case income
    case transfer
}

@Model
final class Transaction {
    var amount: Decimal
    var date: Date
    var typeRaw: String
    var note: String
    var merchant: String
    var recurringRuleID: String?
    var createdAt: Date

    var sourceAccount: Account?
    var destinationAccount: Account?

    @Relationship(deleteRule: .cascade, inverse: \TransactionLineItem.transaction)
    var lineItems: [TransactionLineItem] = []

    var transactionType: TransactionType {
        get { TransactionType(rawValue: typeRaw) ?? .expense }
        set { typeRaw = newValue.rawValue }
    }

    var isSplit: Bool {
        lineItems.count > 1
    }

    var primaryCategory: Category? {
        lineItems.first?.category
    }

    init(
        amount: Decimal,
        date: Date,
        transactionType: TransactionType,
        note: String = "",
        merchant: String = "",
        sourceAccount: Account? = nil,
        destinationAccount: Account? = nil,
        recurringRuleID: String? = nil
    ) {
        self.amount = amount
        self.date = date
        self.typeRaw = transactionType.rawValue
        self.note = note
        self.merchant = merchant
        self.sourceAccount = sourceAccount
        self.destinationAccount = destinationAccount
        self.recurringRuleID = recurringRuleID
        self.createdAt = Date()
    }
}
