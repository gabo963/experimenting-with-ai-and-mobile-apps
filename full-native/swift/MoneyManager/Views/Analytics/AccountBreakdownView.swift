import SwiftUI
import SwiftData
import Charts

struct AccountBreakdownView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext

    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" })
    private var accounts: [Account]

    @Query(sort: \Transaction.date, order: .reverse)
    private var allTransactions: [Transaction]

    @State private var selectedAccount: Account?
    @State private var startDate = DateHelper.monthsAgo(1)
    @State private var endDate = Date()
    @State private var filterType: TransactionType?

    private var filteredTransactions: [Transaction] {
        guard let account = selectedAccount else { return [] }
        return allTransactions.filter { tx in
            let matchesAccount = tx.sourceAccount?.persistentModelID == account.persistentModelID
                || tx.destinationAccount?.persistentModelID == account.persistentModelID
            guard matchesAccount else { return false }
            guard tx.date >= startDate && tx.date <= endDate else { return false }
            if let type = filterType, tx.transactionType != type { return false }
            return true
        }
    }

    private var totalInflows: Decimal {
        guard let account = selectedAccount else { return 0 }
        return filteredTransactions.reduce(Decimal(0)) { total, tx in
            if tx.transactionType == .income && tx.destinationAccount?.persistentModelID == account.persistentModelID {
                return total + tx.amount
            }
            if tx.transactionType == .transfer && tx.destinationAccount?.persistentModelID == account.persistentModelID {
                return total + tx.amount
            }
            return total
        }
    }

    private var totalOutflows: Decimal {
        guard let account = selectedAccount else { return 0 }
        return filteredTransactions.reduce(Decimal(0)) { total, tx in
            if tx.transactionType == .expense && tx.sourceAccount?.persistentModelID == account.persistentModelID {
                return total + tx.amount
            }
            if tx.transactionType == .transfer && tx.sourceAccount?.persistentModelID == account.persistentModelID {
                return total + tx.amount
            }
            return total
        }
    }

    private var netChange: Decimal { totalInflows - totalOutflows }

    private struct BalancePoint: Identifiable {
        let id = UUID()
        let date: Date
        let balance: Double
    }

    private var balanceOverTime: [BalancePoint] {
        guard let account = selectedAccount else { return [] }
        let sorted = filteredTransactions.sorted { $0.date < $1.date }
        var balance = account.balance
        for tx in allTransactions {
            guard tx.date > endDate else { continue }
            if tx.transactionType == .expense && tx.sourceAccount?.persistentModelID == account.persistentModelID {
                balance += tx.amount
            }
            if tx.transactionType == .income && tx.destinationAccount?.persistentModelID == account.persistentModelID {
                balance -= tx.amount
            }
            if tx.transactionType == .transfer {
                if tx.sourceAccount?.persistentModelID == account.persistentModelID { balance += tx.amount }
                if tx.destinationAccount?.persistentModelID == account.persistentModelID { balance -= tx.amount }
            }
        }

        var points: [BalancePoint] = [BalancePoint(date: startDate, balance: NSDecimalNumber(decimal: balance).doubleValue)]
        var runningBalance = balance

        for tx in sorted {
            if tx.transactionType == .expense && tx.sourceAccount?.persistentModelID == account.persistentModelID {
                runningBalance -= tx.amount
            }
            if tx.transactionType == .income && tx.destinationAccount?.persistentModelID == account.persistentModelID {
                runningBalance += tx.amount
            }
            if tx.transactionType == .transfer {
                if tx.sourceAccount?.persistentModelID == account.persistentModelID { runningBalance -= tx.amount }
                if tx.destinationAccount?.persistentModelID == account.persistentModelID { runningBalance += tx.amount }
            }
            points.append(BalancePoint(date: tx.date, balance: NSDecimalNumber(decimal: runningBalance).doubleValue))
        }

        return points
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                Picker("Account", selection: $selectedAccount) {
                    Text("Select Account").tag(Account?.none)
                    ForEach(accounts) { account in
                        Text(account.name).tag(Account?.some(account))
                    }
                }
                .pickerStyle(.menu)
                .padding(.horizontal)

                if selectedAccount != nil {
                    HStack {
                        DatePicker("From", selection: $startDate, displayedComponents: .date)
                        DatePicker("To", selection: $endDate, displayedComponents: .date)
                    }
                    .padding(.horizontal)

                    summaryCards

                    if !balanceOverTime.isEmpty {
                        Chart(balanceOverTime) { point in
                            LineMark(
                                x: .value("Date", point.date),
                                y: .value("Balance", point.balance)
                            )
                            .foregroundStyle(.blue)
                            .interpolationMethod(.stepEnd)
                        }
                        .frame(height: 200)
                        .padding()
                    }

                    Picker("Type", selection: $filterType) {
                        Text("All").tag(TransactionType?.none)
                        ForEach(TransactionType.allCases, id: \.self) { type in
                            Text(type.rawValue.capitalized).tag(TransactionType?.some(type))
                        }
                    }
                    .pickerStyle(.segmented)
                    .padding(.horizontal)

                    LazyVStack(spacing: 4) {
                        ForEach(filteredTransactions) { transaction in
                            TransactionRowView(transaction: transaction, currencyCode: currencyCode)
                                .padding(.horizontal)
                        }
                    }
                }
            }
        }
        .onAppear {
            if selectedAccount == nil { selectedAccount = accounts.first }
        }
    }

    private var summaryCards: some View {
        HStack(spacing: 12) {
            summaryCard(title: "Inflows", amount: totalInflows, color: .green)
            summaryCard(title: "Outflows", amount: totalOutflows, color: .red)
            summaryCard(title: "Net", amount: netChange, color: netChange >= 0 ? .green : .red)
        }
        .padding(.horizontal)
    }

    private func summaryCard(title: String, amount: Decimal, color: Color) -> some View {
        VStack(spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundColor(.secondary)
            Text(CurrencyHelper.format(amount, currencyCode: currencyCode))
                .font(.subheadline.bold())
                .foregroundColor(color)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12)
        .background(Color(.secondarySystemBackground))
        .cornerRadius(8)
    }
}
