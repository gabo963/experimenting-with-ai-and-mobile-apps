import SwiftUI
import SwiftData
import Charts

struct SpendingByCategoryView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext

    @Query(sort: \Transaction.date, order: .reverse)
    private var allTransactions: [Transaction]

    @State private var timePeriod: TimePeriod = .thisMonth

    enum TimePeriod: String, CaseIterable {
        case thisMonth = "This Month"
        case lastMonth = "Last Month"
        case last3Months = "3 Months"
        case last6Months = "6 Months"
        case last12Months = "12 Months"
    }

    private var dateRange: (Date, Date) {
        let now = Date()
        switch timePeriod {
        case .thisMonth: return (DateHelper.startOfMonth(now), now)
        case .lastMonth:
            let lm = DateHelper.monthsAgo(1, from: now)
            return (DateHelper.startOfMonth(lm), DateHelper.endOfMonth(lm))
        case .last3Months: return (DateHelper.monthsAgo(3, from: now), now)
        case .last6Months: return (DateHelper.monthsAgo(6, from: now), now)
        case .last12Months: return (DateHelper.monthsAgo(12, from: now), now)
        }
    }

    private var categorySpending: [(name: String, color: String, amount: Decimal)] {
        let (start, end) = dateRange
        let expenses = allTransactions.filter {
            $0.transactionType == .expense && $0.date >= start && $0.date <= end
        }

        var spending: [String: (color: String, amount: Decimal)] = [:]
        for tx in expenses {
            for item in tx.lineItems {
                guard let cat = item.category else { continue }
                let existing = spending[cat.name] ?? (color: cat.colorHex, amount: 0)
                spending[cat.name] = (color: existing.color, amount: existing.amount + item.amount)
            }
        }

        return spending.map { (name: $0.key, color: $0.value.color, amount: $0.value.amount) }
            .sorted { $0.amount > $1.amount }
    }

    private var totalSpending: Decimal {
        categorySpending.reduce(Decimal(0)) { $0 + $1.amount }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                Picker("Period", selection: $timePeriod) {
                    ForEach(TimePeriod.allCases, id: \.self) { period in
                        Text(period.rawValue).tag(period)
                    }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)

                if !categorySpending.isEmpty {
                    Chart(categorySpending, id: \.name) { item in
                        SectorMark(
                            angle: .value("Amount", NSDecimalNumber(decimal: item.amount).doubleValue),
                            innerRadius: .ratio(0.5),
                            angularInset: 1
                        )
                        .foregroundStyle(Color(hex: item.color))
                        .annotation(position: .overlay) {
                            let pct = totalSpending > 0
                                ? NSDecimalNumber(decimal: item.amount / totalSpending * 100).doubleValue
                                : 0
                            if pct > 5 {
                                Text("\(Int(pct))%")
                                    .font(.caption2.bold())
                                    .foregroundColor(.white)
                            }
                        }
                    }
                    .frame(height: 250)
                    .padding()

                    VStack(spacing: 8) {
                        ForEach(categorySpending, id: \.name) { item in
                            HStack {
                                Circle()
                                    .fill(Color(hex: item.color))
                                    .frame(width: 12, height: 12)
                                Text(item.name)
                                    .font(.subheadline)
                                Spacer()
                                VStack(alignment: .trailing) {
                                    Text(CurrencyHelper.format(item.amount, currencyCode: currencyCode))
                                        .font(.subheadline.bold())
                                    let pct = totalSpending > 0
                                        ? NSDecimalNumber(decimal: item.amount / totalSpending * 100).doubleValue
                                        : 0
                                    Text("\(String(format: "%.1f", pct))%")
                                        .font(.caption)
                                        .foregroundColor(.secondary)
                                }
                            }
                            .padding(.horizontal)
                        }
                    }
                } else {
                    Text("No spending data for this period")
                        .foregroundColor(.secondary)
                        .padding(.top, 40)
                }
            }
        }
    }
}
