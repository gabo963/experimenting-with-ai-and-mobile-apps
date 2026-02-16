import Foundation
import SwiftData

@Model
final class TransactionLineItem {
    var amount: Decimal
    var transaction: Transaction?
    var category: Category?

    init(amount: Decimal, category: Category? = nil) {
        self.amount = amount
        self.category = category
    }
}
