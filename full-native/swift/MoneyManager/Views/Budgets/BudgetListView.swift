import SwiftUI
import SwiftData

struct BudgetListView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" }, sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @Query(filter: #Predicate<BudgetRule> { _ in true })
    private var allBudgetRules: [BudgetRule]

    @State private var showAddBudget = false
    @State private var selectedMonth = Date()

    private var currentYearMonth: String {
        BudgetRule.yearMonthString(from: selectedMonth)
    }

    private var currentMonthRules: [BudgetRule] {
        allBudgetRules.filter { $0.yearMonth == currentYearMonth }
    }

    private var budgetedCategories: [(category: Category, rule: BudgetRule, spent: Decimal)] {
        currentMonthRules.compactMap { rule -> (Category, BudgetRule, Decimal)? in
            guard let cat = rule.category else { return nil }
            let spent = TransactionService.budgetSpent(context: modelContext, category: cat, yearMonth: currentYearMonth)
            return (cat, rule, spent)
        }
        .sorted { a, b in
            let aPct = a.rule.monthlyLimit > 0 ? a.spent / a.rule.monthlyLimit : 0
            let bPct = b.rule.monthlyLimit > 0 ? b.spent / b.rule.monthlyLimit : 0
            return aPct > bPct
        }
    }

    private var unbudgetedCategories: [Category] {
        let budgetedIDs = Set(currentMonthRules.compactMap { $0.category?.persistentModelID })
        return expenseCategories.filter { !budgetedIDs.contains($0.persistentModelID) }
    }

    private var unbudgetedSpending: Decimal {
        unbudgetedCategories.reduce(Decimal(0)) { total, cat in
            total + TransactionService.budgetSpent(context: modelContext, category: cat, yearMonth: currentYearMonth)
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    monthSelector

                    if !budgetedCategories.isEmpty {
                        budgetedSection
                    }

                    if !unbudgetedCategories.isEmpty {
                        unbudgetedSection
                    }

                    if budgetedCategories.isEmpty {
                        emptyState
                    }
                }
                .padding()
            }
            .navigationTitle("Budgets")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAddBudget = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(isPresented: $showAddBudget) {
                AddBudgetView(
                    currencyCode: currencyCode,
                    yearMonth: currentYearMonth,
                    existingCategoryIDs: Set(currentMonthRules.compactMap { $0.category?.persistentModelID })
                )
            }
        }
    }

    private var monthSelector: some View {
        HStack {
            Button {
                selectedMonth = Calendar.current.date(byAdding: .month, value: -1, to: selectedMonth)!
            } label: {
                Image(systemName: "chevron.left")
            }

            Spacer()
            Text(DateHelper.monthYearDisplay(selectedMonth))
                .font(.headline)
            Spacer()

            Button {
                selectedMonth = Calendar.current.date(byAdding: .month, value: 1, to: selectedMonth)!
            } label: {
                Image(systemName: "chevron.right")
            }
        }
        .padding(.horizontal)
    }

    private var budgetedSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(budgetedCategories, id: \.category.persistentModelID) { item in
                BudgetRowView(
                    category: item.category,
                    spent: item.spent,
                    limit: item.rule.monthlyLimit,
                    currencyCode: currencyCode
                )
                .contextMenu {
                    Button("Edit Budget") {
                        showAddBudget = true
                    }
                    Button("Remove Budget", role: .destructive) {
                        modelContext.delete(item.rule)
                        try? modelContext.save()
                    }
                }
            }
        }
    }

    private var unbudgetedSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Unbudgeted Spending")
                .font(.headline)

            Text(CurrencyHelper.format(unbudgetedSpending, currencyCode: currencyCode))
                .font(.subheadline)
                .foregroundColor(.secondary)

            ForEach(unbudgetedCategories) { category in
                let spent = TransactionService.budgetSpent(
                    context: modelContext,
                    category: category,
                    yearMonth: currentYearMonth
                )
                if spent > 0 {
                    HStack {
                        Image(systemName: category.iconName)
                            .foregroundColor(Color(hex: category.colorHex))
                            .frame(width: 24)
                        Text(category.name)
                            .font(.subheadline)
                        Spacer()
                        Text(CurrencyHelper.format(spent, currencyCode: currencyCode))
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                    }
                }
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }

    private var emptyState: some View {
        VStack(spacing: 16) {
            Image(systemName: "chart.bar.fill")
                .font(.system(size: 48))
                .foregroundColor(.secondary)
            Text("No budgets set")
                .font(.headline)
            Text("Tap + to create your first budget")
                .font(.subheadline)
                .foregroundColor(.secondary)
        }
        .padding(.vertical, 40)
    }
}
