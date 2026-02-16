import SwiftUI
import SwiftData

struct AccountManagementView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(sort: \Account.createdAt)
    private var allAccounts: [Account]

    @State private var showAddAccount = false
    @State private var showCategoryManagement = false
    @State private var showRecurringRules = false

    private var activeAccounts: [Account] { allAccounts.filter { $0.isActive } }
    private var closedAccounts: [Account] { allAccounts.filter { !$0.isActive } }

    var body: some View {
        NavigationStack {
            List {
                Section("Active Accounts") {
                    ForEach(activeAccounts) { account in
                        NavigationLink {
                            AccountDetailView(account: account, currencyCode: currencyCode)
                        } label: {
                            accountRow(account)
                        }
                        .swipeActions(edge: .trailing) {
                            if activeAccounts.count > 1 {
                                Button("Close", role: .destructive) {
                                    account.status = .closed
                                    try? modelContext.save()
                                }
                            }
                        }
                    }
                }

                if !closedAccounts.isEmpty {
                    Section("Closed Accounts") {
                        ForEach(closedAccounts) { account in
                            accountRow(account)
                                .opacity(0.6)
                        }
                    }
                }

                Section {
                    Button {
                        showCategoryManagement = true
                    } label: {
                        Label("Manage Categories", systemImage: "tag.fill")
                    }

                    Button {
                        showRecurringRules = true
                    } label: {
                        Label("Recurring Rules", systemImage: "arrow.triangle.2.circlepath")
                    }
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAddAccount = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(isPresented: $showAddAccount) {
                AddAccountView(currencyCode: currencyCode)
            }
            .sheet(isPresented: $showCategoryManagement) {
                CategoryManagementView()
            }
            .sheet(isPresented: $showRecurringRules) {
                RecurringRulesView(currencyCode: currencyCode)
            }
        }
    }

    private func accountRow(_ account: Account) -> some View {
        HStack {
            Image(systemName: account.accountType.iconName)
                .foregroundColor(.accentColor)
                .frame(width: 28)

            VStack(alignment: .leading, spacing: 2) {
                Text(account.name)
                    .font(.subheadline.bold())
                Text(account.accountType.displayName)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }

            Spacer()

            Text(CurrencyHelper.format(account.balance, currencyCode: currencyCode))
                .font(.subheadline)
                .foregroundColor(account.balance < 0 ? .red : .primary)
        }
    }
}
