import SwiftUI
import SwiftData

struct AddCategoryView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @Query(sort: \Category.sortOrder)
    private var allCategories: [Category]

    @State private var name = ""
    @State private var categoryType: CategoryType = .expense
    @State private var selectedIcon = "tag.fill"
    @State private var selectedColor = "#4A90D9"

    private let iconOptions = [
        "tag.fill", "cart.fill", "house.fill", "car.fill", "fork.knife",
        "film.fill", "heart.fill", "bolt.fill", "bag.fill", "book.fill",
        "repeat", "gift.fill", "briefcase.fill", "laptopcomputer",
        "gamecontroller.fill", "airplane", "tram.fill", "music.note",
        "paintbrush.fill", "wrench.fill", "leaf.fill", "drop.fill",
        "star.fill", "bell.fill", "camera.fill"
    ]

    private let colorOptions = [
        "#4A90D9", "#7ED321", "#F5A623", "#E74C3C", "#9B59B6",
        "#E91E63", "#00BCD4", "#FF9800", "#3F51B5", "#607D8B",
        "#4CAF50", "#2196F3", "#FF5722", "#795548", "#009688", "#9E9E9E"
    ]

    private var isValid: Bool {
        !name.trimmingCharacters(in: .whitespaces).isEmpty
    }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Category Name", text: $name)

                Picker("Type", selection: $categoryType) {
                    Text("Expense").tag(CategoryType.expense)
                    Text("Income").tag(CategoryType.income)
                }

                Section("Icon") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 6), spacing: 12) {
                        ForEach(iconOptions, id: \.self) { icon in
                            Image(systemName: icon)
                                .font(.title3)
                                .frame(width: 40, height: 40)
                                .background(selectedIcon == icon ? Color.accentColor.opacity(0.2) : Color.clear)
                                .cornerRadius(8)
                                .onTapGesture { selectedIcon = icon }
                        }
                    }
                }

                Section("Color") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 8), spacing: 8) {
                        ForEach(colorOptions, id: \.self) { hex in
                            Circle()
                                .fill(Color(hex: hex))
                                .frame(width: 30, height: 30)
                                .overlay(
                                    Circle()
                                        .stroke(selectedColor == hex ? Color.primary : Color.clear, lineWidth: 2)
                                )
                                .onTapGesture { selectedColor = hex }
                        }
                    }
                }
            }
            .navigationTitle("New Category")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Save") {
                        let maxOrder = allCategories.map(\.sortOrder).max() ?? 0
                        let category = Category(
                            name: name.trimmingCharacters(in: .whitespaces),
                            categoryType: categoryType,
                            iconName: selectedIcon,
                            colorHex: selectedColor,
                            sortOrder: maxOrder + 1
                        )
                        modelContext.insert(category)
                        try? modelContext.save()
                        dismiss()
                    }
                    .disabled(!isValid)
                }
            }
        }
    }
}
