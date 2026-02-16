import Foundation
import SwiftData

struct CategorySeeder {
    struct CategoryDef {
        let name: String
        let type: CategoryType
        let icon: String
        let color: String
    }

    static let defaultExpenseCategories: [CategoryDef] = [
        CategoryDef(name: "Housing", type: .expense, icon: "house.fill", color: "#4A90D9"),
        CategoryDef(name: "Groceries", type: .expense, icon: "cart.fill", color: "#7ED321"),
        CategoryDef(name: "Transport", type: .expense, icon: "car.fill", color: "#F5A623"),
        CategoryDef(name: "Dining Out", type: .expense, icon: "fork.knife", color: "#E74C3C"),
        CategoryDef(name: "Entertainment", type: .expense, icon: "film.fill", color: "#9B59B6"),
        CategoryDef(name: "Health", type: .expense, icon: "heart.fill", color: "#E91E63"),
        CategoryDef(name: "Utilities", type: .expense, icon: "bolt.fill", color: "#00BCD4"),
        CategoryDef(name: "Shopping", type: .expense, icon: "bag.fill", color: "#FF9800"),
        CategoryDef(name: "Education", type: .expense, icon: "book.fill", color: "#3F51B5"),
        CategoryDef(name: "Subscriptions", type: .expense, icon: "repeat", color: "#607D8B"),
        CategoryDef(name: "Other", type: .expense, icon: "ellipsis.circle.fill", color: "#9E9E9E")
    ]

    static let defaultIncomeCategories: [CategoryDef] = [
        CategoryDef(name: "Salary", type: .income, icon: "briefcase.fill", color: "#4CAF50"),
        CategoryDef(name: "Freelance", type: .income, icon: "laptopcomputer", color: "#2196F3"),
        CategoryDef(name: "Gift", type: .income, icon: "gift.fill", color: "#FF5722"),
        CategoryDef(name: "Refund", type: .income, icon: "arrow.uturn.backward.circle.fill", color: "#795548"),
        CategoryDef(name: "Investment", type: .income, icon: "chart.line.uptrend.xyaxis", color: "#009688"),
        CategoryDef(name: "Other", type: .income, icon: "ellipsis.circle.fill", color: "#9E9E9E")
    ]

    static func seedIfNeeded(context: ModelContext) {
        let descriptor = FetchDescriptor<Category>()
        let count = (try? context.fetchCount(descriptor)) ?? 0
        guard count == 0 else { return }

        var order = 0
        for def in defaultExpenseCategories {
            let category = Category(
                name: def.name,
                categoryType: def.type,
                iconName: def.icon,
                colorHex: def.color,
                sortOrder: order,
                isDefault: true
            )
            context.insert(category)
            order += 1
        }

        for def in defaultIncomeCategories {
            let category = Category(
                name: def.name,
                categoryType: def.type,
                iconName: def.icon,
                colorHex: def.color,
                sortOrder: order,
                isDefault: true
            )
            context.insert(category)
            order += 1
        }

        try? context.save()
    }
}
