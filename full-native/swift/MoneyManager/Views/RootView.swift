import SwiftUI
import SwiftData

struct RootView: View {
    @Environment(\.modelContext) private var modelContext
    @Query private var settings: [AppSettings]
    @State private var recurringNotification: String?
    @State private var showRecurringAlert = false

    private var appSettings: AppSettings? { settings.first }

    var body: some View {
        Group {
            if let appSettings, appSettings.hasCompletedSetup {
                MainTabView(currencyCode: appSettings.currencyCode)
                    .onAppear { processRecurringRules() }
            } else {
                SetupWizardView()
            }
        }
        .onAppear {
            CategorySeeder.seedIfNeeded(context: modelContext)
            ensureSettingsExist()
        }
        .alert("Recurring Transactions", isPresented: $showRecurringAlert) {
            Button("OK") { }
        } message: {
            Text(recurringNotification ?? "")
        }
    }

    private func ensureSettingsExist() {
        if settings.isEmpty {
            let newSettings = AppSettings()
            modelContext.insert(newSettings)
            try? modelContext.save()
        }
    }

    private func processRecurringRules() {
        guard let currencyCode = appSettings?.currencyCode else { return }
        let result = RecurringService.processAllRules(
            context: modelContext,
            currencyCode: currencyCode
        )
        if result.count > 0 {
            let joined = result.descriptions.joined(separator: "\n")
            recurringNotification = "Created \(result.count) recurring transaction\(result.count == 1 ? "" : "s"):\n\(joined)"
            showRecurringAlert = true
        }
    }
}
