import SwiftUI
import SwiftData

struct SetupWizardView: View {
    @Environment(\.modelContext) private var modelContext
    @Query private var settings: [AppSettings]

    @State private var currentStep = 0
    @State private var selectedCurrency = "USD"
    @State private var accountName = ""
    @State private var accountType: AccountType = .debitChecking
    @State private var openingBalance = ""
    @State private var creditLimit = ""

    private var appSettings: AppSettings? { settings.first }

    var body: some View {
        NavigationStack {
            VStack {
                stepIndicator

                TabView(selection: $currentStep) {
                    currencyStep.tag(0)
                    accountStep.tag(1)
                    recurringStep.tag(2)
                }
                .tabViewStyle(.page(indexDisplayMode: .never))
                .animation(.easeInOut, value: currentStep)
            }
            .navigationTitle("Welcome")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var stepIndicator: some View {
        HStack(spacing: 8) {
            ForEach(0..<3) { index in
                Circle()
                    .fill(index <= currentStep ? Color.accentColor : Color.gray.opacity(0.3))
                    .frame(width: 10, height: 10)
            }
        }
        .padding(.top)
    }

    private var currencyStep: some View {
        VStack(spacing: 24) {
            Spacer()

            Image(systemName: "dollarsign.circle.fill")
                .font(.system(size: 64))
                .foregroundColor(.accentColor)

            Text("Select Your Currency")
                .font(.title2.bold())

            Text("This cannot be changed later.")
                .font(.subheadline)
                .foregroundColor(.secondary)

            Picker("Currency", selection: $selectedCurrency) {
                ForEach(CurrencyHelper.supportedCurrencies, id: \.code) { currency in
                    Text("\(currency.code) - \(currency.symbol)")
                        .tag(currency.code)
                }
            }
            .pickerStyle(.wheel)
            .frame(height: 150)

            Spacer()

            Button("Continue") {
                currentStep = 1
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
        }
        .padding()
    }

    private var accountStep: some View {
        VStack(spacing: 20) {
            Spacer()

            Image(systemName: "building.columns.fill")
                .font(.system(size: 48))
                .foregroundColor(.accentColor)

            Text("Create Your First Account")
                .font(.title2.bold())

            VStack(spacing: 16) {
                TextField("Account Name", text: $accountName)
                    .textFieldStyle(.roundedBorder)

                Picker("Account Type", selection: $accountType) {
                    ForEach(AccountType.allCases) { type in
                        Text(type.displayName).tag(type)
                    }
                }
                .pickerStyle(.segmented)

                TextField("Opening Balance", text: $openingBalance)
                    .textFieldStyle(.roundedBorder)
                    .keyboardType(.decimalPad)

                if accountType.hasCreditLimit {
                    TextField("Credit Limit", text: $creditLimit)
                        .textFieldStyle(.roundedBorder)
                        .keyboardType(.decimalPad)
                }
            }
            .padding(.horizontal)

            Spacer()

            Button("Continue") {
                createAccount()
                currentStep = 2
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .disabled(accountName.isEmpty || openingBalance.isEmpty)
        }
        .padding()
    }

    private var recurringStep: some View {
        VStack(spacing: 24) {
            Spacer()

            Image(systemName: "arrow.triangle.2.circlepath.circle.fill")
                .font(.system(size: 48))
                .foregroundColor(.accentColor)

            Text("Recurring Income")
                .font(.title2.bold())

            Text("Do you have regular income like a paycheck? You can set this up later from the app.")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)

            Spacer()

            VStack(spacing: 12) {
                Button("Skip for Now") {
                    completeSetup()
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.large)
            }
        }
        .padding()
    }

    private func createAccount() {
        let balance = Decimal(string: openingBalance) ?? 0
        let limit = Decimal(string: creditLimit) ?? 0
        let account = Account(
            name: accountName,
            accountType: accountType,
            balance: balance,
            creditLimit: limit
        )
        modelContext.insert(account)
        try? modelContext.save()
    }

    private func completeSetup() {
        if let appSettings {
            appSettings.currencyCode = selectedCurrency
            appSettings.hasCompletedSetup = true
            try? modelContext.save()
        }
    }
}
