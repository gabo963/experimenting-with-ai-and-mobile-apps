import SwiftUI

struct MainTabView: View {
    let currencyCode: String
    @State private var selectedTab = 0
    @State private var showAddTransaction = false

    var body: some View {
        ZStack(alignment: .bottom) {
            TabView(selection: $selectedTab) {
                DashboardView(currencyCode: currencyCode)
                    .tabItem {
                        Label("Home", systemImage: "house.fill")
                    }
                    .tag(0)

                TransactionListView(currencyCode: currencyCode)
                    .tabItem {
                        Label("Transactions", systemImage: "list.bullet")
                    }
                    .tag(1)

                Color.clear
                    .tabItem {
                        Label("Add", systemImage: "plus.circle.fill")
                    }
                    .tag(2)

                BudgetListView(currencyCode: currencyCode)
                    .tabItem {
                        Label("Budgets", systemImage: "chart.bar.fill")
                    }
                    .tag(3)

                AnalyticsView(currencyCode: currencyCode)
                    .tabItem {
                        Label("Analytics", systemImage: "chart.pie.fill")
                    }
                    .tag(4)
            }
            .onChange(of: selectedTab) { _, newValue in
                if newValue == 2 {
                    showAddTransaction = true
                    selectedTab = 0
                }
            }
        }
        .sheet(isPresented: $showAddTransaction) {
            AddTransactionView(currencyCode: currencyCode)
        }
    }
}
