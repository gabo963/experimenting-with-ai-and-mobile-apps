package com.moneymanager.util

import com.moneymanager.data.entity.Category

data class ParsedTransaction(
    val amountCents: Long? = null,
    val categoryId: Long? = null,
    val categoryName: String? = null,
    val merchant: String? = null,
    val accountId: Long? = null,
    val accountName: String? = null,
    val note: String? = null,
    val needsCategoryConfirmation: Boolean = false
)

object ShorthandParser {

    private val AMOUNT_REGEX = Regex("""[\$€£¥]?\s*(\d+(?:[.,]\d{1,2})?)""")
    private val AT_REGEX = Regex("""\bat\b\s+(.+)""", RegexOption.IGNORE_CASE)
    private val FROM_REGEX = Regex("""\bfrom\b\s+(.+)""", RegexOption.IGNORE_CASE)

    fun parse(
        input: String,
        categories: List<Category>,
        knownMerchants: List<String>,
        accountNames: Map<String, Long>,
        merchantCategoryResolver: (String) -> Long?,
        categoryUsageCounts: Map<Long, Int> = emptyMap()
    ): ParsedTransaction {
        if (input.isBlank()) return ParsedTransaction()

        val trimmed = input.trim()

        var amountCents: Long? = null
        var categoryId: Long? = null
        var categoryName: String? = null
        var merchant: String? = null
        var accountId: Long? = null
        var accountName: String? = null
        var note: String? = null
        var needsCategoryConfirmation = false

        val fromMatch = FROM_REGEX.find(trimmed)
        val workingInput = if (fromMatch != null) {
            val accountStr = fromMatch.groupValues[1].trim()
            val matchedAccount = accountNames.entries.find {
                it.key.equals(accountStr, ignoreCase = true)
            }
            if (matchedAccount != null) {
                accountId = matchedAccount.value
                accountName = matchedAccount.key
            }
            trimmed.substring(0, fromMatch.range.first).trim()
        } else {
            trimmed
        }

        val atMatch = AT_REGEX.find(workingInput)
        val preAtInput = if (atMatch != null) {
            merchant = atMatch.groupValues[1].trim()
            workingInput.substring(0, atMatch.range.first).trim()
        } else {
            workingInput
        }

        val amountMatch = AMOUNT_REGEX.find(preAtInput)
        if (amountMatch != null) {
            val amountStr = amountMatch.groupValues[1].replace(",", ".")
            amountCents = (amountStr.toDoubleOrNull()?.times(100))?.toLong()
        }

        val textWithoutAmount = if (amountMatch != null) {
            preAtInput.removeRange(amountMatch.range).trim()
        } else {
            preAtInput
        }

        if (textWithoutAmount.isNotBlank()) {
            val catMatch = findCategory(textWithoutAmount, categories, categoryUsageCounts)
            if (catMatch != null) {
                categoryId = catMatch.id
                categoryName = catMatch.name
            } else if (merchant == null) {
                val merchantMatch = knownMerchants.find {
                    it.equals(textWithoutAmount, ignoreCase = true)
                }
                if (merchantMatch != null) {
                    merchant = merchantMatch
                    val resolvedCat = merchantCategoryResolver(merchantMatch)
                    if (resolvedCat != null) {
                        categoryId = resolvedCat
                        val cat = categories.find { it.id == resolvedCat }
                        categoryName = cat?.name
                    } else {
                        needsCategoryConfirmation = true
                    }
                } else {
                    merchant = textWithoutAmount
                    needsCategoryConfirmation = true
                }
            } else {
                note = textWithoutAmount
            }
        }

        if (merchant != null && categoryId == null && !needsCategoryConfirmation) {
            val resolvedCat = merchantCategoryResolver(merchant)
            if (resolvedCat != null) {
                categoryId = resolvedCat
                val cat = categories.find { it.id == resolvedCat }
                categoryName = cat?.name
            }
        }

        return ParsedTransaction(
            amountCents = amountCents,
            categoryId = categoryId,
            categoryName = categoryName,
            merchant = merchant,
            accountId = accountId,
            accountName = accountName,
            note = note,
            needsCategoryConfirmation = needsCategoryConfirmation
        )
    }

    private fun findCategory(
        text: String,
        categories: List<Category>,
        usageCounts: Map<Long, Int>
    ): Category? {
        val lower = text.lowercase()

        val keywordMap = buildKeywordMap()

        val keywordMatch = keywordMap[lower]
        if (keywordMatch != null) {
            val cat = categories.find { it.name.equals(keywordMatch, ignoreCase = true) }
            if (cat != null) return cat
        }

        val exactMatch = categories.filter { it.name.equals(text, ignoreCase = true) }
        if (exactMatch.size == 1) return exactMatch[0]
        if (exactMatch.size > 1) return pickByUsage(exactMatch, usageCounts)

        val partialMatches = categories.filter {
            it.name.startsWith(text, ignoreCase = true)
        }
        if (partialMatches.size == 1) return partialMatches[0]
        if (partialMatches.size > 1) return pickByUsage(partialMatches, usageCounts)

        val containsMatches = categories.filter {
            it.name.contains(text, ignoreCase = true)
        }
        if (containsMatches.size == 1) return containsMatches[0]
        if (containsMatches.size > 1) return pickByUsage(containsMatches, usageCounts)

        return null
    }

    private fun pickByUsage(
        candidates: List<Category>,
        usageCounts: Map<Long, Int>
    ): Category {
        val maxUsage = candidates.maxOf { usageCounts[it.id] ?: 0 }
        val topCandidates = candidates.filter { (usageCounts[it.id] ?: 0) == maxUsage }
        return topCandidates.sortedBy { it.name }.first()
    }

    private fun buildKeywordMap(): Map<String, String> = mapOf(
        "groceries" to "Groceries",
        "grocery" to "Groceries",
        "groc" to "Groceries",
        "food" to "Groceries",
        "transport" to "Transport",
        "transportation" to "Transport",
        "uber" to "Transport",
        "lyft" to "Transport",
        "gas" to "Transport",
        "dining" to "Dining Out",
        "restaurant" to "Dining Out",
        "coffee" to "Dining Out",
        "cafe" to "Dining Out",
        "rent" to "Housing",
        "mortgage" to "Housing",
        "housing" to "Housing",
        "utilities" to "Utilities",
        "electric" to "Utilities",
        "water" to "Utilities",
        "internet" to "Utilities",
        "phone" to "Utilities",
        "entertainment" to "Entertainment",
        "movies" to "Entertainment",
        "games" to "Entertainment",
        "health" to "Health",
        "medical" to "Health",
        "pharmacy" to "Health",
        "gym" to "Health",
        "fitness" to "Health",
        "shopping" to "Shopping",
        "clothes" to "Shopping",
        "clothing" to "Shopping",
        "education" to "Education",
        "tuition" to "Education",
        "books" to "Education",
        "subscription" to "Subscriptions",
        "subscriptions" to "Subscriptions",
        "netflix" to "Subscriptions",
        "spotify" to "Subscriptions",
        "streaming" to "Subscriptions"
    )
}
