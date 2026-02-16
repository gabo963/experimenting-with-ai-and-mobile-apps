import SwiftUI
import SwiftData
import Charts

struct AnalyticsView: View {
    let currencyCode: String
    @State private var selectedSection = 0

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                Picker("Section", selection: $selectedSection) {
                    Text("By Category").tag(0)
                    Text("Income vs Expense").tag(1)
                    Text("Trends").tag(2)
                    Text("Accounts").tag(3)
                }
                .pickerStyle(.segmented)
                .padding()

                switch selectedSection {
                case 0: SpendingByCategoryView(currencyCode: currencyCode)
                case 1: IncomeVsExpenseView(currencyCode: currencyCode)
                case 2: SpendingTrendsView(currencyCode: currencyCode)
                case 3: AccountBreakdownView(currencyCode: currencyCode)
                default: EmptyView()
                }
            }
            .navigationTitle("Analytics")
        }
    }
}
