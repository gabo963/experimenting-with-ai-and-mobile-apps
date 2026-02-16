import SwiftUI
import SwiftData

struct EditTransactionView: View {
    let transaction: Transaction
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var activeAccounts: [Account]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" }, sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "income" }, sort: \Category.sortOrder)
    private var incomeCategories: [Category]

    @State private var amount: String
    @State private var selectedAccount: Account?
    @State private var selectedCategory: Category?
    @State private var date: Date
    @State private var note: String
    @State private var merchant: String
    @State private var showRecurringPrompt = false

    init(transaction: Transaction, currencyCode: String) {
        self.transaction = transaction
        self.currencyCode = currencyCode
        _amount = State(initialValue: "\(transaction.amount)")
        _date = State(initialValue: transaction.date)
        _note = State(initialValue: transaction.note)
        _merchant = State(initialValue: transaction.merchant)
    }

    private var parsedAmount: Decimal? { Decimal(string: amount) }

    private var categories: [Category] {
        transaction.transactionType == .income ? incomeCategories : expenseCategories
    }

    private var isValid: Bool {
        guard let amt = parsedAmount, amt > 0, amt <= Decimal(string: "999999999.99")! else { return false }
        guard selectedAccount != nil else { return false }
        if transaction.transactionType != .transfer {
            guard selectedCategory != nil else { return false }
        }
        return true
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    HStack {
                        Text(CurrencyHelper.symbol(for: currencyCode))
                            .font(.title2)
                            .foregroundColor(.secondary)
                        TextField("0.00", text: $amount)
                            .font(.system(size: 32, weight: .bold, design: .rounded))
                            .keyboardType(.decimalPad)
                    }

                    if transaction.transactionType != .transfer {
                        Picker("Account", selection: $selectedAccount) {
                            ForEach(activeAccounts) { account in
                                Text(account.name).tag(Account?.some(account))
                            }
                        }
                        .pickerStyle(.menu)

                        Picker("Category", selection: $selectedCategory) {
                            ForEach(categories) { category in
                                Label(category.name, systemImage: category.iconName)
                                    .tag(Category?.some(category))
                            }
                        }
                        .pickerStyle(.menu)
                    }

                    DatePicker("Date", selection: $date, displayedComponents: .date)

                    TextField("Merchant / Source", text: $merchant)
                        .textFieldStyle(.roundedBorder)

                    TextField("Note", text: $note)
                        .textFieldStyle(.roundedBorder)

                    Button {
                        if transaction.recurringRuleID != nil {
                            showRecurringPrompt = true
                        } else {
                            saveChanges(editFuture: false)
                        }
                    } label: {
                        Text("Save Changes")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .disabled(!isValid)
                }
                .padding()
            }
            .navigationTitle("Edit Transaction")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
            }
            .onAppear {
                selectedAccount = transaction.sourceAccount ?? transaction.destinationAccount
                selectedCategory = transaction.primaryCategory
            }
            .alert("Recurring Transaction", isPresented: $showRecurringPrompt) {
                Button("This Instance Only") { saveChanges(editFuture: false) }
                Button("This & Future") { saveChanges(editFuture: true) }
                Button("Cancel", role: .cancel) { }
            } message: {
                Text("This transaction was created from a recurring rule. How would you like to edit it?")
            }
        }
    }

    private func saveChanges(editFuture: Bool) {
        guard let amt = parsedAmount, let account = selectedAccount else { return }

        if transaction.transactionType == .expense, let cat = selectedCategory {
            TransactionService.updateExpense(
                context: modelContext,
                transaction: transaction,
                newAmount: amt,
                newDate: date,
                newAccount: account,
                newLineItems: [(amount: amt, category: cat)],
                newNote: note,
                newMerchant: merchant
            )

            if !editFuture {
                transaction.recurringRuleID = nil
            }
        } else if transaction.transactionType == .income, let cat = selectedCategory {
            TransactionService.updateIncome(
                context: modelContext,
                transaction: transaction,
                newAmount: amt,
                newDate: date,
                newAccount: account,
                newCategory: cat,
                newSource: merchant,
                newNote: note
            )

            if !editFuture {
                transaction.recurringRuleID = nil
            }
        }

        if editFuture, let ruleIDStr = transaction.recurringRuleID {
            let descriptor = FetchDescriptor<RecurringRule>()
            if let rules = try? modelContext.fetch(descriptor),
               let rule = rules.first(where: { $0.persistentModelID.hashValue.description == ruleIDStr }) {
                rule.amount = amt
                rule.merchant = merchant
                if let cat = selectedCategory { rule.category = cat }
                rule.account = account
                try? modelContext.save()
            }
        }

        dismiss()
    }
}
