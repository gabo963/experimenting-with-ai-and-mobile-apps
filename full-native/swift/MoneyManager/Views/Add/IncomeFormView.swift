import SwiftUI
import SwiftData

struct IncomeFormView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var activeAccounts: [Account]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "income" }, sort: \Category.sortOrder)
    private var incomeCategories: [Category]

    @State private var amount = ""
    @State private var selectedAccount: Account?
    @State private var selectedCategory: Category?
    @State private var date = Date()
    @State private var source = ""
    @State private var note = ""

    private var parsedAmount: Decimal? {
        Decimal(string: amount)
    }

    private var isValid: Bool {
        guard let amt = parsedAmount, amt > 0 else { return false }
        guard amt <= Decimal(string: "999999999.99")! else { return false }
        guard selectedAccount != nil, selectedCategory != nil else { return false }
        return true
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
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

                VStack(alignment: .leading, spacing: 4) {
                    Text("Destination Account")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Picker("Account", selection: $selectedAccount) {
                        ForEach(activeAccounts) { account in
                            Text(account.name).tag(Account?.some(account))
                        }
                    }
                    .pickerStyle(.menu)
                }

                VStack(alignment: .leading, spacing: 4) {
                    Text("Category")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Picker("Category", selection: $selectedCategory) {
                        ForEach(incomeCategories) { category in
                            Label(category.name, systemImage: category.iconName)
                                .tag(Category?.some(category))
                        }
                    }
                    .pickerStyle(.menu)
                }

                DatePicker("Date", selection: $date, displayedComponents: .date)

                VStack(alignment: .leading, spacing: 4) {
                    Text("Source")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    TextField("e.g. Employer Inc.", text: $source)
                        .textFieldStyle(.roundedBorder)
                }

                VStack(alignment: .leading, spacing: 4) {
                    Text("Note")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    TextField("Optional", text: $note)
                        .textFieldStyle(.roundedBorder)
                }

                VStack(spacing: 12) {
                    Button {
                        save()
                        dismiss()
                    } label: {
                        Text("Save & Close")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .disabled(!isValid)

                    Button {
                        save()
                        resetForm()
                    } label: {
                        Text("Save & Add Another")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                    .controlSize(.large)
                    .disabled(!isValid)
                }
            }
            .padding()
        }
        .onAppear {
            if selectedAccount == nil { selectedAccount = activeAccounts.first }
            if selectedCategory == nil { selectedCategory = incomeCategories.first }
        }
    }

    private func save() {
        guard let amt = parsedAmount, let account = selectedAccount, let cat = selectedCategory else { return }
        _ = TransactionService.createIncome(
            context: modelContext,
            amount: amt,
            date: date,
            account: account,
            category: cat,
            source: source,
            note: note
        )
    }

    private func resetForm() {
        amount = ""
        source = ""
        note = ""
        date = Date()
        selectedCategory = incomeCategories.first
    }
}
