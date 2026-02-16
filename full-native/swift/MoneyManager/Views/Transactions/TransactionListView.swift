import SwiftUI
import SwiftData

struct TransactionListView: View {
    let currencyCode: String
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Transaction.date, order: .reverse)
    private var allTransactions: [Transaction]

    @Query(filter: #Predicate<Category> { _ in true }, sort: \Category.sortOrder)
    private var categories: [Category]

    @Query(filter: #Predicate<Account> { _ in true })
    private var accounts: [Account]

    @State private var searchText = ""
    @State private var selectedType: TransactionType?
    @State private var selectedCategoryIDs: Set<PersistentIdentifier> = []
    @State private var selectedAccountIDs: Set<PersistentIdentifier> = []
    @State private var dateFilter: DateFilterOption = .thisMonth
    @State private var customStartDate = Date()
    @State private var customEndDate = Date()
    @State private var showFilters = false
    @State private var selectedTransaction: Transaction?
    @State private var showEditSheet = false

    enum DateFilterOption: String, CaseIterable {
        case thisMonth = "This Month"
        case lastMonth = "Last Month"
        case last3Months = "Last 3 Months"
        case custom = "Custom"
    }

    private var filteredTransactions: [Transaction] {
        allTransactions.filter { transaction in
            if !searchText.isEmpty {
                let searchLower = searchText.lowercased()
                let matchesMerchant = transaction.merchant.lowercased().contains(searchLower)
                let matchesNote = transaction.note.lowercased().contains(searchLower)
                let matchesAmount = CurrencyHelper.format(transaction.amount, currencyCode: currencyCode).contains(searchText)
                guard matchesMerchant || matchesNote || matchesAmount else { return false }
            }

            if let type = selectedType, transaction.transactionType != type {
                return false
            }

            if !selectedCategoryIDs.isEmpty {
                let txCategoryIDs = transaction.lineItems.compactMap { $0.category?.persistentModelID }
                guard !Set(txCategoryIDs).isDisjoint(with: selectedCategoryIDs) else { return false }
            }

            if !selectedAccountIDs.isEmpty {
                let sourceMatch = transaction.sourceAccount.map { selectedAccountIDs.contains($0.persistentModelID) } ?? false
                let destMatch = transaction.destinationAccount.map { selectedAccountIDs.contains($0.persistentModelID) } ?? false
                guard sourceMatch || destMatch else { return false }
            }

            let (start, end) = dateRange
            guard transaction.date >= start && transaction.date <= end else { return false }

            return true
        }
    }

    private var dateRange: (Date, Date) {
        let now = Date()
        switch dateFilter {
        case .thisMonth:
            return (DateHelper.startOfMonth(now), DateHelper.endOfMonth(now))
        case .lastMonth:
            let lastMonth = DateHelper.monthsAgo(1, from: now)
            return (DateHelper.startOfMonth(lastMonth), DateHelper.endOfMonth(lastMonth))
        case .last3Months:
            return (DateHelper.monthsAgo(3, from: now), now)
        case .custom:
            return (customStartDate, customEndDate)
        }
    }

    var body: some View {
        NavigationStack {
            List {
                ForEach(filteredTransactions) { transaction in
                    TransactionRowView(transaction: transaction, currencyCode: currencyCode)
                        .contentShape(Rectangle())
                        .onTapGesture {
                            selectedTransaction = transaction
                            showEditSheet = true
                        }
                        .swipeActions(edge: .trailing) {
                            Button(role: .destructive) {
                                TransactionService.deleteTransaction(context: modelContext, transaction: transaction)
                            } label: {
                                Label("Delete", systemImage: "trash")
                            }

                            Button {
                                selectedTransaction = transaction
                                showEditSheet = true
                            } label: {
                                Label("Edit", systemImage: "pencil")
                            }
                            .tint(.blue)
                        }
                }
            }
            .listStyle(.plain)
            .searchable(text: $searchText, prompt: "Search merchant, note, or amount")
            .navigationTitle("Transactions")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showFilters.toggle()
                    } label: {
                        Image(systemName: showFilters ? "line.3.horizontal.decrease.circle.fill" : "line.3.horizontal.decrease.circle")
                    }
                }
            }
            .sheet(isPresented: $showEditSheet) {
                if let transaction = selectedTransaction {
                    EditTransactionView(transaction: transaction, currencyCode: currencyCode)
                }
            }

            if showFilters {
                filterSection
            }
        }
    }

    private var filterSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Picker("Period", selection: $dateFilter) {
                ForEach(DateFilterOption.allCases, id: \.self) { option in
                    Text(option.rawValue).tag(option)
                }
            }
            .pickerStyle(.segmented)

            if dateFilter == .custom {
                HStack {
                    DatePicker("From", selection: $customStartDate, displayedComponents: .date)
                    DatePicker("To", selection: $customEndDate, displayedComponents: .date)
                }
            }

            Picker("Type", selection: $selectedType) {
                Text("All").tag(TransactionType?.none)
                ForEach(TransactionType.allCases, id: \.self) { type in
                    Text(type.rawValue.capitalized).tag(TransactionType?.some(type))
                }
            }
            .pickerStyle(.segmented)
        }
        .padding()
    }
}


