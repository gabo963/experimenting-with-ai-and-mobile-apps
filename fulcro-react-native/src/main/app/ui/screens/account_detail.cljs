(ns app.ui.screens.account-detail
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.storage.sqlite :as db]
    [app.model.account :as account]
    [app.model.settings :as settings]
    [clojure.string :as str]))

(defn account-detail-screen [{:keys [route navigation]}]
  (let [account-id (when route (.. route -params -accountId))
        [data set-data!] (react/useState nil)
        [editing? set-editing!] (react/useState false)
        [new-name set-new-name!] (react/useState "")
        [new-cl set-new-cl!] (react/useState "")
        load-data (fn []
                    (let [acct-row (db/query-one "SELECT * FROM accounts WHERE id = ?" account-id)
                          txns (db/query
                                 "SELECT * FROM transactions
                                  WHERE source_account_id = ? OR dest_account_id = ?
                                  ORDER BY date DESC, created_at DESC"
                                 account-id account-id)
                          lis  (db/query "SELECT * FROM line_items")
                          li-by-txn (group-by :transaction_id lis)
                          cats (into {} (map (fn [c] [(:id c) c]) (db/query "SELECT * FROM categories")))
                          cur  (db/get-setting :currency-code)
                          acct {:account/id (:id acct-row)
                                :account/name (:name acct-row)
                                :account/type (keyword (:type acct-row))
                                :account/balance (:balance acct-row)
                                :account/credit-limit (:credit_limit acct-row)
                                :account/status (keyword (:status acct-row))}
                          txn-list (mapv (fn [t]
                                          (let [t-lis (get li-by-txn (:id t) [])]
                                            {:transaction/id (:id t)
                                             :transaction/amount (:amount t)
                                             :transaction/date (:date t)
                                             :transaction/type (keyword (:type t))
                                             :transaction/merchant (:merchant t)
                                             :transaction/note (:note t)
                                             :transaction/line-items
                                             (mapv (fn [li]
                                                     {:line-item/id (:id li)
                                                      :line-item/amount (:amount li)
                                                      :line-item/category [:category/id (:category_id li)]})
                                                   t-lis)}))
                                        txns)
                          inflows  (reduce + 0 (map :amount
                                                    (filter #(or (and (= (:type %) "income")
                                                                      (= (:dest_account_id %) account-id))
                                                                 (and (= (:type %) "transfer")
                                                                      (= (:dest_account_id %) account-id)))
                                                            txns)))
                          outflows (reduce + 0 (map :amount
                                                    (filter #(or (and (= (:type %) "expense")
                                                                      (= (:source_account_id %) account-id))
                                                                 (and (= (:type %) "transfer")
                                                                      (= (:source_account_id %) account-id)))
                                                            txns)))]
                      (set-data! {:account acct :transactions txn-list
                                  :categories cats :currency cur
                                  :inflows inflows :outflows outflows
                                  :net-change (- inflows outflows)})
                      (set-new-name! (:name acct-row))
                      (set-new-cl! (str (:credit_limit acct-row)))))]
    (react/useEffect (fn [] (when account-id (load-data)) js/undefined) #js [account-id])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (let [acct (:account data)]
        (rn/scroll-view {:style (:screen styles/common)
                         :contentContainerStyle {:padding (:md styles/spacing)}}
          (rn/view {:style (merge (:card styles/common) {:alignItems "center"
                                                          :paddingVertical (:lg styles/spacing)})}
            (rn/text {:style {:fontSize 40 :marginBottom (:sm styles/spacing)}}
              (case (:account/type acct) :cash "💵" :debit-checking "🏦"
                                          :savings "🏧" :credit-card "💳" "💰"))
            (if editing?
              (rn/view {:style {:width "100%"}}
                (ff/labeled-input {:label "Name" :value new-name :on-change set-new-name!})
                (when (account/credit-card? acct)
                  (ff/labeled-amount-input
                    {:label "Credit Limit" :value new-cl :on-change set-new-cl!
                     :currency-symbol (:symbol (settings/currency-by-code (:currency data)))}))
                (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing)}}
                  (rn/view {:style {:flex 1}}
                    (ff/secondary-button {:title "Cancel" :on-press #(set-editing! false)}))
                  (rn/view {:style {:flex 1}}
                    (ff/primary-button
                      {:title "Save"
                       :on-press (fn []
                                   (db/exec "UPDATE accounts SET name = ? WHERE id = ?" new-name account-id)
                                   (when (account/credit-card? acct)
                                     (let [cl (js/parseFloat new-cl)]
                                       (when-not (js/isNaN cl)
                                         (db/exec "UPDATE accounts SET credit_limit = ? WHERE id = ?"
                                                  cl account-id))))
                                   (set-editing! false)
                                   (load-data))}))))
              (rn/view {:style {:alignItems "center"}}
                (rn/text {:style {:color (:text styles/colors) :fontSize (:xl styles/font-sizes)
                                  :fontWeight "700"}}
                  (:account/name acct))
                (rn/text {:style {:color (:text-secondary styles/colors) :marginBottom (:md styles/spacing)}}
                  (str/replace (name (:account/type acct)) "-" " "))
                (rn/text {:style (merge (:amount-large styles/common)
                                        {:color (if (neg? (:account/balance acct))
                                                  (:negative styles/colors) (:text styles/colors))})}
                  (currency/format-amount (:account/balance acct) (:currency data)))
                (when (account/credit-card? acct)
                  (rn/view {:style {:marginTop (:sm styles/spacing) :alignItems "center"}}
                    (rn/text {:style {:color (:text-secondary styles/colors)}}
                      (str "Credit Limit: "
                           (currency/format-amount (:account/credit-limit acct) (:currency data))))
                    (rn/text {:style {:color (:positive styles/colors)}}
                      (str "Available: "
                           (currency/format-amount (account/available-credit acct) (:currency data)))))))))

          (when-not editing?
            (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing) :marginBottom (:md styles/spacing)}}
              (rn/view {:style {:flex 1}}
                (ff/secondary-button {:title "Edit" :on-press #(set-editing! true)}))
              (rn/view {:style {:flex 1}}
                (ff/danger-button
                  {:title "Close Account"
                   :on-press (fn []
                               (let [active-count (count (db/query
                                                           "SELECT id FROM accounts WHERE status = 'active'"))]
                                 (if (<= active-count 1)
                                   (.alert rn/alert "Cannot Close"
                                           "You must have at least one active account.")
                                   (.alert rn/alert "Close Account"
                                           "Closed accounts cannot be reopened. Historical data is preserved."
                                           (clj->js [{:text "Cancel" :style "cancel"}
                                                      {:text "Close" :style "destructive"
                                                       :onPress (fn []
                                                                  (db/exec "UPDATE accounts SET status = 'closed' WHERE id = ?"
                                                                           account-id)
                                                                  (.goBack navigation))}])))))}))))

          (rn/view {:style (merge (:card styles/common) {:flexDirection "row" :justifyContent "space-around"})}
            (rn/view {:style {:alignItems "center"}}
              (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
                "Inflows")
              (rn/text {:style {:color (:positive styles/colors) :fontWeight "600"}}
                (currency/format-amount (:inflows data) (:currency data))))
            (rn/view {:style {:alignItems "center"}}
              (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
                "Outflows")
              (rn/text {:style {:color (:negative styles/colors) :fontWeight "600"}}
                (currency/format-amount (:outflows data) (:currency data))))
            (rn/view {:style {:alignItems "center"}}
              (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
                "Net")
              (rn/text {:style {:color (if (neg? (:net-change data)) (:negative styles/colors)
                                         (:positive styles/colors))
                                :fontWeight "600"}}
                (currency/format-amount (:net-change data) (:currency data)))))

          (rn/text {:style (merge (:subtitle styles/common) {:fontWeight "600" :marginBottom (:sm styles/spacing)})}
            "Transaction History")
          (for [txn (:transactions data)]
            (let [first-li (first (:transaction/line-items txn))
                  cat-id (when first-li (second (:line-item/category first-li)))
                  cat (get (:categories data) cat-id)]
              (rn/view {:key (:transaction/id txn)
                        :style {:flexDirection "row" :alignItems "center"
                                :paddingVertical (:sm styles/spacing)
                                :borderBottomWidth 1 :borderBottomColor (:border styles/colors)}}
                (rn/view {:style {:flex 1}}
                  (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes)}}
                    (or (:transaction/merchant txn)
                        (:name cat)
                        (name (:transaction/type txn))))
                  (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
                    (d/format-display-date (:transaction/date txn))))
                (rn/text {:style {:color (case (:transaction/type txn)
                                           :income (:positive styles/colors)
                                           :expense (:negative styles/colors)
                                           (:text-secondary styles/colors))
                                  :fontWeight "600"}}
                  (str (case (:transaction/type txn) :expense "-" :income "+" "")
                       (currency/format-amount (:transaction/amount txn) (:currency data))))))))))))
