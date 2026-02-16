import SwiftUI
import SwiftData

struct CategoryManagementView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(sort: \Category.sortOrder)
    private var allCategories: [Category]

    @State private var showAddCategory = false
    @State private var categoryToDelete: Category?
    @State private var showDeleteAlert = false
    @State private var replacementCategory: Category?
    @State private var editingCategory: Category?
    @State private var editedName = ""

    private var expenseCategories: [Category] {
        allCategories.filter { $0.categoryType == .expense }
    }

    private var incomeCategories: [Category] {
        allCategories.filter { $0.categoryType == .income }
    }

    var body: some View {
        NavigationStack {
            List {
                Section("Expense Categories") {
                    ForEach(expenseCategories) { category in
                        categoryRow(category)
                    }
                    .onMove { source, destination in
                        moveCategories(source: source, destination: destination, in: expenseCategories)
                    }
                }

                Section("Income Categories") {
                    ForEach(incomeCategories) { category in
                        categoryRow(category)
                    }
                    .onMove { source, destination in
                        moveCategories(source: source, destination: destination, in: incomeCategories)
                    }
                }
            }
            .navigationTitle("Categories")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAddCategory = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    EditButton()
                }
            }
            .sheet(isPresented: $showAddCategory) {
                AddCategoryView()
            }
            .alert("Delete Category", isPresented: $showDeleteAlert) {
                if let cat = categoryToDelete, !cat.lineItems.isEmpty {
                    Picker("Replace with", selection: $replacementCategory) {
                        ForEach(allCategories.filter {
                            $0.persistentModelID != cat.persistentModelID && $0.categoryType == cat.categoryType
                        }) { replacement in
                            Text(replacement.name).tag(Category?.some(replacement))
                        }
                    }
                    Button("Delete & Reassign") {
                        deleteAndReassign()
                    }
                    Button("Cancel", role: .cancel) { }
                } else {
                    Button("Delete", role: .destructive) {
                        if let cat = categoryToDelete {
                            modelContext.delete(cat)
                            try? modelContext.save()
                        }
                    }
                    Button("Cancel", role: .cancel) { }
                }
            } message: {
                if let cat = categoryToDelete {
                    if cat.lineItems.isEmpty {
                        Text("Delete \(cat.name)? This cannot be undone.")
                    } else {
                        Text("\(cat.name) is used by \(cat.lineItems.count) transactions. Choose a replacement category.")
                    }
                }
            }
        }
    }

    private func categoryRow(_ category: Category) -> some View {
        HStack {
            Image(systemName: category.iconName)
                .foregroundColor(Color(hex: category.colorHex))
                .frame(width: 28)

            if editingCategory?.persistentModelID == category.persistentModelID {
                TextField("Name", text: $editedName, onCommit: {
                    category.name = editedName
                    try? modelContext.save()
                    editingCategory = nil
                })
                .textFieldStyle(.roundedBorder)
            } else {
                Text(category.name)
                    .font(.subheadline)
            }

            Spacer()

            if !category.lineItems.isEmpty {
                Text("\(category.lineItems.count)")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
        }
        .contentShape(Rectangle())
        .onTapGesture {
            editedName = category.name
            editingCategory = category
        }
        .swipeActions(edge: .trailing) {
            Button(role: .destructive) {
                categoryToDelete = category
                showDeleteAlert = true
            } label: {
                Label("Delete", systemImage: "trash")
            }
        }
    }

    private func moveCategories(source: IndexSet, destination: Int, in list: [Category]) {
        var items = list
        items.move(fromOffsets: source, toOffset: destination)
        for (index, item) in items.enumerated() {
            item.sortOrder = index
        }
        try? modelContext.save()
    }

    private func deleteAndReassign() {
        guard let cat = categoryToDelete, let replacement = replacementCategory else { return }
        for item in cat.lineItems {
            item.category = replacement
        }
        for rule in cat.budgetRules {
            modelContext.delete(rule)
        }
        for rule in cat.recurringRules {
            rule.category = replacement
        }
        modelContext.delete(cat)
        try? modelContext.save()
    }
}
