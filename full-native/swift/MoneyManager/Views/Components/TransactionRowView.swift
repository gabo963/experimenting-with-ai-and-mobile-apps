import SwiftUI

struct TransactionRowView: View {
    let transaction: Transaction
    let currencyCode: String

    private var categoryColor: Color {
        guard let hex = transaction.primaryCategory?.colorHex else { return .gray }
        return Color(hex: hex)
    }

    private var categoryIcon: String {
        transaction.primaryCategory?.iconName ?? "questionmark.circle"
    }

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: categoryIcon)
                .foregroundColor(.white)
                .frame(width: 36, height: 36)
                .background(categoryColor)
                .cornerRadius(8)

            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    if !transaction.merchant.isEmpty {
                        Text(transaction.merchant)
                            .font(.subheadline.bold())
                            .lineLimit(1)
                    } else if !transaction.note.isEmpty {
                        Text(transaction.note)
                            .font(.subheadline.bold())
                            .lineLimit(1)
                    } else {
                        Text(transaction.primaryCategory?.name ?? "Transaction")
                            .font(.subheadline.bold())
                            .lineLimit(1)
                    }
                }

                HStack(spacing: 4) {
                    Text(DateHelper.displayDate(transaction.date))
                        .font(.caption)
                        .foregroundColor(.secondary)

                    if let account = transaction.sourceAccount ?? transaction.destinationAccount {
                        Text("\u{00B7} \(account.name)")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                }
            }

            Spacer()

            amountLabel
        }
        .padding(.vertical, 4)
    }

    private var amountLabel: some View {
        Group {
            switch transaction.transactionType {
            case .expense:
                Text("-\(CurrencyHelper.format(transaction.amount, currencyCode: currencyCode))")
                    .foregroundColor(.red)
            case .income:
                Text("+\(CurrencyHelper.format(transaction.amount, currencyCode: currencyCode))")
                    .foregroundColor(.green)
            case .transfer:
                Text(CurrencyHelper.format(transaction.amount, currencyCode: currencyCode))
                    .foregroundColor(.blue)
            }
        }
        .font(.subheadline.bold())
    }
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 128, 128, 128)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}
