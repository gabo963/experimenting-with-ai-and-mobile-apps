import SwiftUI
import SwiftData

struct AddAccountView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var name = ""
    @State private var accountType: AccountType = .debitChecking
    @State private var openingBalance = ""
    @State private var creditLimit = ""

    private var isValid: Bool {
        !name.isEmpty && Decimal(string: openingBalance) != nil
    }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Account Name", text: $name)

                Picker("Type", selection: $accountType) {
                    ForEach(AccountType.allCases) { type in
                        Text(type.displayName).tag(type)
                    }
                }

                HStack {
                    Text("Opening Balance")
                    Spacer()
                    TextField("0.00", text: $openingBalance)
                        .keyboardType(.decimalPad)
                        .multilineTextAlignment(.trailing)
                        .frame(width: 120)
                }

                if accountType.hasCreditLimit {
                    HStack {
                        Text("Credit Limit")
                        Spacer()
                        TextField("0.00", text: $creditLimit)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 120)
                    }
                }
            }
            .navigationTitle("New Account")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Save") {
                        let balance = Decimal(string: openingBalance) ?? 0
                        let limit = Decimal(string: creditLimit) ?? 0
                        let account = Account(
                            name: name,
                            accountType: accountType,
                            balance: balance,
                            creditLimit: limit
                        )
                        modelContext.insert(account)
                        try? modelContext.save()
                        dismiss()
                    }
                    .disabled(!isValid)
                }
            }
        }
    }
}
