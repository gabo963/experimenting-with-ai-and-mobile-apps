import Foundation
import SwiftData

@Model
final class AppSettings {
    var currencyCode: String
    var hasCompletedSetup: Bool
    var createdAt: Date

    init(currencyCode: String = "USD", hasCompletedSetup: Bool = false) {
        self.currencyCode = currencyCode
        self.hasCompletedSetup = hasCompletedSetup
        self.createdAt = Date()
    }
}
