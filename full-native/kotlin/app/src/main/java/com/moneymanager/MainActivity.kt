package com.moneymanager

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.moneymanager.data.entity.UserSettings
import com.moneymanager.ui.navigation.AppNavigation
import com.moneymanager.ui.setup.SetupWizardScreen
import com.moneymanager.ui.theme.MoneyManagerTheme
import com.moneymanager.util.CurrencyFormatter
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val sharedText = extractSharedText(intent)

        setContent {
            MoneyManagerTheme {
                val app = application as MoneyManagerApp
                var settings by remember { mutableStateOf<UserSettings?>(null) }
                var isLoading by remember { mutableStateOf(true) }
                var setupJustCompleted by remember { mutableStateOf(false) }

                LaunchedEffect(setupJustCompleted) {
                    withContext(Dispatchers.IO) {
                        val s = app.userSettingsRepository.get()
                        if (s != null) {
                            CurrencyFormatter.init(s.currencyCode)
                        }
                        settings = s
                        isLoading = false
                    }
                }

                if (!isLoading) {
                    if (settings?.setupCompleted == true) {
                        AppNavigation(sharedText = sharedText)
                    } else {
                        SetupWizardScreen(
                            onSetupComplete = {
                                setupJustCompleted = true
                                isLoading = true
                            }
                        )
                    }
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }

    private fun extractSharedText(intent: Intent?): String? {
        if (intent?.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            return intent.getStringExtra(Intent.EXTRA_TEXT)
        }
        return null
    }
}
