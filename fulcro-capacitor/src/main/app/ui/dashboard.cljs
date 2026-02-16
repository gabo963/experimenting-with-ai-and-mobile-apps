(ns app.ui.dashboard
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [app.model.account :as acct]
   [app.model.budget :as budget]
   [app.model.transaction :as tx]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]))

(defsc Dashboard [this props]
  {:query [:settings/currency]
   :ident (fn [] [:component/id :dashboard])
   :initial-state {}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        nw (acct/net-worth state-map)
        accounts (acct/active-accounts state-map)
        month (date/current-month)
        budgets (budget/all-budgets-for-month state-map month)
        budget-alerts (->> budgets (filter #(#{:warning :over} (:budget/status %))))
        recent-txs (->> (tx/all-transactions state-map) (take 5))
        fmt (fn [cents] (currency/format-cents cents cur))]

    (dom/div {:className "screen"}
      (dom/div {:className "net-worth"}
        (dom/div {:className "net-worth-label"} "Net Worth")
        (dom/div {:className "net-worth-amount"} (fmt nw)))

      (dom/div {:className "card"}
        (dom/div {:className "card-header"}
          (dom/div {:className "card-title"} "Accounts"))
        (if (empty? accounts)
          (ui/empty-state {:icon "🏦" :text "No accounts yet"})
          (map (fn [a]
                 (dom/div {:key (str (:account/id a)) :className "account-row"
                           :onClick #(comp/transact! this
                                       [(app.model.settings/set-ui-state
                                          {:path [:ui/selected-account] :value (:account/id a)})
                                        (app.model.settings/set-active-tab {:tab :transactions})])}
                   (dom/div {:className "account-info"}
                     (dom/div {:className "account-icon"}
                       (ui/account-type-icon (:account/type a)))
                     (dom/div {}
                       (dom/div {:className "account-name"} (:account/name a))
                       (dom/div {:className "account-type"}
                         (ui/account-type-label (:account/type a)))))
                   (dom/div {}
                     (dom/div {:className (str "account-balance"
                                               (when (neg? (:account/balance a)) " negative"))}
                       (fmt (:account/balance a)))
                     (when (= :credit-card (:account/type a))
                       (dom/div {:className "account-credit-info"}
                         (str "Limit: " (fmt (or (:account/credit-limit a) 0))
                              " | Avail: " (fmt (acct/available-credit a))))))))
               accounts)))

      (when (seq budget-alerts)
        (dom/div {:className "card"}
          (dom/div {:className "card-header"}
            (dom/div {:className "card-title"} "Budget Alerts"))
          (map (fn [b]
                 (let [cat (:budget/category b)
                       status (:budget/status b)]
                   (dom/div {:key (str (:budget-rule/id b)) :className "budget-item"
                             :onClick #(comp/transact! this
                                         [(app.model.settings/set-active-tab {:tab :budgets})])}
                     (dom/div {:className "budget-header"}
                       (dom/div {:className "budget-cat"}
                         (dom/span {} (:category/icon cat))
                         (:category/name cat))
                       (dom/div {:className "budget-amounts"}
                         (str (fmt (:budget/spent b)) " / " (fmt (:budget-rule/monthly-limit b)))))
                     (dom/div {:className "budget-bar"}
                       (dom/div {:className (str "budget-bar-fill "
                                                 (name status))
                                 :style {:width (str (min 100 (:budget/percentage b)) "%")}}))
                     (when (= :over status)
                       (dom/div {:className "budget-remaining over"}
                         (str "Over by " (fmt (Math/abs (:budget/remaining b)))))))))
               budget-alerts)))

      (dom/div {:className "card"}
        (dom/div {:className "card-header"}
          (dom/div {:className "card-title"} "Recent Transactions"))
        (if (empty? recent-txs)
          (ui/empty-state {:icon "📝" :text "No transactions yet"
                           :action-label "Add One"
                           :on-action #(comp/transact! this
                                         [(app.model.settings/set-active-tab {:tab :add})])})
          (map (fn [t]
                 (let [resolved (tx/resolve-transaction state-map t)
                       first-li (first (:transaction/line-items resolved))
                       cat (:line-item/category first-li)
                       tx-type (:transaction/type t)]
                   (dom/div {:key (str (:transaction/id t)) :className "tx-row"}
                     (dom/div {:className "tx-cat-icon"
                               :style {:background (or (:category/color cat) "#e5e7eb")
                                       :color "white"}}
                       (or (:category/icon cat)
                           (case tx-type :transfer "↔️" :income "📥" "📤")))
                     (dom/div {:className "tx-details"}
                       (dom/div {:className "tx-merchant"}
                         (or (:transaction/merchant t)
                             (:transaction/note t)
                             (when cat (:category/name cat))
                             (name tx-type)))
                       (dom/div {:className "tx-category"}
                         (str (when cat (str (:category/name cat) " · "))
                              (when-let [a (or (:transaction/account resolved)
                                               (:transaction/from-account resolved))]
                                (:account/name a)))))
                     (dom/div {:className "tx-right"}
                       (dom/div {:className (str "tx-amount " (name tx-type))}
                         (str (case tx-type :income "+" :expense "-" "")
                              (fmt (:transaction/amount t))))
                       (dom/div {:className "tx-date"}
                         (date/format-display-date (:transaction/date t)))))))
               recent-txs))))))

(def ui-dashboard (comp/factory Dashboard))
