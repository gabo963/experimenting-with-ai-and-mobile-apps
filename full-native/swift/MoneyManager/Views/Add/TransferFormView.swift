import SwiftUI
import SwiftData

struct TransferFormView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var activeAccounts: [Account]

    @State private var amount = ""
    @State private var fromAccount: Account?
    @State private var toAccount: Account?
    @State private var date = Date()
    @State private var note = ""
    @State private var showOverdraftWarning = false

    private var parsedAmount: Decimal? { Decimal(string: amount) }

    private var isValid: Bool {
        guard let amt = parsedAmount, amt > 0 else { return false }
        guard amt <= Decimal(string: "999999999.99")! else { return false }
        guard let from = fromAccount, let to = toAccount else { return false }
        guard from.persistentModelID != to.persistentModelID else { return false }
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
                    Text("From Account")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Picker("From", selection: $fromAccount) {
                        Text("Select").tag(Account?.none)
                        ForEach(activeAccounts) { account in
                            Text("\(account.name) (\(CurrencyHelper.format(account.balance, currencyCode: currencyCode)))")
                                .tag(Account?.some(account))
                        }
                    }
                    .pickerStyle(.menu)
                }

                Image(systemName: "arrow.down")
                    .font(.title2)
                    .foregroundColor(.secondary)

                VStack(alignment: .leading, spacing: 4) {
                    Text("To Account")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Picker("To", selection: $toAccount) {
                        Text("Select").tag(Account?.none)
                        ForEach(activeAccounts) { account in
                            Text("\(account.name) (\(CurrencyHelper.format(account.balance, currencyCode: currencyCode)))")
                                .tag(Account?.some(account))
                        }
                    }
                    .pickerStyle(.menu)
                }

                DatePicker("Date", selection: $date, displayedComponents: .date)

                VStack(alignment: .leading, spacing: 4) {
                    Text("Note")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    TextField("Optional", text: $note)
                        .textFieldStyle(.roundedBorder)
                }

                Button {
                    attemptSave()
                } label: {
                    Text("Transfer")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
                .disabled(!isValid)
            }
            .padding()
        }
        .onAppear {
            if activeAccounts.count >= 2 {
                fromAccount = activeAccounts[0]
                toAccount = activeAccounts[1]
            } else if let first = activeAccounts.first {
                fromAccount = first
            }
        }
        .alert("Overdraft Warning", isPresented: $showOverdraftWarning) {
            Button("Transfer Anyway") { performSave(); dismiss() }
            Button("Cancel", role: .cancel) { }
        } message: {
            Text("This transfer will overdraw the source account. Continue?")
        }
    }

    private func attemptSave() {
        guard let amt = parsedAmount, let from = fromAccount else { return }
        if from.accountType != .creditCard && from.balance - amt < 0 {
            showOverdraftWarning = true
            return
        }
        performSave()
        dismiss()
    }

    private func performSave() {
        guard let amt = parsedAmount, let from = fromAccount, let to = toAccount else { return }
        _ = TransactionService.createTransfer(
            context: modelContext,
            amount: amt,
            date: date,
            fromAccount: from,
            toAccount: to,
            note: note
        )
    }
}
