import SwiftUI
import SwiftData
import Charts

struct SpendingTrendsView: View {
    let currencyCode: String

    @Query(sort: \Transaction.date)
    private var allTransactions: [Transaction]

    @State private var granularity: Granularity = .monthly

    enum Granularity: String, CaseIterable {
        case weekly = "Weekly"
        case monthly = "Monthly"
    }

    private struct PeriodData: Identifiable {
        let id = UUID()
        let label: String
        let amount: Double
        let date: Date
    }

    private var trendData: [PeriodData] {
        let calendar = Calendar.current
        let now = Date()

        switch granularity {
        case .weekly:
            return (0..<12).reversed().map { offset -> PeriodData in
                let weekStart = calendar.date(byAdding: .weekOfYear, value: -offset, to: now)!
                let start = calendar.dateInterval(of: .weekOfYear, for: weekStart)!.start
                let end = calendar.dateInterval(of: .weekOfYear, for: weekStart)!.end

                let total = allTransactions
                    .filter { $0.transactionType == .expense && $0.date >= start && $0.date < end }
                    .reduce(Decimal(0)) { $0 + $1.amount }

                let formatter = DateFormatter()
                formatter.dateFormat = "M/d"
                return PeriodData(
                    label: formatter.string(from: start),
                    amount: NSDecimalNumber(decimal: total).doubleValue,
                    date: start
                )
            }

        case .monthly:
            return (0..<12).reversed().map { offset -> PeriodData in
                let monthDate = calendar.date(byAdding: .month, value: -offset, to: now)!
                let start = DateHelper.startOfMonth(monthDate)
                let end = DateHelper.endOfMonth(monthDate)

                let total = allTransactions
                    .filter { $0.transactionType == .expense && $0.date >= start && $0.date <= end }
                    .reduce(Decimal(0)) { $0 + $1.amount }

                let formatter = DateFormatter()
                formatter.dateFormat = "MMM"
                return PeriodData(
                    label: formatter.string(from: monthDate),
                    amount: NSDecimalNumber(decimal: total).doubleValue,
                    date: start
                )
            }
        }
    }

    private var currentPeriodAmount: Decimal {
        Decimal(trendData.last?.amount ?? 0)
    }

    private var previousPeriodAmount: Decimal {
        guard trendData.count >= 2 else { return 0 }
        return Decimal(trendData[trendData.count - 2].amount)
    }

    private var trendPercentage: Double {
        guard previousPeriodAmount > 0 else { return 0 }
        return NSDecimalNumber(decimal: (currentPeriodAmount - previousPeriodAmount) / previousPeriodAmount * 100).doubleValue
    }

    private var trendDirection: String {
        if abs(trendPercentage) <= 5 { return "stable" }
        return trendPercentage > 0 ? "up" : "down"
    }

    private var trendIcon: String {
        switch trendDirection {
        case "up": return "arrow.up.right"
        case "down": return "arrow.down.right"
        default: return "arrow.right"
        }
    }

    private var trendColor: Color {
        switch trendDirection {
        case "up": return .red
        case "down": return .green
        default: return .secondary
        }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                Picker("Granularity", selection: $granularity) {
                    ForEach(Granularity.allCases, id: \.self) { g in
                        Text(g.rawValue).tag(g)
                    }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)

                HStack(spacing: 16) {
                    VStack(alignment: .leading) {
                        Text("Current Period")
                            .font(.caption)
                            .foregroundColor(.secondary)
                        Text(CurrencyHelper.format(currentPeriodAmount, currencyCode: currencyCode))
                            .font(.title3.bold())
                    }

                    Spacer()

                    HStack(spacing: 4) {
                        Image(systemName: trendIcon)
                            .foregroundColor(trendColor)
                        Text("\(String(format: "%.1f", abs(trendPercentage)))%")
                            .font(.subheadline.bold())
                            .foregroundColor(trendColor)
                    }
                }
                .padding(.horizontal)

                Chart(trendData) { data in
                    LineMark(
                        x: .value("Period", data.label),
                        y: .value("Amount", data.amount)
                    )
                    .foregroundStyle(.blue)
                    .interpolationMethod(.catmullRom)

                    AreaMark(
                        x: .value("Period", data.label),
                        y: .value("Amount", data.amount)
                    )
                    .foregroundStyle(.blue.opacity(0.1))
                    .interpolationMethod(.catmullRom)

                    PointMark(
                        x: .value("Period", data.label),
                        y: .value("Amount", data.amount)
                    )
                    .foregroundStyle(.blue)
                }
                .frame(height: 250)
                .padding()

                VStack(alignment: .leading, spacing: 4) {
                    Text("Previous: \(CurrencyHelper.format(previousPeriodAmount, currencyCode: currencyCode))")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Text("Current: \(CurrencyHelper.format(currentPeriodAmount, currencyCode: currencyCode))")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                .padding(.horizontal)
            }
        }
    }
}
