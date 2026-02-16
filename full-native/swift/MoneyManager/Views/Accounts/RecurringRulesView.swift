import SwiftUI
import SwiftData

struct RecurringRulesView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(sort: \RecurringRule.createdAt, order: .reverse)
    private var rules: [RecurringRule]

    @State private var showAddRule = false

    private var activeRules: [RecurringRule] { rules.filter { $0.isActive } }
    private var pausedRules: [RecurringRule] { rules.filter { !$0.isActive } }

    var body: some View {
        NavigationStack {
            List {
                if !activeRules.isEmpty {
                    Section("Active") {
                        ForEach(activeRules) { rule in
                            recurringRuleRow(rule)
                        }
                    }
                }

                if !pausedRules.isEmpty {
                    Section("Paused") {
                        ForEach(pausedRules) { rule in
                            recurringRuleRow(rule)
                                .opacity(0.6)
                        }
                    }
                }

                if rules.isEmpty {
                    Section {
                        Text("No recurring rules set up")
                            .foregroundColor(.secondary)
                    }
                }
            }
            .navigationTitle("Recurring Rules")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAddRule = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(isPresented: $showAddRule) {
                AddRecurringRuleView(currencyCode: currencyCode)
            }
        }
    }

    private func recurringRuleRow(_ rule: RecurringRule) -> some View {
        HStack {
            Image(systemName: rule.transactionType == .income ? "arrow.down.circle.fill" : "arrow.up.circle.fill")
                .foregroundColor(rule.transactionType == .income ? .green : .red)

            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(rule.merchant.isEmpty ? (rule.category?.name ?? "Rule") : rule.merchant)
                        .font(.subheadline.bold())
                    if !rule.isActive {
                        Text("PAUSED")
                            .font(.caption2)
                            .padding(.horizontal, 4)
                            .padding(.vertical, 1)
                            .background(Color.orange.opacity(0.2))
                            .cornerRadius(4)
                    }
                }
                Text("\(rule.frequency.displayName) \u{00B7} Day \(rule.dayOfRecurrence)")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }

            Spacer()

            Text(CurrencyHelper.format(rule.amount, currencyCode: currencyCode))
                .font(.subheadline.bold())
        }
        .swipeActions(edge: .trailing) {
            Button(role: .destructive) {
                modelContext.delete(rule)
                try? modelContext.save()
            } label: {
                Label("Delete", systemImage: "trash")
            }

            Button {
                rule.recurringStatus = rule.isActive ? .paused : .active
                if !rule.isActive {
                    rule.lastProcessedDate = Date()
                }
                try? modelContext.save()
            } label: {
                Label(rule.isActive ? "Pause" : "Resume",
                      systemImage: rule.isActive ? "pause.circle" : "play.circle")
            }
            .tint(rule.isActive ? .orange : .green)
        }
    }
}
