package com.moneymanager.util

import java.math.BigDecimal
import java.math.RoundingMode
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Currency
import java.util.Locale

object CurrencyFormatter {

    private var currencyCode: String = "USD"

    fun init(code: String) {
        currencyCode = code
    }

    fun format(cents: Long): String {
        val currency = Currency.getInstance(currencyCode)
        val fractionDigits = currency.defaultFractionDigits
        val amount = if (fractionDigits > 0) {
            BigDecimal(cents).divide(BigDecimal(100), fractionDigits, RoundingMode.HALF_UP)
        } else {
            BigDecimal(cents).divide(BigDecimal(100), 0, RoundingMode.HALF_UP)
        }

        val locale = localeForCurrency(currencyCode)
        val symbols = DecimalFormatSymbols(locale)
        val pattern = buildPattern(currencyCode, fractionDigits)
        val formatter = DecimalFormat(pattern, symbols)
        return formatter.format(amount)
    }

    fun centsFromString(input: String): Long? {
        val cleaned = input.replace(Regex("[^\\d.,\\-]"), "")
        if (cleaned.isBlank()) return null

        val locale = localeForCurrency(currencyCode)
        val decimalSeparator = DecimalFormatSymbols(locale).decimalSeparator

        val normalized = if (decimalSeparator == ',') {
            cleaned.replace(".", "").replace(",", ".")
        } else {
            cleaned.replace(",", "")
        }

        return try {
            val bd = BigDecimal(normalized)
            bd.multiply(BigDecimal(100)).toLong()
        } catch (_: NumberFormatException) {
            null
        }
    }

    fun currencySymbol(): String {
        return Currency.getInstance(currencyCode).symbol
    }

    private fun localeForCurrency(code: String): Locale {
        return when (code) {
            "USD" -> Locale.US
            "EUR" -> Locale.GERMANY
            "GBP" -> Locale.UK
            "JPY" -> Locale.JAPAN
            "CAD" -> Locale.CANADA
            "AUD" -> Locale("en", "AU")
            else -> Locale.US
        }
    }

    private fun buildPattern(code: String, fractionDigits: Int): String {
        val decimalPart = if (fractionDigits > 0) "." + "0".repeat(fractionDigits) else ""
        val symbol = Currency.getInstance(code).symbol

        return when (code) {
            "EUR" -> "#,##0${decimalPart} '$symbol'"
            else -> "'$symbol'#,##0${decimalPart}"
        }
    }
}
