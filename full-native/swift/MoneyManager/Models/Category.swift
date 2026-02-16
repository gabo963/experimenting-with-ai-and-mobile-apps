import Foundation
import SwiftData

enum CategoryType: String, Codable, CaseIterable {
    case expense
    case income
}

@Model
final class Category {
    var name: String
    var typeRaw: String
    var iconName: String
    var colorHex: String
    var sortOrder: Int
    var isDefault: Bool

    @Relationship(deleteRule: .deny, inverse: \TransactionLineItem.category)
    var lineItems: [TransactionLineItem] = []

    @Relationship(deleteRule: .cascade, inverse: \BudgetRule.category)
    var budgetRules: [BudgetRule] = []

    @Relationship(deleteRule: .cascade, inverse: \RecurringRule.category)
    var recurringRules: [RecurringRule] = []

    var categoryType: CategoryType {
        get { CategoryType(rawValue: typeRaw) ?? .expense }
        set { typeRaw = newValue.rawValue }
    }

    init(
        name: String,
        categoryType: CategoryType,
        iconName: String,
        colorHex: String,
        sortOrder: Int,
        isDefault: Bool = false
    ) {
        self.name = name
        self.typeRaw = categoryType.rawValue
        self.iconName = iconName
        self.colorHex = colorHex
        self.sortOrder = sortOrder
        self.isDefault = isDefault
    }
}
