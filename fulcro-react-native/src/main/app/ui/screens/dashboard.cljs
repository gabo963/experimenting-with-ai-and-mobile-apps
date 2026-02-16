(ns app.ui.screens.dashboard
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.storage.sqlite :as db]
    [app.model.account :as account]
    [clojure.string :as str]))

(defn- net-worth [accounts]
  (reduce (fn [total acct]
            (if (= :active (:account/status acct))
              (if (account/credit-card? acct)
                (- total (:account/balance acct))
                (+ total (:account/balance acct)))
              total))
          0 accounts))

(defn- account-card [{:keys [account currency-code on-press]}]
  (rn/touchable-opacity
    {:style (merge (:card styles/common) {:flexDirection "row" :alignItems "center"})
     :onPress on-press}
    (rn/view {:style {:width 40 :height 40 :borderRadius 20
                      :backgroundColor (:bg-input styles/colors)
                      :alignItems "center" :justifyContent "center"
                      :marginRight (:md styles/spacing)}}
      (rn/text {:style {:fontSize 16}}
        (case (:account/type account)
          :cash "💵"
          :debit-checking "🏦"
          :savings "🏧"
          :credit-card "💳"
          "💰")))
    (rn/view {:style {:flex 1}}
      (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes) :fontWeight "600"}}
        (:account/name account))
      (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
        (str/replace (name (:account/type account)) "-" " ")))
    (rn/view {:style {:alignItems "flex-end"}}
      (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes) :fontWeight "600"}}
        (currency/format-amount (:account/balance account) currency-code))
      (when (account/credit-card? account)
        (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
          (str "Available: " (currency/format-amount (account/available-credit account) currency-code)))))))

(defn- budget-alert-card [{:keys [category-name spent limit color currency-code]}]
  (let [pct (if (pos? limit) (* 100 (/ spent limit)) 0)
        over? (>= pct 100)
        warning? (and (>= pct 80) (< pct 100))]
    (rn/view {:style (merge (:card styles/common) {:flexDirection "row" :alignItems "center"})}
      (rn/view {:style {:width 4 :height 40 :borderRadius 2
                        :backgroundColor (cond over? (:danger styles/colors)
                                               warning? (:warning styles/colors)
                                               :else color)
                        :marginRight (:md styles/spacing)}})
      (rn/view {:style {:flex 1}}
        (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
          category-name)
        (rn/view {:style {:flexDirection "row" :alignItems "center" :marginTop 4}}
          (rn/view {:style {:flex 1 :height 4 :backgroundColor (:bg-input styles/colors)
                            :borderRadius 2}}
            (rn/view {:style {:width (str (min pct 100) "%") :height 4 :borderRadius 2
                              :backgroundColor (cond over? (:danger styles/colors)
                                                     warning? (:warning styles/colors)
                                                     :else (:primary styles/colors))}}))))
      (rn/view {:style {:alignItems "flex-end" :marginLeft (:md styles/spacing)}}
        (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes)}}
          (str (currency/format-amount spent currency-code) " / "
               (currency/format-amount limit currency-code)))
        (when over?
          (rn/text {:style {:color (:danger styles/colors) :fontSize (:xs styles/font-sizes)}}
            (str "Over by " (currency/format-amount (- spent limit) currency-code))))))))

(defn- recent-transaction-row [{:keys [txn currency-code categories]}]
  (let [cat-ref (-> txn :transaction/line-items first)
        cat     (when cat-ref (get categories (second (:line-item/category cat-ref))))]
    (rn/view {:style {:flexDirection "row" :alignItems "center"
                      :paddingVertical (:sm styles/spacing)
                      :borderBottomWidth 1 :borderBottomColor (:border styles/colors)}}
      (rn/view {:style {:width 36 :height 36 :borderRadius 18
                        :backgroundColor (or (:category/color cat) (:bg-input styles/colors))
                        :alignItems "center" :justifyContent "center"
                        :marginRight (:md styles/spacing) :opacity 0.8}}
        (rn/text {:style {:fontSize 12 :color "#FFF"}}
          (or (first (:category/name cat)) "?")))
      (rn/view {:style {:flex 1}}
        (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes) :fontWeight "500"}}
          (or (:transaction/merchant txn) (:category/name cat) "Transaction"))
        (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
          (d/format-display-date (:transaction/date txn))))
      (rn/text {:style {:color (case (:transaction/type txn)
                                 :income (:positive styles/colors)
                                 :expense (:negative styles/colors)
                                 (:text styles/colors))
                        :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
        (str (case (:transaction/type txn) :expense "-" :income "+" "")
             (currency/format-amount (:transaction/amount txn) currency-code))))))

(defn dashboard-screen [{:keys [navigation]}]
  (let [[data set-data!] (react/useState nil)
        load-data (fn []
                    (let [accounts   (db/load-accounts)
                          txns       (db/load-transactions)
                          budgets    (db/load-budgets)
                          categories (db/load-categories)
                          cur        (db/get-setting :currency-code)
                          month      (d/current-month)
                          cat-map    (into {} (map (fn [c] [(:category/id c) c]) categories))
                          li-spent   (let [rows (db/query
                                                  "SELECT li.category_id, SUM(li.amount) as total
                                                   FROM line_items li
                                                   JOIN transactions t ON t.id = li.transaction_id
                                                   WHERE t.type = 'expense' AND t.date >= ? AND t.date <= ?
                                                   GROUP BY li.category_id"
                                                  (d/month-start month) (d/month-end month))]
                                       (into {} (map (fn [r] [(:category_id r) (:total r)]) rows)))
                          active-accts (filter account/active? accounts)
                          recent-5  (take 5 txns)
                          li-map    (into {} (mapcat
                                              (fn [t] (map (fn [li] [(:line-item/id li) li])
                                                           (:transaction/line-items t)))
                                              txns))
                          budget-alerts (->> budgets
                                             (map (fn [b]
                                                    (let [cat-id (second (:budget/category b))
                                                          spent  (get li-spent cat-id 0)
                                                          pct    (if (pos? (:budget/limit b))
                                                                   (* 100 (/ spent (:budget/limit b)))
                                                                   0)]
                                                      (when (>= pct 80)
                                                        {:category-name (:category/name (get cat-map cat-id))
                                                         :color         (:category/color (get cat-map cat-id))
                                                         :spent         spent
                                                         :limit         (:budget/limit b)
                                                         :pct           pct}))))
                                             (filter some?)
                                             (sort-by :pct >))]
                      (set-data! {:accounts active-accts
                                  :net-worth (net-worth accounts)
                                  :currency cur
                                  :budget-alerts budget-alerts
                                  :recent-txns recent-5
                                  :categories cat-map
                                  :li-map li-map})))]
    (react/useEffect
      (fn []
        (load-data)
        (let [unsub (.addListener navigation "focus" load-data)]
          (fn [] (.remove unsub))))
      #js [])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (rn/scroll-view {:style (:screen styles/common)
                       :contentContainerStyle {:padding (:md styles/spacing)}}
        (rn/view {:style {:alignItems "center" :marginVertical (:lg styles/spacing)}}
          (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:sm styles/font-sizes)}}
            "Net Worth")
          (rn/text {:style (merge (:amount-large styles/common)
                                  {:color (if (neg? (:net-worth data))
                                            (:negative styles/colors) (:text styles/colors))})}
            (currency/format-amount (:net-worth data) (:currency data))))

        (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:sm styles/spacing)
                                                            :fontWeight "600"})}
          "Accounts")
        (for [acct (:accounts data)]
          (account-card {:key (:account/id acct)
                         :account acct
                         :currency-code (:currency data)
                         :on-press #(.navigate navigation "AccountDetail"
                                               #js {:accountId (:account/id acct)})}))

        (when (seq (:budget-alerts data))
          (rn/view {}
            (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:sm styles/spacing)
                                                                :marginTop (:md styles/spacing)
                                                                :fontWeight "600"})}
              "Budget Alerts")
            (for [[idx alert] (map-indexed vector (:budget-alerts data))]
              (budget-alert-card (assoc alert :key idx :currency-code (:currency data))))))

        (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:sm styles/spacing)
                                                            :marginTop (:md styles/spacing)
                                                            :fontWeight "600"})}
          "Recent Transactions")
        (if (seq (:recent-txns data))
          (rn/view {:style (:card styles/common)}
            (for [txn (:recent-txns data)]
              (recent-transaction-row {:key (:transaction/id txn)
                                       :txn txn
                                       :currency-code (:currency data)
                                       :categories (:categories data)})))
          (rn/text {:style {:color (:text-muted styles/colors) :textAlign "center"
                            :padding (:lg styles/spacing)}}
            "No transactions yet. Tap + to add one!"))))))
