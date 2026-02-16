(ns app.ui.transactions
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.transaction :as tx]
   [app.model.account :as acct]
   [app.model.category :as cat]
   [app.model.settings :as settings]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]
   [clojure.string :as str]))

(defsc TransactionList [this {:keys [ui/tx-filters ui/tx-search]}]
  {:query [:ui/tx-filters :ui/tx-search]
   :ident (fn [] [:component/id :transaction-list])
   :initial-state {:ui/tx-filters {:period :this-month :type :all}
                   :ui/tx-search ""}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        fmt (fn [cents] (currency/format-cents cents cur))
        filters (or tx-filters {:period :this-month :type :all})
        search-text (or tx-search "")
        selected-account (:ui/selected-account state-map)
        today (date/today)
        month (date/current-month)

        [start-date end-date] (case (:period filters)
                                :this-month [(date/month-start month) (date/month-end month)]
                                :last-month (let [prev (date/add-months (str month "-01") -1)
                                                  prev-m (date/date->month prev)]
                                              [(date/month-start prev-m) (date/month-end prev-m)])
                                :last-3 [(date/add-months today -3) today]
                                :custom [(:start filters) (:end filters)]
                                [(date/month-start month) (date/month-end month)])

        all-txs (if selected-account
                  (tx/transactions-for-account state-map selected-account)
                  (tx/all-transactions state-map))

        filtered-txs (->> all-txs
                          (filter (fn [t]
                                    (date/date-between? (:transaction/date t) start-date end-date)))
                          (filter (fn [t]
                                    (if (= :all (:type filters))
                                      true
                                      (= (:type filters) (:transaction/type t)))))
                          (filter (fn [t]
                                    (if (empty? search-text)
                                      true
                                      (let [s (str/lower-case search-text)]
                                        (or (and (:transaction/merchant t)
                                                 (str/includes? (str/lower-case (:transaction/merchant t)) s))
                                            (and (:transaction/note t)
                                                 (str/includes? (str/lower-case (:transaction/note t)) s))))))))

        editing-tx (:ui/editing-transaction state-map)
        deleting-tx (:ui/deleting-transaction state-map)]

    (dom/div {:className "screen"}
      (dom/div {:className "flex-between mb-4"}
        (dom/h1 {:className "screen-header" :style {:margin-bottom 0}}
          (if selected-account
            (str (:account/name (get-in state-map [:account/id selected-account])) " Transactions")
            "Transactions"))
        (when selected-account
          (dom/button {:className "btn btn-outline btn-sm"
                       :onClick #(comp/transact! this
                                   [(settings/set-ui-state {:path [:ui/selected-account] :value nil})])}
            "All")))

      (dom/input {:className "form-input mb-4"
                  :type "text" :placeholder "Search merchant or note..."
                  :value search-text
                  :onChange #(m/set-value! this :ui/tx-search (.. % -target -value))})

      (ui/filter-chips
        {:options [{:id :this-month :label "This Month"}
                   {:id :last-month :label "Last Month"}
                   {:id :last-3 :label "Last 3 Months"}]
         :active (:period filters)
         :on-change #(m/set-value! this :ui/tx-filters (assoc filters :period %))})

      (ui/segmented-control
        {:options [{:id :all :label "All"}
                   {:id :expense :label "Expenses"}
                   {:id :income :label "Income"}
                   {:id :transfer :label "Transfers"}]
         :active (:type filters)
         :on-change #(m/set-value! this :ui/tx-filters (assoc filters :type %))})

      (if (empty? filtered-txs)
        (ui/empty-state {:icon "📝" :text "No transactions found"})
        (dom/div {:className "card"}
          (map (fn [t]
                 (let [resolved (tx/resolve-transaction state-map t)
                       first-li (first (:transaction/line-items resolved))
                       cat-data (:line-item/category first-li)
                       tx-type (:transaction/type t)]
                   (dom/div {:key (str (:transaction/id t)) :className "tx-row"
                             :onClick #(comp/transact! this
                                         [(settings/set-ui-state
                                            {:path [:ui/viewing-transaction]
                                             :value (:transaction/id t)})])}
                     (dom/div {:className "tx-cat-icon"
                               :style {:background (or (:category/color cat-data) "#e5e7eb")
                                       :color "white"}}
                       (or (:category/icon cat-data)
                           (case tx-type :transfer "↔️" :income "📥" "📤")))
                     (dom/div {:className "tx-details"}
                       (dom/div {:className "tx-merchant"}
                         (or (:transaction/merchant t)
                             (:transaction/note t)
                             (when cat-data (:category/name cat-data))
                             (name tx-type)))
                       (dom/div {:className "tx-category"}
                         (str (when cat-data (str (:category/name cat-data) " · "))
                              (when-let [a (or (:transaction/account resolved)
                                               (:transaction/from-account resolved))]
                                (:account/name a)))))
                     (dom/div {:className "tx-right"}
                       (dom/div {:className (str "tx-amount " (name tx-type))}
                         (str (case tx-type :income "+" :expense "-" "")
                              (fmt (:transaction/amount t))))
                       (dom/div {:className "tx-date"}
                         (date/format-display-date (:transaction/date t)))))))
               filtered-txs)))

      (when-let [view-id (:ui/viewing-transaction state-map)]
        (let [t (get-in state-map [:transaction/id view-id])
              resolved (tx/resolve-transaction state-map t)]
          (ui/modal-overlay {:on-close #(comp/transact! this
                                          [(settings/set-ui-state {:path [:ui/viewing-transaction] :value nil})])}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "Transaction Details")
            (dom/div {:className "stat-row"}
              (dom/span {:className "stat-label"} "Amount")
              (dom/span {:className "stat-value"} (fmt (:transaction/amount t))))
            (dom/div {:className "stat-row"}
              (dom/span {:className "stat-label"} "Type")
              (dom/span {:className "stat-value"} (name (:transaction/type t))))
            (dom/div {:className "stat-row"}
              (dom/span {:className "stat-label"} "Date")
              (dom/span {:className "stat-value"} (date/format-display-date (:transaction/date t))))
            (when (:transaction/merchant t)
              (dom/div {:className "stat-row"}
                (dom/span {:className "stat-label"} "Merchant")
                (dom/span {:className "stat-value"} (:transaction/merchant t))))
            (when (:transaction/note t)
              (dom/div {:className "stat-row"}
                (dom/span {:className "stat-label"} "Note")
                (dom/span {:className "stat-value"} (:transaction/note t))))
            (when-let [a (or (:transaction/account resolved) (:transaction/from-account resolved))]
              (dom/div {:className "stat-row"}
                (dom/span {:className "stat-label"}
                  (if (= :transfer (:transaction/type t)) "From" "Account"))
                (dom/span {:className "stat-value"} (:account/name a))))
            (when-let [a (:transaction/to-account resolved)]
              (dom/div {:className "stat-row"}
                (dom/span {:className "stat-label"} "To")
                (dom/span {:className "stat-value"} (:account/name a))))
            (when (> (count (:transaction/line-items resolved)) 1)
              (dom/div {:className "mt-4"}
                (dom/div {:className "card-title mb-2"} "SPLIT ITEMS")
                (map-indexed (fn [i li]
                               (dom/div {:key i :className "stat-row"}
                                 (dom/span {:className "stat-label"}
                                   (str (:category/icon (:line-item/category li)) " "
                                        (:category/name (:line-item/category li))))
                                 (dom/span {:className "stat-value"}
                                   (fmt (:line-item/amount li)))))
                             (:transaction/line-items resolved))))

            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-danger btn-sm" :style {:flex 1}
                           :onClick (fn []
                                      (comp/transact! this
                                        [(tx/delete-transaction {:id view-id})
                                         (settings/set-ui-state {:path [:ui/viewing-transaction] :value nil})
                                         (settings/show-toast {:message "Transaction deleted"})]))}
                "Delete")
              (dom/button {:className "btn btn-secondary btn-sm" :style {:flex 1}
                           :onClick #(comp/transact! this
                                       [(settings/set-ui-state {:path [:ui/viewing-transaction] :value nil})])}
                "Close"))))))))

(def ui-transaction-list (comp/factory TransactionList))
