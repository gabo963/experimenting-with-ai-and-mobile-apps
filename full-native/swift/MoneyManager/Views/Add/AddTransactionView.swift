import SwiftUI
import SwiftData

struct AddTransactionView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var selectedTab: TransactionType = .expense

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                Picker("Type", selection: $selectedTab) {
                    Text("Expense").tag(TransactionType.expense)
                    Text("Income").tag(TransactionType.income)
                    Text("Transfer").tag(TransactionType.transfer)
                }
                .pickerStyle(.segmented)
                .padding()

                switch selectedTab {
                case .expense:
                    ExpenseFormView(currencyCode: currencyCode)
                case .income:
                    IncomeFormView(currencyCode: currencyCode)
                case .transfer:
                    TransferFormView(currencyCode: currencyCode)
                }
            }
            .navigationTitle("Add Transaction")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
            }
        }
    }
}
