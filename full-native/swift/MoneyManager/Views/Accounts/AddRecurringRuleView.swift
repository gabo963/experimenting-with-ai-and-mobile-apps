import SwiftUI
import SwiftData

struct AddRecurringRuleView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var activeAccounts: [Account]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" }, sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "income" }, sort: \Category.sortOrder)
    private var incomeCategories: [Category]

    @State private var transactionType: TransactionType = .expense
    @State private var amount = ""
    @State private var selectedAccount: Account?
    @State private var selectedCategory: Category?
    @State private var merchant = ""
    @State private var frequency: RecurringFrequency = .monthly
    @State private var dayOfRecurrence = 1
    @State private var startDate = Date()
    @State private var hasEndDate = false
    @State private var endDate = Date()

    private var categories: [Category] {
        transactionType == .income ? incomeCategories : expenseCategories
    }

    private var isValid: Bool {
        guard let amt = Decimal(string: amount), amt > 0 else { return false }
        guard selectedAccount != nil, selectedCategory != nil else { return false }
        return true
    }

    private var maxDay: Int {
        switch frequency {
        case .weekly, .biWeekly: return 7
        case .monthly: return 31
        }
    }

    var body: some View {
        NavigationStack {
            Form {
                Picker("Type", selection: $transactionType) {
                    Text("Expense").tag(TransactionType.expense)
                    Text("Income").tag(TransactionType.income)
                }
                .onChange(of: transactionType) { _, _ in
                    selectedCategory = categories.first
                }

                HStack {
                    Text("Amount")
                    Spacer()
                    TextField("0.00", text: $amount)
                        .keyboardType(.decimalPad)
                        .multilineTextAlignment(.trailing)
                        .frame(width: 120)
                }

                Picker("Account", selection: $selectedAccount) {
                    Text("Select").tag(Account?.none)
                    ForEach(activeAccounts) { account in
                        Text(account.name).tag(Account?.some(account))
                    }
                }

                Picker("Category", selection: $selectedCategory) {
                    Text("Select").tag(Category?.none)
                    ForEach(categories) { category in
                        Text(category.name).tag(Category?.some(category))
                    }
                }

                TextField("Merchant / Source", text: $merchant)

                Picker("Frequency", selection: $frequency) {
                    ForEach(RecurringFrequency.allCases, id: \.self) { freq in
                        Text(freq.displayName).tag(freq)
                    }
                }

                Stepper("Day: \(dayOfRecurrence)", value: $dayOfRecurrence, in: 1...maxDay)

                DatePicker("Start Date", selection: $startDate, displayedComponents: .date)

                Toggle("Has End Date", isOn: $hasEndDate)
                if hasEndDate {
                    DatePicker("End Date", selection: $endDate, displayedComponents: .date)
                }
            }
            .navigationTitle("New Recurring Rule")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Save") {
                        guard let amt = Decimal(string: amount) else { return }
                        let rule = RecurringRule(
                            amount: amt,
                            merchant: merchant,
                            frequency: frequency,
                            dayOfRecurrence: dayOfRecurrence,
                            startDate: startDate,
                            endDate: hasEndDate ? endDate : nil,
                            transactionType: transactionType,
                            account: selectedAccount,
                            category: selectedCategory
                        )
                        modelContext.insert(rule)
                        try? modelContext.save()
                        dismiss()
                    }
                    .disabled(!isValid)
                }
            }
            .onAppear {
                selectedAccount = activeAccounts.first
                selectedCategory = categories.first
            }
        }
    }
}
