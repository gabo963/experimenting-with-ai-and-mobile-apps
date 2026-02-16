import Foundation

struct CurrencyHelper {
    static let supportedCurrencies: [(code: String, name: String, symbol: String)] = [
        ("USD", "US Dollar", "$"),
        ("EUR", "Euro", "\u{20AC}"),
        ("GBP", "British Pound", "\u{00A3}"),
        ("CAD", "Canadian Dollar", "CA$"),
        ("AUD", "Australian Dollar", "A$"),
        ("JPY", "Japanese Yen", "\u{00A5}"),
        ("CHF", "Swiss Franc", "CHF"),
        ("CNY", "Chinese Yuan", "\u{00A5}"),
        ("INR", "Indian Rupee", "\u{20B9}"),
        ("MXN", "Mexican Peso", "MX$"),
        ("BRL", "Brazilian Real", "R$"),
        ("KRW", "South Korean Won", "\u{20A9}"),
        ("SEK", "Swedish Krona", "kr"),
        ("NOK", "Norwegian Krone", "kr"),
        ("DKK", "Danish Krone", "kr"),
        ("NZD", "New Zealand Dollar", "NZ$"),
        ("SGD", "Singapore Dollar", "S$"),
        ("HKD", "Hong Kong Dollar", "HK$"),
        ("COP", "Colombian Peso", "COL$"),
        ("ARS", "Argentine Peso", "AR$"),
        ("CLP", "Chilean Peso", "CL$"),
        ("PEN", "Peruvian Sol", "S/."),
        ("PLN", "Polish Zloty", "z\u{0142}"),
        ("TRY", "Turkish Lira", "\u{20BA}"),
        ("THB", "Thai Baht", "\u{0E3F}"),
        ("ZAR", "South African Rand", "R"),
        ("PHP", "Philippine Peso", "\u{20B1}"),
        ("TWD", "Taiwan Dollar", "NT$"),
        ("ILS", "Israeli Shekel", "\u{20AA}"),
        ("RUB", "Russian Ruble", "\u{20BD}")
    ]

    static func formatter(for currencyCode: String) -> NumberFormatter {
        let formatter = NumberFormatter()
        formatter.numberStyle = .currency
        formatter.currencyCode = currencyCode
        formatter.maximumFractionDigits = currencyUsesDecimals(currencyCode) ? 2 : 0
        formatter.minimumFractionDigits = currencyUsesDecimals(currencyCode) ? 2 : 0
        return formatter
    }

    static func currencyUsesDecimals(_ code: String) -> Bool {
        let noDecimalCurrencies = ["JPY", "KRW", "CLP"]
        return !noDecimalCurrencies.contains(code)
    }

    static func format(_ amount: Decimal, currencyCode: String) -> String {
        let fmt = formatter(for: currencyCode)
        return fmt.string(from: amount as NSDecimalNumber) ?? "\(amount)"
    }

    static func symbol(for currencyCode: String) -> String {
        supportedCurrencies.first { $0.code == currencyCode }?.symbol ?? currencyCode
    }
}
