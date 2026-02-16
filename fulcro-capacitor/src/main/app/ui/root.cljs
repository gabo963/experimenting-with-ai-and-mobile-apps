(ns app.ui.root
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.settings :as settings]
   [app.model.category :as cat]
   [app.ui.setup-wizard :as wizard]
   [app.ui.dashboard :as dashboard]
   [app.ui.transactions :as transactions]
   [app.ui.add :as add]
   [app.ui.budgets :as budgets]
   [app.ui.analytics :as analytics]
   [app.ui.accounts :as accounts]
   [app.ui.categories :as categories]
   [app.ui.recurring-screen :as recurring-screen]
   [app.ui.components :as ui]))

(defsc Root [this {:keys [settings/setup-complete? settings/currency
                           ui/active-tab ui/toast ui/sub-screen]}]
  {:query [:settings/setup-complete? :settings/currency
           :ui/active-tab :ui/toast :ui/sub-screen]
   :initial-state {:settings/setup-complete? false
                   :settings/currency nil
                   :ui/active-tab :dashboard
                   :ui/toast nil
                   :ui/sub-screen nil}}
  (let [tab (or active-tab :dashboard)
        set-tab! (fn [t]
                   (comp/transact! this [(settings/set-active-tab {:tab t})
                                        (settings/set-ui-state {:path [:ui/sub-screen] :value nil})]))]

    (dom/div {:className "app-shell"}
      (when toast
        (ui/ui-toast toast))

      (if-not setup-complete?
        (wizard/ui-setup-wizard (comp/component->state-map this))

        (dom/div {:style {:display "flex" :flexDirection "column" :height "100%"}}
          (case (or sub-screen tab)
            :dashboard (dashboard/ui-dashboard {})
            :transactions (transactions/ui-transaction-list
                            (get-in (comp/component->state-map this)
                                    [:component/id :transaction-list]))
            :add (add/ui-add-screen
                   (get-in (comp/component->state-map this)
                           [:component/id :add-screen]))
            :budgets (budgets/ui-budget-screen
                       (get-in (comp/component->state-map this)
                               [:component/id :budget-screen]))
            :analytics (analytics/ui-analytics-screen
                         (get-in (comp/component->state-map this)
                                 [:component/id :analytics-screen]))
            :accounts (accounts/ui-accounts-screen
                        (get-in (comp/component->state-map this)
                                [:component/id :accounts-screen]))
            :categories (categories/ui-categories-screen
                          (get-in (comp/component->state-map this)
                                  [:component/id :categories-screen]))
            :recurring (recurring-screen/ui-recurring-screen
                         (get-in (comp/component->state-map this)
                                 [:component/id :recurring-screen]))
            (dashboard/ui-dashboard {}))

          (dom/nav {:className "bottom-nav"}
            (dom/div {:className (str "nav-item" (when (= :dashboard tab) " active"))
                      :onClick #(set-tab! :dashboard)}
              (dom/div {:className "nav-icon"} "🏠")
              (dom/div {} "Home"))
            (dom/div {:className (str "nav-item" (when (= :transactions tab) " active"))
                      :onClick #(do (set-tab! :transactions)
                                    (comp/transact! this
                                      [(settings/set-ui-state {:path [:ui/selected-account] :value nil})]))}
              (dom/div {:className "nav-icon"} "📋")
              (dom/div {} "Txns"))
            (dom/div {:className (str "nav-item nav-item--add" (when (= :add tab) " active"))
                      :onClick #(set-tab! :add)}
              (dom/div {:className "nav-icon"} "+")
              (dom/div {} "Add"))
            (dom/div {:className (str "nav-item" (when (= :budgets tab) " active"))
                      :onClick #(set-tab! :budgets)}
              (dom/div {:className "nav-icon"} "📊")
              (dom/div {} "Budget"))
            (dom/div {:className (str "nav-item" (when (#{:analytics :accounts :categories :recurring} tab) " active"))
                      :onClick #(set-tab! :analytics)}
              (dom/div {:className "nav-icon"} "📈")
              (dom/div {} "More"))

            (when (= :analytics tab)
              (dom/div {:style {:position "fixed" :bottom "calc(var(--nav-height) + var(--safe-bottom))"
                                :left 0 :right 0 :background "white"
                                :borderTop "1px solid var(--gray-200)"
                                :display "flex" :justifyContent "space-around"
                                :padding "8px 0" :zIndex 99}}
                (dom/div {:className "chip active" :onClick #(set-tab! :analytics)} "Analytics")
                (dom/div {:className "chip"
                          :onClick #(comp/transact! this
                                      [(settings/set-active-tab {:tab :accounts})])}
                  "Accounts")
                (dom/div {:className "chip"
                          :onClick #(comp/transact! this
                                      [(settings/set-active-tab {:tab :categories})])}
                  "Categories")
                (dom/div {:className "chip"
                          :onClick #(comp/transact! this
                                      [(settings/set-active-tab {:tab :recurring})])}
                  "Recurring")))))))))
