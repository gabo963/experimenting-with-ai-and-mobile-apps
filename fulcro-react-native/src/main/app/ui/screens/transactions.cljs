(ns app.ui.screens.transactions
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.storage.sqlite :as db]
    [clojure.string :as str]))

(defn- transaction-row [{:keys [txn currency-code categories on-press on-delete]}]
  (let [first-li (first (:transaction/line-items txn))
        cat-id   (when first-li (second (:line-item/category first-li)))
        cat      (get categories cat-id)]
    (rn/touchable-opacity
      {:style {:flexDirection "row" :alignItems "center"
               :paddingVertical (:md styles/spacing) :paddingHorizontal (:md styles/spacing)
               :borderBottomWidth 1 :borderBottomColor (:border styles/colors)}
       :onPress on-press
       :onLongPress (fn []
                      (.alert rn/alert "Delete Transaction"
                              "Are you sure you want to delete this transaction?"
                              (clj->js [{:text "Cancel" :style "cancel"}
                                        {:text "Delete" :style "destructive"
                                         :onPress on-delete}])))}
      (rn/view {:style {:width 40 :height 40 :borderRadius 20
                        :backgroundColor (or (:category/color cat) (:bg-input styles/colors))
                        :alignItems "center" :justifyContent "center"
                        :marginRight (:md styles/spacing) :opacity 0.8}}
        (rn/text {:style {:fontSize 14 :color "#FFF" :fontWeight "600"}}
          (or (first (:category/name cat)) (case (:transaction/type txn) :transfer "⇄" "?"))))
      (rn/view {:style {:flex 1}}
        (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes)
                          :fontWeight "500"}}
          (or (:transaction/merchant txn) (:category/name cat) "Transaction"))
        (rn/view {:style {:flexDirection "row" :alignItems "center" :marginTop 2}}
          (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
            (d/format-display-date (:transaction/date txn)))
          (when (:transaction/note txn)
            (rn/text {:style {:color (:text-muted styles/colors) :fontSize (:xs styles/font-sizes)
                              :marginLeft (:sm styles/spacing)}}
              (let [n (:transaction/note txn)]
                (if (> (count n) 20) (str (subs n 0 20) "…") n))))))
      (rn/text {:style {:color (case (:transaction/type txn)
                                 :income (:positive styles/colors)
                                 :expense (:negative styles/colors)
                                 (:text-secondary styles/colors))
                        :fontSize (:md styles/font-sizes) :fontWeight "600"}}
        (str (case (:transaction/type txn) :expense "-" :income "+" "")
             (currency/format-amount (:transaction/amount txn) currency-code))))))

(defn transactions-screen [{:keys [navigation]}]
  (let [[data set-data!] (react/useState nil)
        [search set-search!] (react/useState "")
        [type-filter set-type-filter!] (react/useState :all)
        load-data (fn []
                    (let [txns (db/load-transactions)
                          categories (into {} (map (fn [c] [(:category/id c) c]) (db/load-categories)))
                          cur (db/get-setting :currency-code)]
                      (set-data! {:transactions txns :categories categories :currency cur})))]
    (react/useEffect
      (fn []
        (load-data)
        (let [unsub (.addListener navigation "focus" load-data)]
          (fn [] (.remove unsub))))
      #js [])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (let [filtered (->> (:transactions data)
                          (filter (fn [txn]
                                    (and (or (= type-filter :all)
                                             (= (:transaction/type txn) type-filter))
                                         (or (empty? search)
                                             (let [q (str/lower-case search)]
                                               (or (and (:transaction/merchant txn)
                                                        (str/includes? (str/lower-case (:transaction/merchant txn)) q))
                                                   (and (:transaction/note txn)
                                                        (str/includes? (str/lower-case (:transaction/note txn)) q))
                                                   (let [amt-str (str (:transaction/amount txn))]
                                                     (str/includes? amt-str search)))))))))]
        (rn/view {:style (:screen styles/common)}
          (rn/view {:style {:padding (:md styles/spacing)}}
            (rn/text-input
              {:style (merge (:input styles/common) {:marginBottom (:sm styles/spacing)})
               :value search :onChangeText set-search!
               :placeholder "Search merchant, note, or amount..."
               :placeholderTextColor (:text-muted styles/colors)})
            (ff/segmented-control
              {:options [{:key :all :label "All"}
                         {:key :expense :label "Expenses"}
                         {:key :income :label "Income"}
                         {:key :transfer :label "Transfers"}]
               :selected type-filter :on-select set-type-filter!}))
          (rn/flat-list
            {:data (clj->js (map-indexed (fn [i t] (assoc t :key (str i))) filtered))
             :keyExtractor (fn [item] (.-key item))
             :renderItem (fn [info]
                           (let [item (js->clj (.-item info) :keywordize-keys true)
                                 txn (-> item
                                         (update :transaction/type keyword)
                                         (update :transaction/line-items
                                                 (fn [lis] (mapv (fn [li]
                                                                   (update li :line-item/category
                                                                           (fn [c] (if (vector? c) c
                                                                                     [:category/id (:category/id c)]))))
                                                                 lis))))]
                             (rn/view {}
                               (transaction-row
                                 {:txn txn
                                  :currency-code (:currency data)
                                  :categories (:categories data)
                                  :on-press #(.navigate navigation "TransactionDetail"
                                                        #js {:transactionId (:transaction/id txn)})
                                  :on-delete (fn []
                                               (let [t (first (filter
                                                                #(= (:transaction/id %) (:transaction/id txn))
                                                                (:transactions data)))]
                                                 (when t
                                                   (let [amt (:transaction/amount t)
                                                         ttype (:transaction/type t)]
                                                     (when (= ttype :expense)
                                                       (let [acct-id (second (:transaction/source-account t))
                                                             acct (db/query-one "SELECT balance FROM accounts WHERE id = ?" acct-id)]
                                                         (db/update-account-balance! acct-id (+ (:balance acct) amt))))
                                                     (when (= ttype :income)
                                                       (let [acct-id (second (:transaction/dest-account t))
                                                             acct (db/query-one "SELECT balance FROM accounts WHERE id = ?" acct-id)]
                                                         (db/update-account-balance! acct-id (- (:balance acct) amt))))
                                                     (when (= ttype :transfer)
                                                       (let [from-id (second (:transaction/source-account t))
                                                             to-id (second (:transaction/dest-account t))
                                                             from (db/query-one "SELECT balance FROM accounts WHERE id = ?" from-id)
                                                             to (db/query-one "SELECT balance FROM accounts WHERE id = ?" to-id)]
                                                         (db/update-account-balance! from-id (+ (:balance from) amt))
                                                         (db/update-account-balance! to-id (- (:balance to) amt))))
                                                     (db/delete-transaction! (:transaction/id t))
                                                     (load-data)))))}))))
             :ListEmptyComponent
             (rn/view {:style {:padding (:xl styles/spacing) :alignItems "center"}}
               (rn/text {:style {:color (:text-muted styles/colors) :fontSize (:md styles/font-sizes)}}
                 "No transactions found."))}))))))
