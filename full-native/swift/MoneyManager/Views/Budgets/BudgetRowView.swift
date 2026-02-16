import SwiftUI

struct BudgetRowView: View {
    let category: Category
    let spent: Decimal
    let limit: Decimal
    let currencyCode: String

    private var percentage: Double {
        guard limit > 0 else { return 0 }
        return NSDecimalNumber(decimal: spent / limit * 100).doubleValue
    }

    private var remaining: Decimal {
        limit - spent
    }

    private var progressColor: Color {
        if percentage >= 100 { return .red }
        if percentage >= 80 { return .orange }
        return .green
    }

    private var statusText: String {
        if remaining < 0 {
            return "Over by \(CurrencyHelper.format(abs(remaining), currencyCode: currencyCode))"
        }
        return "\(CurrencyHelper.format(remaining, currencyCode: currencyCode)) remaining"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: category.iconName)
                    .foregroundColor(Color(hex: category.colorHex))
                    .frame(width: 24)

                Text(category.name)
                    .font(.subheadline.bold())

                Spacer()

                Text("\(CurrencyHelper.format(spent, currencyCode: currencyCode)) / \(CurrencyHelper.format(limit, currencyCode: currencyCode))")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }

            GeometryReader { geometry in
                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(.systemGray5))
                        .frame(height: 8)

                    RoundedRectangle(cornerRadius: 4)
                        .fill(progressColor)
                        .frame(width: min(geometry.size.width * CGFloat(percentage / 100), geometry.size.width), height: 8)
                }
            }
            .frame(height: 8)

            HStack {
                Text(statusText)
                    .font(.caption)
                    .foregroundColor(remaining < 0 ? .red : .secondary)

                Spacer()

                if percentage >= 100 {
                    Label("Over Budget", systemImage: "exclamationmark.triangle.fill")
                        .font(.caption2)
                        .foregroundColor(.red)
                } else if percentage >= 80 {
                    Label("Approaching Limit", systemImage: "exclamationmark.circle.fill")
                        .font(.caption2)
                        .foregroundColor(.orange)
                }
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }
}
