import Foundation
import SwiftData

struct TransactionService {

    static func createExpense(
        context: ModelContext,
        amount: Decimal,
        date: Date,
        account: Account,
        lineItems: [(amount: Decimal, category: Category)],
        note: String = "",
        merchant: String = "",
        recurringRuleID: String? = nil
    ) -> Transaction {
        let transaction = Transaction(
            amount: amount,
            date: date,
            transactionType: .expense,
            note: note,
            merchant: merchant,
            sourceAccount: account,
            recurringRuleID: recurringRuleID
        )
        context.insert(transaction)

        for item in lineItems {
            let lineItem = TransactionLineItem(amount: item.amount, category: item.category)
            lineItem.transaction = transaction
            context.insert(lineItem)
        }

        account.balance -= amount

        try? context.save()
        return transaction
    }

    static func createIncome(
        context: ModelContext,
        amount: Decimal,
        date: Date,
        account: Account,
        category: Category,
        source: String = "",
        note: String = "",
        recurringRuleID: String? = nil
    ) -> Transaction {
        let transaction = Transaction(
            amount: amount,
            date: date,
            transactionType: .income,
            note: note,
            merchant: source,
            destinationAccount: account,
            recurringRuleID: recurringRuleID
        )
        context.insert(transaction)

        let lineItem = TransactionLineItem(amount: amount, category: category)
        lineItem.transaction = transaction
        context.insert(lineItem)

        account.balance += amount

        try? context.save()
        return transaction
    }

    static func createTransfer(
        context: ModelContext,
        amount: Decimal,
        date: Date,
        fromAccount: Account,
        toAccount: Account,
        note: String = ""
    ) -> Transaction {
        let transaction = Transaction(
            amount: amount,
            date: date,
            transactionType: .transfer,
            note: note,
            sourceAccount: fromAccount,
            destinationAccount: toAccount
        )
        context.insert(transaction)

        fromAccount.balance -= amount
        toAccount.balance += amount

        try? context.save()
        return transaction
    }

    static func deleteTransaction(context: ModelContext, transaction: Transaction) {
        switch transaction.transactionType {
        case .expense:
            transaction.sourceAccount?.balance += transaction.amount
        case .income:
            transaction.destinationAccount?.balance -= transaction.amount
        case .transfer:
            transaction.sourceAccount?.balance += transaction.amount
            transaction.destinationAccount?.balance -= transaction.amount
        }

        context.delete(transaction)
        try? context.save()
    }

    static func updateExpense(
        context: ModelContext,
        transaction: Transaction,
        newAmount: Decimal,
        newDate: Date,
        newAccount: Account,
        newLineItems: [(amount: Decimal, category: Category)],
        newNote: String,
        newMerchant: String
    ) {
        let oldAccount = transaction.sourceAccount
        let oldAmount = transaction.amount

        oldAccount?.balance += oldAmount

        for item in transaction.lineItems {
            context.delete(item)
        }

        transaction.amount = newAmount
        transaction.date = newDate
        transaction.note = newNote
        transaction.merchant = newMerchant

        if newAccount.persistentModelID != oldAccount?.persistentModelID {
            transaction.sourceAccount = newAccount
        }

        for item in newLineItems {
            let lineItem = TransactionLineItem(amount: item.amount, category: item.category)
            lineItem.transaction = transaction
            context.insert(lineItem)
        }

        newAccount.balance -= newAmount

        try? context.save()
    }

    static func updateIncome(
        context: ModelContext,
        transaction: Transaction,
        newAmount: Decimal,
        newDate: Date,
        newAccount: Account,
        newCategory: Category,
        newSource: String,
        newNote: String
    ) {
        let oldAccount = transaction.destinationAccount
        let oldAmount = transaction.amount

        oldAccount?.balance -= oldAmount

        for item in transaction.lineItems {
            context.delete(item)
        }

        transaction.amount = newAmount
        transaction.date = newDate
        transaction.note = newNote
        transaction.merchant = newSource

        if newAccount.persistentModelID != oldAccount?.persistentModelID {
            transaction.destinationAccount = newAccount
        }

        let lineItem = TransactionLineItem(amount: newAmount, category: newCategory)
        lineItem.transaction = transaction
        context.insert(lineItem)

        newAccount.balance += newAmount

        try? context.save()
    }

    static func budgetSpent(
        context: ModelContext,
        category: Category,
        yearMonth: String
    ) -> Decimal {
        let components = yearMonth.split(separator: "-")
        guard components.count == 2,
              let year = Int(components[0]),
              let month = Int(components[1]) else { return 0 }

        var startComponents = DateComponents()
        startComponents.year = year
        startComponents.month = month
        startComponents.day = 1
        guard let startDate = Calendar.current.date(from: startComponents) else { return 0 }

        var endComponents = DateComponents()
        endComponents.year = year
        endComponents.month = month + 1
        endComponents.day = 1
        guard let endDate = Calendar.current.date(from: endComponents) else { return 0 }

        let descriptor = FetchDescriptor<TransactionLineItem>()
        guard let allItems = try? context.fetch(descriptor) else { return 0 }

        return allItems
            .filter { item in
                guard let transaction = item.transaction,
                      transaction.transactionType == .expense,
                      item.category?.persistentModelID == category.persistentModelID else { return false }
                return transaction.date >= startDate && transaction.date < endDate
            }
            .reduce(Decimal(0)) { $0 + $1.amount }
    }
}
