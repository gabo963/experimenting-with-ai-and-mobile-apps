import SwiftUI
import SwiftData

struct ExpenseFormView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var activeAccounts: [Account]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" }, sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @Query(sort: \Transaction.date, order: .reverse)
    private var recentTransactions: [Transaction]

    @State private var shorthandText = ""
    @State private var amount = ""
    @State private var selectedAccount: Account?
    @State private var selectedCategory: Category?
    @State private var date = Date()
    @State private var note = ""
    @State private var merchant = ""
    @State private var showSplit = false
    @State private var splitItems: [SplitItem] = []
    @State private var showOverdraftWarning = false
    @State private var showOverBudgetWarning = false
    @State private var overBudgetMessage = ""
    @State private var showShorthand = true

    struct SplitItem: Identifiable {
        let id = UUID()
        var amount: String = ""
        var category: Category?
    }

    private var parsedAmount: Decimal? {
        Decimal(string: amount)
    }

    private var isValid: Bool {
        guard let amt = parsedAmount, amt > 0 else { return false }
        guard amt <= Decimal(string: "999999999.99")! else { return false }
        guard selectedAccount != nil else { return false }

        if showSplit {
            let splitTotal = splitItems.compactMap { Decimal(string: $0.amount) }.reduce(Decimal(0), +)
            guard splitTotal == amt else { return false }
            guard splitItems.allSatisfy({ $0.category != nil && Decimal(string: $0.amount) != nil }) else { return false }
        } else {
            guard selectedCategory != nil else { return false }
        }
        return true
    }

    private var splitRemaining: Decimal {
        guard let amt = parsedAmount else { return 0 }
        let splitTotal = splitItems.compactMap { Decimal(string: $0.amount) }.reduce(Decimal(0), +)
        return amt - splitTotal
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                if showShorthand {
                    shorthandSection
                }

                amountSection
                accountSection
                if !showSplit {
                    categorySection
                }
                dateSection
                merchantSection
                noteSection

                if showSplit {
                    splitSection
                } else {
                    Button("Split Transaction") {
                        showSplit = true
                        if splitItems.isEmpty {
                            splitItems = [SplitItem(category: selectedCategory)]
                        }
                    }
                    .font(.subheadline)
                }

                saveButtons
            }
            .padding()
        }
        .onAppear {
            if selectedAccount == nil { selectedAccount = activeAccounts.first }
            if selectedCategory == nil { selectedCategory = expenseCategories.first }
        }
        .alert("Overdraft Warning", isPresented: $showOverdraftWarning) {
            Button("Save Anyway") { performSave(); dismiss() }
            Button("Cancel", role: .cancel) { }
        } message: {
            Text("This will overdraw your account. Balance will be negative. Continue?")
        }
        .alert("Over Budget", isPresented: $showOverBudgetWarning) {
            Button("Save Anyway") { performSave(); dismiss() }
            Button("Cancel", role: .cancel) { }
        } message: {
            Text(overBudgetMessage)
        }
    }

    private var shorthandSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: "keyboard")
                    .foregroundColor(.secondary)
                TextField("e.g. $45 groceries at Walmart", text: $shorthandText)
                    .textFieldStyle(.roundedBorder)
                    .onSubmit { parseShorthand() }

                Button("Parse") { parseShorthand() }
                    .buttonStyle(.bordered)
                    .disabled(shorthandText.isEmpty)
            }
        }
    }

    private var amountSection: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Amount")
                .font(.caption)
                .foregroundColor(.secondary)
            HStack {
                Text(CurrencyHelper.symbol(for: currencyCode))
                    .font(.title2)
                    .foregroundColor(.secondary)
                TextField("0.00", text: $amount)
                    .font(.system(size: 32, weight: .bold, design: .rounded))
                    .keyboardType(.decimalPad)
            }
        }
    }

    private var accountSection: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Account")
                .font(.caption)
                .foregroundColor(.secondary)
            Picker("Account", selection: $selectedAccount) {
                ForEach(activeAccounts) { account in
                    Text(account.name).tag(Account?.some(account))
                }
            }
            .pickerStyle(.menu)
        }
    }

    private var categorySection: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Category")
                .font(.caption)
                .foregroundColor(.secondary)
            Picker("Category", selection: $selectedCategory) {
                ForEach(expenseCategories) { category in
                    Label(category.name, systemImage: category.iconName)
                        .tag(Category?.some(category))
                }
            }
            .pickerStyle(.menu)
        }
    }

    private var dateSection: some View {
        DatePicker("Date", selection: $date, displayedComponents: .date)
    }

    private var merchantSection: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Merchant")
                .font(.caption)
                .foregroundColor(.secondary)
            TextField("Optional", text: $merchant)
                .textFieldStyle(.roundedBorder)
        }
    }

    private var noteSection: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Note")
                .font(.caption)
                .foregroundColor(.secondary)
            TextField("Optional", text: $note)
                .textFieldStyle(.roundedBorder)
        }
    }

    private var splitSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Split Items")
                    .font(.headline)
                Spacer()
                Button {
                    showSplit = false
                    splitItems = []
                } label: {
                    Text("Cancel Split")
                        .font(.caption)
                        .foregroundColor(.red)
                }
            }

            if let amt = parsedAmount {
                Text("Total: \(CurrencyHelper.format(amt, currencyCode: currencyCode))")
                    .font(.subheadline)
                Text("Remaining: \(CurrencyHelper.format(splitRemaining, currencyCode: currencyCode))")
                    .font(.subheadline)
                    .foregroundColor(splitRemaining == 0 ? .green : .orange)
            }

            ForEach($splitItems) { $item in
                HStack {
                    TextField("Amount", text: $item.amount)
                        .keyboardType(.decimalPad)
                        .textFieldStyle(.roundedBorder)
                        .frame(width: 100)

                    Picker("Category", selection: $item.category) {
                        Text("Select").tag(Category?.none)
                        ForEach(expenseCategories) { cat in
                            Text(cat.name).tag(Category?.some(cat))
                        }
                    }
                    .pickerStyle(.menu)
                }
            }

            Button {
                splitItems.append(SplitItem())
            } label: {
                Label("Add Line Item", systemImage: "plus")
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }

    private var saveButtons: some View {
        VStack(spacing: 12) {
            Button {
                attemptSave(thenDismiss: true)
            } label: {
                Text("Save & Close")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .disabled(!isValid)

            Button {
                attemptSave(thenDismiss: false)
            } label: {
                Text("Save & Add Another")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
            .controlSize(.large)
            .disabled(!isValid)
        }
    }

    private func parseShorthand() {
        let merchants = Array(Set(recentTransactions.map(\.merchant).filter { !$0.isEmpty }))
        let categoryUsage = Dictionary(
            recentTransactions.flatMap { $0.lineItems.compactMap { $0.category?.name } }
                .map { ($0, 1) },
            uniquingKeysWith: +
        )

        let parser = ShorthandParser(
            categories: expenseCategories,
            merchants: merchants,
            accounts: Array(activeAccounts),
            categoryUsageCounts: categoryUsage
        )

        let parsed = parser.parse(shorthandText)

        if let amt = parsed.amount {
            amount = "\(amt)"
        }
        if let catName = parsed.categoryName {
            selectedCategory = expenseCategories.first { $0.name == catName }
        }
        if let m = parsed.merchant {
            merchant = m
        }
        if let accName = parsed.accountName {
            selectedAccount = activeAccounts.first { $0.name.lowercased() == accName.lowercased() }
        }

        showShorthand = false
    }

    private func attemptSave(thenDismiss: Bool) {
        guard let amt = parsedAmount, let account = selectedAccount else { return }

        if account.accountType != .creditCard && account.balance - amt < 0 {
            showOverdraftWarning = true
            return
        }

        if account.accountType == .creditCard && account.balance + amt > account.creditLimit {
            showOverdraftWarning = true
            return
        }

        if !showSplit, let cat = selectedCategory {
            let ym = BudgetRule.yearMonthString(from: date)
            let spent = TransactionService.budgetSpent(context: modelContext, category: cat, yearMonth: ym)
            let descriptor = FetchDescriptor<BudgetRule>()
            if let rules = try? modelContext.fetch(descriptor),
               let budget = rules.first(where: { $0.category?.persistentModelID == cat.persistentModelID && $0.yearMonth == ym }) {
                if spent + amt > budget.monthlyLimit {
                    let over = spent + amt - budget.monthlyLimit
                    overBudgetMessage = "This expense will put \(cat.name) over budget by \(CurrencyHelper.format(over, currencyCode: currencyCode)). Continue?"
                    showOverBudgetWarning = true
                    return
                }
            }
        }

        performSave()

        if thenDismiss {
            dismiss()
        } else {
            resetForm()
        }
    }

    private func performSave() {
        guard let amt = parsedAmount, let account = selectedAccount else { return }

        let lineItems: [(amount: Decimal, category: Category)]
        if showSplit {
            lineItems = splitItems.compactMap { item in
                guard let itemAmt = Decimal(string: item.amount), let cat = item.category else { return nil }
                return (amount: itemAmt, category: cat)
            }
        } else if let cat = selectedCategory {
            lineItems = [(amount: amt, category: cat)]
        } else {
            return
        }

        _ = TransactionService.createExpense(
            context: modelContext,
            amount: amt,
            date: date,
            account: account,
            lineItems: lineItems,
            note: note,
            merchant: merchant
        )
    }

    private func resetForm() {
        shorthandText = ""
        amount = ""
        note = ""
        merchant = ""
        date = Date()
        showSplit = false
        splitItems = []
        showShorthand = true
        selectedCategory = expenseCategories.first
    }
}
