(ns app.ui.navigation
  (:require
    ["react" :as react]
    ["@react-navigation/native" :refer [NavigationContainer]]
    ["@react-navigation/bottom-tabs" :refer [createBottomTabNavigator]]
    ["@react-navigation/native-stack" :refer [createNativeStackNavigator]]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.screens.dashboard :as dashboard]
    [app.ui.screens.transactions :as transactions]
    [app.ui.screens.add-transaction :as add-txn]
    [app.ui.screens.budgets :as budgets]
    [app.ui.screens.analytics :as analytics]
    [app.ui.screens.account-detail :as account-detail]
    [app.ui.screens.recurring :as recurring]
    [app.ui.screens.categories :as categories]))

(def Tab (createBottomTabNavigator))
(def Stack (createNativeStackNavigator))

(defn- tab-icon [route-name focused]
  (let [icon (case route-name
               "Dashboard" (if focused "🏠" "🏡")
               "Transactions" (if focused "📋" "📄")
               "Add" "➕"
               "Budgets" (if focused "📊" "📈")
               "Analytics" (if focused "📉" "📉")
               "?")]
    (rn/text {:style {:fontSize (if (= route-name "Add") 28 22)}} icon)))

(defn tab-navigator []
  (let [nav-container (rn/factory NavigationContainer)
        tab-nav (.-Navigator Tab)
        tab-screen (.-Screen Tab)
        TabNavigator (rn/factory tab-nav)
        TabScreen (rn/factory tab-screen)]
    (fn []
      (TabNavigator
        {:screenOptions
         (fn [params]
           (let [route (.-route params)
                 route-name (.-name route)]
             #js {:tabBarIcon
                  (fn [opts]
                    (let [focused (.-focused opts)]
                      (tab-icon route-name focused)))
                  :tabBarActiveTintColor (:primary styles/colors)
                  :tabBarInactiveTintColor (:text-muted styles/colors)
                  :tabBarStyle #js {:backgroundColor (:bg-card styles/colors)
                                    :borderTopColor (:border styles/colors)
                                    :borderTopWidth 1
                                    :paddingBottom 8
                                    :paddingTop 8
                                    :height 65}
                  :headerStyle #js {:backgroundColor (:bg styles/colors)}
                  :headerTintColor (:text styles/colors)
                  :headerShown (not= route-name "Dashboard")}))}
        (TabScreen #js {:name "Dashboard"
                        :component (fn [props]
                                     (react/createElement
                                       (fn [] (dashboard/dashboard-screen
                                                (js->clj props :keywordize-keys true)))))})
        (TabScreen #js {:name "Transactions"
                        :component (fn [props]
                                     (react/createElement
                                       (fn [] (transactions/transactions-screen
                                                (js->clj props :keywordize-keys true)))))})
        (TabScreen #js {:name "Add"
                        :options #js {:tabBarLabel "Add"
                                      :headerTitle "Add Transaction"}
                        :component (fn [props]
                                     (react/createElement
                                       (fn [] (add-txn/add-transaction-screen
                                                (js->clj props :keywordize-keys true)))))})
        (TabScreen #js {:name "Budgets"
                        :component (fn [props]
                                     (react/createElement
                                       (fn [] (budgets/budgets-screen
                                                (js->clj props :keywordize-keys true)))))})
        (TabScreen #js {:name "Analytics"
                        :component (fn [props]
                                     (react/createElement
                                       (fn [] (analytics/analytics-screen
                                                (js->clj props :keywordize-keys true)))))})))))

(defn app-navigator [_]
  (let [nav-container (rn/factory NavigationContainer)
        stack-nav (.-Navigator Stack)
        stack-screen (.-Screen Stack)
        StackNavigator (rn/factory stack-nav)
        StackScreen (rn/factory stack-screen)
        tabs-component (tab-navigator)]
    (nav-container {}
      (StackNavigator
        {:screenOptions #js {:headerStyle #js {:backgroundColor (:bg styles/colors)}
                             :headerTintColor (:text styles/colors)}}
        (StackScreen #js {:name "Main"
                          :options #js {:headerShown false}
                          :component (fn [_]
                                       (react/createElement tabs-component))})
        (StackScreen #js {:name "AccountDetail"
                          :options #js {:headerTitle "Account"}
                          :component (fn [props]
                                       (react/createElement
                                         (fn [] (account-detail/account-detail-screen
                                                  (js->clj props :keywordize-keys true)))))})
        (StackScreen #js {:name "Recurring"
                          :options #js {:headerTitle "Recurring Rules"}
                          :component (fn [props]
                                       (react/createElement
                                         (fn [] (recurring/recurring-screen
                                                  (js->clj props :keywordize-keys true)))))})
        (StackScreen #js {:name "Categories"
                          :options #js {:headerTitle "Categories"}
                          :component (fn [props]
                                       (react/createElement
                                         (fn [] (categories/categories-screen
                                                  (js->clj props :keywordize-keys true)))))})))))
