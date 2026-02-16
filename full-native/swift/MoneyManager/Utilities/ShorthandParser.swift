import Foundation

struct ParsedExpense {
    var amount: Decimal?
    var categoryName: String?
    var merchant: String?
    var accountName: String?
    var note: String?
}

struct ShorthandParser {
    let categories: [Category]
    let merchants: [String]
    let accounts: [Account]
    let categoryUsageCounts: [String: Int]

    func parse(_ input: String) -> ParsedExpense {
        let trimmed = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return ParsedExpense() }

        var result = ParsedExpense()

        let amountRegex = try? NSRegularExpression(pattern: #"[$€£]?\d+\.?\d{0,2}"#)
        let nsRange = NSRange(trimmed.startIndex..., in: trimmed)
        if let match = amountRegex?.firstMatch(in: trimmed, range: nsRange),
           let range = Range(match.range, in: trimmed) {
            let amountStr = String(trimmed[range])
                .replacingOccurrences(of: "$", with: "")
                .replacingOccurrences(of: "\u{20AC}", with: "")
                .replacingOccurrences(of: "\u{00A3}", with: "")
            result.amount = Decimal(string: amountStr)
        }

        let lowered = trimmed.lowercased()

        if let fromRange = lowered.range(of: " from ") {
            let accountPart = String(lowered[fromRange.upperBound...]).trimmingCharacters(in: .whitespaces)
            if let match = accounts.first(where: { $0.name.lowercased() == accountPart }) {
                result.accountName = match.name
            }
        }

        if let atRange = lowered.range(of: " at ") {
            let fromKeyword = lowered.range(of: " from ")
            let endIndex = fromKeyword?.lowerBound ?? lowered.endIndex
            let merchantPart = String(lowered[atRange.upperBound..<endIndex]).trimmingCharacters(in: .whitespaces)
            result.merchant = merchantPart
        }

        let wordsRaw = trimmed.components(separatedBy: .whitespaces).filter { !$0.isEmpty }
        let words = wordsRaw
            .map { $0.lowercased() }
            .filter { word in
                let clean = word.replacingOccurrences(of: "$", with: "")
                    .replacingOccurrences(of: "\u{20AC}", with: "")
                    .replacingOccurrences(of: "\u{00A3}", with: "")
                if Decimal(string: clean) != nil { return false }
                if word == "at" || word == "from" { return false }
                if result.merchant?.lowercased().contains(word) == true { return false }
                if result.accountName?.lowercased().contains(word) == true { return false }
                return true
            }

        for word in words {
            if let matched = matchCategory(word) {
                result.categoryName = matched.name
                break
            }
        }

        if result.categoryName == nil && result.merchant == nil {
            let nonAmountWords = words.filter { word in
                let clean = word.replacingOccurrences(of: "$", with: "")
                if Decimal(string: clean) != nil { return false }
                return true
            }
            if let firstWord = nonAmountWords.first {
                if let knownMerchant = merchants.first(where: { $0.lowercased() == firstWord }) {
                    result.merchant = knownMerchant
                } else {
                    result.merchant = firstWord
                }
            }
        }

        return result
    }

    private func matchCategory(_ keyword: String) -> Category? {
        let lowered = keyword.lowercased()

        let exactMatches = categories.filter { $0.name.lowercased() == lowered }
        if let best = pickBestCategory(exactMatches) { return best }

        let partialMatches = categories.filter { $0.name.lowercased().hasPrefix(lowered) }
        if let best = pickBestCategory(partialMatches) { return best }

        let keywordMap: [String: String] = [
            "coffee": "Dining Out",
            "rent": "Housing",
            "uber": "Transport",
            "lyft": "Transport",
            "gas": "Transport",
            "gym": "Health",
            "netflix": "Subscriptions",
            "spotify": "Subscriptions",
            "electric": "Utilities",
            "water": "Utilities",
            "internet": "Utilities",
            "phone": "Utilities"
        ]

        if let mappedName = keywordMap[lowered] {
            return categories.first { $0.name == mappedName }
        }

        return nil
    }

    private func pickBestCategory(_ matches: [Category]) -> Category? {
        guard !matches.isEmpty else { return nil }
        if matches.count == 1 { return matches[0] }

        let sorted = matches.sorted { a, b in
            let countA = categoryUsageCounts[a.name] ?? 0
            let countB = categoryUsageCounts[b.name] ?? 0
            if countA != countB { return countA > countB }
            return a.name < b.name
        }
        return sorted.first
    }
}
