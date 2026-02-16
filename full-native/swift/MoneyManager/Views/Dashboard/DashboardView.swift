import SwiftUI
import SwiftData

struct DashboardView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Query(filter: #Predicate<Account> { $0.statusRaw == "active" },
           sort: \Account.createdAt)
    private var activeAccounts: [Account]

    @Query(sort: \Transaction.date, order: .reverse)
    private var allTransactions: [Transaction]

    @Query(filter: #Predicate<BudgetRule> { _ in true })
    private var budgetRules: [BudgetRule]

    @Query(filter: #Predicate<Category> { $0.typeRaw == "expense" },
           sort: \Category.sortOrder)
    private var expenseCategories: [Category]

    @State private var showAddTransaction = false
    @State private var showAccountManagement = false

    private var netWorth: Decimal {
        activeAccounts.reduce(Decimal(0)) { total, account in
            if account.accountType == .creditCard {
                return total - account.balance
            }
            return total + account.balance
        }
    }

    private var recentTransactions: [Transaction] {
        Array(allTransactions.prefix(5))
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    netWorthCard
                    accountsSummarySection
                    budgetAlertsSection
                    recentTransactionsSection
                }
                .padding()
            }
            .navigationTitle("Dashboard")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAccountManagement = true
                    } label: {
                        Image(systemName: "gearshape")
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAddTransaction = true
                    } label: {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                }
            }
            .sheet(isPresented: $showAddTransaction) {
                AddTransactionView(currencyCode: currencyCode)
            }
            .sheet(isPresented: $showAccountManagement) {
                AccountManagementView(currencyCode: currencyCode)
            }
        }
    }

    private var netWorthCard: some View {
        VStack(spacing: 8) {
            Text("Net Worth")
                .font(.subheadline)
                .foregroundColor(.secondary)
            Text(CurrencyHelper.format(netWorth, currencyCode: currencyCode))
                .font(.system(size: 36, weight: .bold, design: .rounded))
                .foregroundColor(netWorth >= 0 ? .primary : .red)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 24)
        .background(Color(.systemBackground))
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.05), radius: 8, y: 4)
    }

    private var accountsSummarySection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Accounts")
                .font(.headline)

            ForEach(activeAccounts) { account in
                NavigationLink {
                    AccountDetailView(account: account, currencyCode: currencyCode)
                } label: {
                    accountRow(account)
                }
                .buttonStyle(.plain)
            }
        }
    }

    private func accountRow(_ account: Account) -> some View {
        HStack {
            Image(systemName: account.accountType.iconName)
                .foregroundColor(.accentColor)
                .frame(width: 32)

            VStack(alignment: .leading, spacing: 2) {
                Text(account.name)
                    .font(.subheadline.bold())
                Text(account.accountType.displayName)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }

            Spacer()

            VStack(alignment: .trailing, spacing: 2) {
                if account.accountType == .creditCard {
                    Text(CurrencyHelper.format(account.balance, currencyCode: currencyCode))
                        .font(.subheadline.bold())
                        .foregroundColor(.red)
                    Text("of \(CurrencyHelper.format(account.creditLimit, currencyCode: currencyCode))")
                        .font(.caption)
                        .foregroundColor(.secondary)
                } else {
                    Text(CurrencyHelper.format(account.balance, currencyCode: currencyCode))
                        .font(.subheadline.bold())
                        .foregroundColor(account.balance < 0 ? .red : .primary)
                }
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }

    private var budgetAlertsSection: some View {
        let currentYM = BudgetRule.currentYearMonth()
        let alerts = budgetAlerts(yearMonth: currentYM)

        return Group {
            if !alerts.isEmpty {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Budget Alerts")
                        .font(.headline)

                    ForEach(alerts, id: \.category.persistentModelID) { alert in
                        HStack {
                            Image(systemName: alert.category.iconName)
                                .foregroundColor(alert.isOver ? .red : .orange)
                                .frame(width: 24)

                            Text(alert.category.name)
                                .font(.subheadline)

                            Spacer()

                            Text("\(CurrencyHelper.format(alert.spent, currencyCode: currencyCode)) / \(CurrencyHelper.format(alert.limit, currencyCode: currencyCode))")
                                .font(.caption)
                                .foregroundColor(alert.isOver ? .red : .orange)
                        }
                        .padding(.horizontal)
                        .padding(.vertical, 8)
                        .background(alert.isOver ? Color.red.opacity(0.1) : Color.orange.opacity(0.1))
                        .cornerRadius(8)
                    }
                }
            }
        }
    }

    private struct BudgetAlert {
        let category: Category
        let spent: Decimal
        let limit: Decimal
        var percentage: Double {
            guard limit > 0 else { return 0 }
            return NSDecimalNumber(decimal: spent / limit * 100).doubleValue
        }
        var isOver: Bool { percentage >= 100 }
    }

    private func budgetAlerts(yearMonth: String) -> [BudgetAlert] {
        let currentRules = budgetRules.filter { $0.yearMonth == yearMonth }
        return currentRules.compactMap { rule -> BudgetAlert? in
            guard let category = rule.category else { return nil }
            let spent = TransactionService.budgetSpent(context: modelContext, category: category, yearMonth: yearMonth)
            let percentage = rule.monthlyLimit > 0
                ? NSDecimalNumber(decimal: spent / rule.monthlyLimit * 100).doubleValue
                : 0
            guard percentage >= 80 else { return nil }
            return BudgetAlert(category: category, spent: spent, limit: rule.monthlyLimit)
        }
        .sorted { $0.percentage > $1.percentage }
    }

    private var recentTransactionsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Recent Transactions")
                .font(.headline)

            if recentTransactions.isEmpty {
                Text("No transactions yet")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                    .frame(maxWidth: .infinity, alignment: .center)
                    .padding()
            } else {
                ForEach(recentTransactions) { transaction in
                    TransactionRowView(transaction: transaction, currencyCode: currencyCode)
                }
            }
        }
    }
}
