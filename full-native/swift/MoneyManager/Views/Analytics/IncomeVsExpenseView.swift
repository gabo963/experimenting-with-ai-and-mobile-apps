import SwiftUI
import SwiftData
import Charts

struct IncomeVsExpenseView: View {
    let currencyCode: String

    @Query(sort: \Transaction.date)
    private var allTransactions: [Transaction]

    @State private var monthCount = 12

    private struct MonthlyData: Identifiable {
        let id = UUID()
        let month: String
        let income: Double
        let expenses: Double
        var net: Double { income - expenses }
    }

    private var monthlyData: [MonthlyData] {
        let calendar = Calendar.current
        let now = Date()

        return (0..<monthCount).reversed().map { offset -> MonthlyData in
            let monthDate = calendar.date(byAdding: .month, value: -offset, to: now)!
            let start = DateHelper.startOfMonth(monthDate)
            let end = DateHelper.endOfMonth(monthDate)

            let monthTx = allTransactions.filter { $0.date >= start && $0.date <= end }

            let income = monthTx
                .filter { $0.transactionType == .income }
                .reduce(Decimal(0)) { $0 + $1.amount }

            let expenses = monthTx
                .filter { $0.transactionType == .expense }
                .reduce(Decimal(0)) { $0 + $1.amount }

            let formatter = DateFormatter()
            formatter.dateFormat = "MMM"
            let label = formatter.string(from: monthDate)

            return MonthlyData(
                month: label,
                income: NSDecimalNumber(decimal: income).doubleValue,
                expenses: NSDecimalNumber(decimal: expenses).doubleValue
            )
        }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                if !monthlyData.isEmpty {
                    Chart {
                        ForEach(monthlyData) { data in
                            BarMark(
                                x: .value("Month", data.month),
                                y: .value("Amount", data.income)
                            )
                            .foregroundStyle(.green)
                            .position(by: .value("Type", "Income"))

                            BarMark(
                                x: .value("Month", data.month),
                                y: .value("Amount", data.expenses)
                            )
                            .foregroundStyle(.red)
                            .position(by: .value("Type", "Expenses"))
                        }
                    }
                    .chartForegroundStyleScale([
                        "Income": Color.green,
                        "Expenses": Color.red
                    ])
                    .frame(height: 300)
                    .padding()

                    VStack(spacing: 8) {
                        ForEach(monthlyData) { data in
                            HStack {
                                Text(data.month)
                                    .font(.subheadline)
                                    .frame(width: 40, alignment: .leading)

                                Spacer()

                                VStack(alignment: .trailing, spacing: 2) {
                                    Text("+\(CurrencyHelper.format(Decimal(data.income), currencyCode: currencyCode))")
                                        .font(.caption)
                                        .foregroundColor(.green)
                                    Text("-\(CurrencyHelper.format(Decimal(data.expenses), currencyCode: currencyCode))")
                                        .font(.caption)
                                        .foregroundColor(.red)
                                }

                                Text(data.net >= 0 ? "+" : "")
                                    .font(.caption) +
                                Text(CurrencyHelper.format(Decimal(data.net), currencyCode: currencyCode))
                                    .font(.caption.bold())
                                    .foregroundColor(data.net >= 0 ? .green : .red)
                            }
                            .padding(.horizontal)
                        }
                    }
                }
            }
        }
    }
}
