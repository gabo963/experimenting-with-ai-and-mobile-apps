import SwiftUI
import SwiftData

struct AccountDetailView: View {
    let account: Account
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext

    @Query(sort: \Transaction.date, order: .reverse)
    private var allTransactions: [Transaction]

    @State private var isEditingName = false
    @State private var editedName: String = ""
    @State private var editedCreditLimit = ""

    private var accountTransactions: [Transaction] {
        allTransactions.filter { tx in
            tx.sourceAccount?.persistentModelID == account.persistentModelID
                || tx.destinationAccount?.persistentModelID == account.persistentModelID
        }
    }

    var body: some View {
        List {
            Section {
                HStack {
                    Text("Type")
                    Spacer()
                    Text(account.accountType.displayName)
                        .foregroundColor(.secondary)
                }

                HStack {
                    Text("Balance")
                    Spacer()
                    Text(CurrencyHelper.format(account.balance, currencyCode: currencyCode))
                        .foregroundColor(account.balance < 0 ? .red : .primary)
                }

                if account.accountType == .creditCard {
                    HStack {
                        Text("Credit Limit")
                        Spacer()
                        Text(CurrencyHelper.format(account.creditLimit, currencyCode: currencyCode))
                            .foregroundColor(.secondary)
                    }
                    HStack {
                        Text("Available Credit")
                        Spacer()
                        Text(CurrencyHelper.format(account.availableCredit, currencyCode: currencyCode))
                            .foregroundColor(account.availableCredit < 0 ? .red : .green)
                    }
                }
            }

            if isEditingName {
                Section("Edit") {
                    TextField("Account Name", text: $editedName)

                    if account.accountType == .creditCard {
                        HStack {
                            Text("Credit Limit")
                            TextField("0.00", text: $editedCreditLimit)
                                .keyboardType(.decimalPad)
                                .multilineTextAlignment(.trailing)
                        }
                    }

                    Button("Save Changes") {
                        account.name = editedName
                        if account.accountType == .creditCard, let limit = Decimal(string: editedCreditLimit) {
                            account.creditLimit = limit
                        }
                        try? modelContext.save()
                        isEditingName = false
                    }
                }
            }

            Section("Transaction History") {
                if accountTransactions.isEmpty {
                    Text("No transactions")
                        .foregroundColor(.secondary)
                } else {
                    ForEach(accountTransactions) { transaction in
                        TransactionRowView(transaction: transaction, currencyCode: currencyCode)
                    }
                }
            }
        }
        .navigationTitle(account.name)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(isEditingName ? "Cancel" : "Edit") {
                    if isEditingName {
                        isEditingName = false
                    } else {
                        editedName = account.name
                        editedCreditLimit = "\(account.creditLimit)"
                        isEditingName = true
                    }
                }
            }
        }
    }
}
