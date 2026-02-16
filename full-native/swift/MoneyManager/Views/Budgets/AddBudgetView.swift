import SwiftUI
import SwiftData

struct AddBudgetView: View {
    let currencyCode: String
    let yearMonth: String
    let existingCategoryIDs: Set<PersistentIdentifier>
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" }, sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @State private var selectedCategory: Category?
    @State private var limitAmount = ""

    private var availableCategories: [Category] {
        expenseCategories.filter { !existingCategoryIDs.contains($0.persistentModelID) }
    }

    private var isValid: Bool {
        guard let amt = Decimal(string: limitAmount), amt > 0 else { return false }
        guard selectedCategory != nil else { return false }
        return true
    }

    var body: some View {
        NavigationStack {
            Form {
                Picker("Category", selection: $selectedCategory) {
                    Text("Select Category").tag(Category?.none)
                    ForEach(availableCategories) { cat in
                        Label(cat.name, systemImage: cat.iconName).tag(Category?.some(cat))
                    }
                }

                HStack {
                    Text("Monthly Limit")
                    Spacer()
                    TextField("0.00", text: $limitAmount)
                        .keyboardType(.decimalPad)
                        .multilineTextAlignment(.trailing)
                        .frame(width: 120)
                }

                Section {
                    Button("Save Budget") {
                        guard let amt = Decimal(string: limitAmount), let cat = selectedCategory else { return }

                        let rule = BudgetRule(monthlyLimit: amt, yearMonth: yearMonth, category: cat)
                        modelContext.insert(rule)

                        let futureMonths = (1...12).map { offset -> String in
                            let future = Calendar.current.date(byAdding: .month, value: offset, to: Date())!
                            return BudgetRule.yearMonthString(from: future)
                        }

                        for ym in futureMonths {
                            let existing = (try? modelContext.fetch(FetchDescriptor<BudgetRule>()))?.first {
                                $0.yearMonth == ym && $0.category?.persistentModelID == cat.persistentModelID
                            }
                            if existing == nil {
                                let futureRule = BudgetRule(monthlyLimit: amt, yearMonth: ym, category: cat)
                                modelContext.insert(futureRule)
                            }
                        }

                        try? modelContext.save()
                        dismiss()
                    }
                    .disabled(!isValid)
                }
            }
            .navigationTitle("Add Budget")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
            }
        }
    }
}
