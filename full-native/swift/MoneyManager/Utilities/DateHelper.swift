import Foundation

struct DateHelper {
    static let calendar = Calendar.current

    static func startOfMonth(_ date: Date = Date()) -> Date {
        calendar.date(from: calendar.dateComponents([.year, .month], from: date))!
    }

    static func endOfMonth(_ date: Date = Date()) -> Date {
        calendar.date(byAdding: DateComponents(month: 1, day: -1), to: startOfMonth(date))!
    }

    static func yearMonthString(from date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM"
        return formatter.string(from: date)
    }

    static func displayDate(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "EEE, MMM d"
        return formatter.string(from: date)
    }

    static func monthYearDisplay(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM yyyy"
        return formatter.string(from: date)
    }

    static func dateOnly(from date: Date) -> Date {
        calendar.startOfDay(for: date)
    }

    static func monthsAgo(_ months: Int, from date: Date = Date()) -> Date {
        calendar.date(byAdding: .month, value: -months, to: date)!
    }

    static func weeksAgo(_ weeks: Int, from date: Date = Date()) -> Date {
        calendar.date(byAdding: .weekOfYear, value: -weeks, to: date)!
    }

    static func adjustedDay(_ day: Int, inMonth month: Int, year: Int) -> Int {
        var components = DateComponents()
        components.year = year
        components.month = month
        let range = calendar.range(of: .day, in: .month, for: calendar.date(from: components)!)!
        return min(day, range.upperBound - 1)
    }
}
