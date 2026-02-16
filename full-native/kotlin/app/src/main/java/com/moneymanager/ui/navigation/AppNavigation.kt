package com.moneymanager.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.PieChart
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.moneymanager.ui.accounts.AccountsScreen
import com.moneymanager.ui.analytics.AnalyticsScreen
import com.moneymanager.ui.budgets.BudgetScreen
import com.moneymanager.ui.categories.CategoriesScreen
import com.moneymanager.ui.dashboard.DashboardScreen
import com.moneymanager.ui.transactions.AddTransactionScreen
import com.moneymanager.ui.transactions.TransactionListScreen

sealed class Screen(val route: String, val label: String, val icon: ImageVector) {
    data object Dashboard : Screen("dashboard", "Home", Icons.Filled.Dashboard)
    data object Transactions : Screen("transactions", "Transactions", Icons.Filled.List)
    data object Add : Screen("add?transactionId={transactionId}&sharedText={sharedText}", "Add", Icons.Filled.Add) {
        fun createRoute(transactionId: Long? = null, sharedText: String? = null): String {
            val params = mutableListOf<String>()
            if (transactionId != null) params.add("transactionId=$transactionId")
            if (sharedText != null) params.add("sharedText=$sharedText")
            return if (params.isEmpty()) "add" else "add?${params.joinToString("&")}"
        }
    }
    data object Budgets : Screen("budgets", "Budgets", Icons.Filled.PieChart)
    data object Analytics : Screen("analytics", "Analytics", Icons.Filled.Analytics)
    data object Accounts : Screen("accounts", "Accounts", Icons.Filled.Dashboard)
    data object Categories : Screen("categories", "Categories", Icons.Filled.List)
}

private val bottomNavItems = listOf(
    Screen.Dashboard,
    Screen.Transactions,
    Screen.Budgets,
    Screen.Analytics
)

@Composable
fun AppNavigation(
    navController: NavHostController = rememberNavController(),
    sharedText: String? = null
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val showBottomBar = currentRoute in bottomNavItems.map { it.route } ||
            currentRoute == "add?transactionId={transactionId}&sharedText={sharedText}"

    Scaffold(
        bottomBar = {
            if (showBottomBar) {
                NavigationBar {
                    bottomNavItems.forEach { screen ->
                        NavigationBarItem(
                            icon = { Icon(screen.icon, contentDescription = screen.label) },
                            label = { Text(screen.label) },
                            selected = currentRoute == screen.route,
                            onClick = {
                                navController.navigate(screen.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            }
                        )
                    }
                }
            }
        },
        floatingActionButton = {
            if (showBottomBar && currentRoute != Screen.Add.route) {
                FloatingActionButton(
                    onClick = { navController.navigate(Screen.Add.createRoute()) },
                    containerColor = MaterialTheme.colorScheme.primary
                ) {
                    Icon(Icons.Filled.Add, contentDescription = "Add Transaction")
                }
            }
        }
    ) { paddingValues ->
        NavHost(
            navController = navController,
            startDestination = if (sharedText != null) Screen.Add.createRoute(sharedText = sharedText) else Screen.Dashboard.route,
            modifier = Modifier.padding(paddingValues)
        ) {
            composable(Screen.Dashboard.route) {
                DashboardScreen(
                    onNavigateToAdd = { navController.navigate(Screen.Add.createRoute()) },
                    onNavigateToAccount = { accountId ->
                        navController.navigate("accounts")
                    },
                    onNavigateToBudgets = {
                        navController.navigate(Screen.Budgets.route)
                    },
                    onNavigateToTransaction = { txId ->
                        navController.navigate(Screen.Add.createRoute(transactionId = txId))
                    }
                )
            }

            composable(Screen.Transactions.route) {
                TransactionListScreen(
                    onNavigateToEdit = { txId ->
                        navController.navigate(Screen.Add.createRoute(transactionId = txId))
                    }
                )
            }

            composable(
                route = Screen.Add.route,
                arguments = listOf(
                    navArgument("transactionId") {
                        type = NavType.LongType
                        defaultValue = -1L
                    },
                    navArgument("sharedText") {
                        type = NavType.StringType
                        defaultValue = ""
                    }
                )
            ) { backStackEntry ->
                val transactionId = backStackEntry.arguments?.getLong("transactionId") ?: -1L
                val shared = backStackEntry.arguments?.getString("sharedText") ?: ""
                AddTransactionScreen(
                    editTransactionId = if (transactionId > 0) transactionId else null,
                    sharedText = shared.ifBlank { null },
                    onSaved = { navController.popBackStack() }
                )
            }

            composable(Screen.Budgets.route) {
                BudgetScreen()
            }

            composable(Screen.Analytics.route) {
                AnalyticsScreen()
            }

            composable(Screen.Accounts.route) {
                AccountsScreen(
                    onNavigateBack = { navController.popBackStack() }
                )
            }

            composable(Screen.Categories.route) {
                CategoriesScreen(
                    onNavigateBack = { navController.popBackStack() }
                )
            }
        }
    }
}
