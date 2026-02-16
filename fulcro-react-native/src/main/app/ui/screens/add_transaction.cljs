(ns app.ui.screens.add-transaction
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.shorthand :as shorthand]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.util.id :as id]
    [app.storage.sqlite :as db]
    [app.model.settings :as settings]
    [clojure.string :as str]))

(defn- validate-amount [amount-str]
  (let [n (js/parseFloat amount-str)]
    (cond
      (or (empty? amount-str) (js/isNaN n)) "Amount must be greater than zero"
      (<= n 0) "Amount must be greater than zero"
      (> n 999999999.99) "Amount exceeds maximum"
      :else nil)))

(defn- check-overdraw [account amount]
  (when account
    (let [balance (:account/balance account)
          new-balance (- balance amount)]
      (cond
        (and (#{:cash :debit-checking :savings} (:account/type account))
             (neg? new-balance))
        (str "This will overdraw your account. Balance will be "
             (currency/format-amount new-balance (db/get-setting :currency-code)) ". Continue?")

        (and (= :credit-card (:account/type account))
             (:account/credit-limit account)
             (> (+ balance amount) (:account/credit-limit account)))
        (let [over (- (+ balance amount) (:account/credit-limit account))]
          (str "This will exceed your credit limit by "
               (currency/format-amount over (db/get-setting :currency-code)) ". Continue?"))

        :else nil))))

(defn- check-budget-warning [category-id amount]
  (when category-id
    (let [month   (d/current-month)
          budgets (db/query "SELECT * FROM budget_rules WHERE category_id = ? AND month = ?"
                            category-id month)]
      (when-let [budget (first budgets)]
        (let [spent-rows (db/query
                           "SELECT SUM(li.amount) as total FROM line_items li
                            JOIN transactions t ON t.id = li.transaction_id
                            WHERE li.category_id = ? AND t.type = 'expense'
                            AND t.date >= ? AND t.date <= ?"
                           category-id (d/month-start month) (d/month-end month))
              spent (or (:total (first spent-rows)) 0)
              new-total (+ spent amount)
              limit (:budget_limit budget)]
          (when (> new-total limit)
            (str "This expense will put "
                 (:category/name (first (filter #(= (:category/id %) category-id)
                                                (db/load-categories))))
                 " over budget by "
                 (currency/format-amount (- new-total limit) (db/get-setting :currency-code))
                 ". Continue?")))))))

(defn- save-expense! [{:keys [amount date account-id category-id merchant note line-items]}]
  (let [txn-id   (id/new-uuid)
        lis      (if (seq line-items)
                   line-items
                   [{:line-item/id       (id/new-uuid)
                     :line-item/amount   amount
                     :line-item/category [:category/id category-id]}])
        txn      (cond-> {:transaction/id           txn-id
                          :transaction/amount       amount
                          :transaction/date         date
                          :transaction/type         :expense
                          :transaction/source-account [:account/id account-id]
                          :transaction/created-at   (str (js/Date.))}
                   (seq merchant) (assoc :transaction/merchant merchant)
                   (seq note)     (assoc :transaction/note note))]
    (db/save-transaction! txn)
    (doseq [li lis]
      (db/save-line-item! txn-id li))
    (let [acct (db/query-one "SELECT balance FROM accounts WHERE id = ?" account-id)]
      (db/update-account-balance! account-id (- (:balance acct) amount)))))

(defn- save-income! [{:keys [amount date account-id category-id source note]}]
  (let [txn-id (id/new-uuid)
        li-id  (id/new-uuid)
        txn    (cond-> {:transaction/id         txn-id
                        :transaction/amount     amount
                        :transaction/date       date
                        :transaction/type       :income
                        :transaction/dest-account [:account/id account-id]
                        :transaction/created-at (str (js/Date.))}
                 (seq source)  (assoc :transaction/merchant source)
                 (seq note)    (assoc :transaction/note note))]
    (db/save-transaction! txn)
    (db/save-line-item! txn-id {:line-item/id li-id :line-item/amount amount
                                 :line-item/category [:category/id category-id]})
    (let [acct (db/query-one "SELECT balance FROM accounts WHERE id = ?" account-id)]
      (db/update-account-balance! account-id (+ (:balance acct) amount)))))

(defn- save-transfer! [{:keys [amount date from-account-id to-account-id note]}]
  (let [txn-id (id/new-uuid)
        txn    (cond-> {:transaction/id             txn-id
                        :transaction/amount         amount
                        :transaction/date           date
                        :transaction/type           :transfer
                        :transaction/source-account [:account/id from-account-id]
                        :transaction/dest-account   [:account/id to-account-id]
                        :transaction/created-at     (str (js/Date.))}
                 (seq note) (assoc :transaction/note note))]
    (db/save-transaction! txn)
    (let [from (db/query-one "SELECT balance FROM accounts WHERE id = ?" from-account-id)
          to   (db/query-one "SELECT balance FROM accounts WHERE id = ?" to-account-id)]
      (db/update-account-balance! from-account-id (- (:balance from) amount))
      (db/update-account-balance! to-account-id (+ (:balance to) amount)))))

(defn- split-entry-panel [{:keys [total-amount line-items set-line-items! categories currency-code]}]
  (let [[new-amount set-new-amount!] (react/useState "")
        [new-cat-id set-new-cat-id!] (react/useState nil)
        [show-cats set-show-cats!] (react/useState false)
        running-total (reduce + 0 (map :line-item/amount line-items))
        remaining (- total-amount running-total)]
    (rn/view {:style {:marginTop (:md styles/spacing)}}
      (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                        :marginBottom (:sm styles/spacing)}}
        (rn/text {:style {:color (:text styles/colors) :fontWeight "600"}}
          (str "Split Total: " (currency/format-amount total-amount currency-code)))
        (rn/text {:style {:color (if (zero? remaining) (:success styles/colors) (:warning styles/colors))
                          :fontWeight "600"}}
          (str "Remaining: " (currency/format-amount remaining currency-code))))
      (for [[idx li] (map-indexed vector line-items)]
        (let [cat (first (filter #(= (:category/id %) (second (:line-item/category li))) categories))]
          (rn/view {:key idx :style {:flexDirection "row" :alignItems "center"
                                     :paddingVertical (:xs styles/spacing)
                                     :borderBottomWidth 1 :borderBottomColor (:border styles/colors)}}
            (rn/view {:style {:flex 1}}
              (rn/text {:style {:color (:text styles/colors)}}
                (str (currency/format-amount (:line-item/amount li) currency-code)
                     " — " (or (:category/name cat) "Unknown"))))
            (rn/touchable-opacity
              {:onPress #(set-line-items! (vec (concat (subvec line-items 0 idx)
                                                       (subvec line-items (inc idx)))))}
              (rn/text {:style {:color (:danger styles/colors) :fontSize 18}} "✕")))))
      (rn/view {:style {:flexDirection "row" :alignItems "center" :marginTop (:sm styles/spacing)}}
        (rn/text-input
          {:style (merge (:input styles/common) {:flex 1 :marginRight (:sm styles/spacing)})
           :value new-amount :onChangeText set-new-amount!
           :placeholder "Amount" :keyboardType "decimal-pad"
           :placeholderTextColor (:text-muted styles/colors)})
        (rn/touchable-opacity
          {:style (merge (:input styles/common) {:flex 1 :marginRight (:sm styles/spacing)})
           :onPress #(set-show-cats! true)}
          (rn/text {:style {:color (if new-cat-id (:text styles/colors) (:text-muted styles/colors))}}
            (or (:category/name (first (filter #(= (:category/id %) new-cat-id) categories)))
                "Category")))
        (rn/touchable-opacity
          {:style {:backgroundColor (:primary styles/colors) :borderRadius 8
                   :width 40 :height 40 :alignItems "center" :justifyContent "center"}
           :onPress (fn []
                      (let [amt (js/parseFloat new-amount)]
                        (when (and (not (js/isNaN amt)) (pos? amt) new-cat-id)
                          (set-line-items!
                            (conj line-items
                                  {:line-item/id       (id/new-uuid)
                                   :line-item/amount   amt
                                   :line-item/category [:category/id new-cat-id]}))
                          (set-new-amount! "")
                          (set-new-cat-id! nil))))}
          (rn/text {:style {:color (:text styles/colors) :fontSize 20 :fontWeight "700"}} "+")))
      (ff/selection-modal
        {:visible show-cats :title "Select Category"
         :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) categories)
         :on-select (fn [item] (set-new-cat-id! (:id item)) (set-show-cats! false))
         :on-close #(set-show-cats! false)}))))

(defn expense-form [{:keys [accounts categories currency-code on-saved]}]
  (let [[shorthand set-shorthand!] (react/useState "")
        [amount set-amount!] (react/useState "")
        [acct-id set-acct-id!] (react/useState (:account/id (first accounts)))
        [cat-id set-cat-id!] (react/useState nil)
        [merchant set-merchant!] (react/useState "")
        [note set-note!] (react/useState "")
        [date-val set-date!] (react/useState (d/today))
        [errors set-errors!] (react/useState {})
        [show-accts set-show-accts!] (react/useState false)
        [show-cats set-show-cats!] (react/useState false)
        [splitting? set-splitting!] (react/useState false)
        [line-items set-line-items!] (react/useState [])
        selected-acct (first (filter #(= (:account/id %) acct-id) accounts))
        selected-cat  (first (filter #(= (:category/id %) cat-id) categories))
        parse-and-fill! (fn []
                          (when (seq shorthand)
                            (let [merchant-hist (map :merchant
                                                    (db/query "SELECT DISTINCT merchant FROM transactions
                                                              WHERE merchant IS NOT NULL"))
                                  parsed (shorthand/parse-shorthand shorthand categories accounts merchant-hist)]
                              (when (:amount parsed) (set-amount! (str (:amount parsed))))
                              (when (:category-id parsed) (set-cat-id! (:category-id parsed)))
                              (when (:merchant parsed) (set-merchant! (:merchant parsed)))
                              (when (:account-id parsed) (set-acct-id! (:account-id parsed)))
                              (when (:note parsed) (set-note! (:note parsed))))))]
    (rn/scroll-view {:style {:flex 1} :contentContainerStyle {:padding (:md styles/spacing)}}
      (rn/view {:style {:flexDirection "row" :marginBottom (:md styles/spacing)}}
        (rn/text-input
          {:style (merge (:input styles/common) {:flex 1 :marginRight (:sm styles/spacing)})
           :value shorthand :onChangeText set-shorthand!
           :placeholder "e.g. $45 groceries at Walmart"
           :placeholderTextColor (:text-muted styles/colors)
           :onSubmitEditing parse-and-fill!
           :returnKeyType "done"})
        (rn/touchable-opacity
          {:style {:backgroundColor (:primary styles/colors) :borderRadius 8
                   :paddingHorizontal (:md styles/spacing) :justifyContent "center"}
           :onPress parse-and-fill!}
          (rn/text {:style {:color (:text styles/colors) :fontWeight "600"}} "Parse")))
      (ff/labeled-amount-input
        {:label "Amount" :value amount :on-change set-amount!
         :currency-symbol (:symbol (settings/currency-by-code currency-code))
         :error (:amount errors)})
      (ff/picker-button
        {:label "Account" :value (:account/name selected-acct)
         :on-press #(set-show-accts! true)})
      (ff/picker-button
        {:label "Category" :value (:category/name selected-cat)
         :placeholder "Select category"
         :on-press #(set-show-cats! true)})
      (ff/labeled-input {:label "Date" :value date-val :on-change set-date!
                         :placeholder "YYYY-MM-DD"})
      (ff/labeled-input {:label "Merchant (optional)" :value merchant :on-change set-merchant!})
      (ff/labeled-input {:label "Note (optional)" :value note :on-change set-note!})

      (when-not splitting?
        (ff/secondary-button
          {:title "Split Transaction"
           :on-press (fn []
                       (let [amt (js/parseFloat amount)]
                         (when (and (not (js/isNaN amt)) (pos? amt))
                           (set-splitting! true))))}))

      (when splitting?
        (split-entry-panel
          {:total-amount (js/parseFloat amount)
           :line-items line-items
           :set-line-items! set-line-items!
           :categories categories
           :currency-code currency-code}))

      (rn/view {:style {:marginTop (:lg styles/spacing) :gap (:sm styles/spacing)}}
        (ff/primary-button
          {:title "Save"
           :disabled (or (some? (validate-amount amount))
                         (nil? acct-id)
                         (and (not splitting?) (nil? cat-id))
                         (and splitting? (let [total (js/parseFloat amount)]
                                           (not= total (reduce + 0 (map :line-item/amount line-items))))))
           :on-press (fn []
                       (let [amt (js/parseFloat amount)
                             amt-err (validate-amount amount)]
                         (if amt-err
                           (set-errors! {:amount amt-err})
                           (let [overdraw (check-overdraw selected-acct amt)
                                 budget-warn (when (not splitting?)
                                               (check-budget-warning cat-id amt))
                                 warnings (filter some? [overdraw budget-warn])]
                             (if (seq warnings)
                               (.alert rn/alert "Warning" (str/join "\n\n" warnings)
                                       (clj->js [{:text "Cancel" :style "cancel"}
                                                  {:text "Save Anyway"
                                                   :onPress (fn []
                                                              (save-expense!
                                                                {:amount amt :date date-val
                                                                 :account-id acct-id :category-id cat-id
                                                                 :merchant merchant :note note
                                                                 :line-items (when splitting? line-items)})
                                                              (on-saved))}]))
                               (do (save-expense!
                                     {:amount amt :date date-val
                                      :account-id acct-id :category-id cat-id
                                      :merchant merchant :note note
                                      :line-items (when splitting? line-items)})
                                   (on-saved)))))))})
        (ff/secondary-button
          {:title "Save & Close"
           :on-press (fn []
                       (let [amt (js/parseFloat amount)]
                         (when (and (not (js/isNaN amt)) (pos? amt) acct-id
                                    (or cat-id splitting?))
                           (save-expense!
                             {:amount amt :date date-val
                              :account-id acct-id :category-id cat-id
                              :merchant merchant :note note
                              :line-items (when splitting? line-items)})
                           (on-saved :close))))}))

      (ff/selection-modal
        {:visible show-accts :title "Select Account"
         :items (mapv (fn [a] {:id (:account/id a) :label (:account/name a)}) accounts)
         :on-select (fn [item] (set-acct-id! (:id item)) (set-show-accts! false))
         :on-close #(set-show-accts! false)})
      (ff/selection-modal
        {:visible show-cats :title "Select Category"
         :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) categories)
         :on-select (fn [item] (set-cat-id! (:id item)) (set-show-cats! false))
         :on-close #(set-show-cats! false)}))))

(defn income-form [{:keys [accounts categories currency-code on-saved]}]
  (let [[amount set-amount!] (react/useState "")
        [acct-id set-acct-id!] (react/useState (:account/id (first accounts)))
        [cat-id set-cat-id!] (react/useState nil)
        [source set-source!] (react/useState "")
        [note set-note!] (react/useState "")
        [date-val set-date!] (react/useState (d/today))
        [show-accts set-show-accts!] (react/useState false)
        [show-cats set-show-cats!] (react/useState false)
        selected-acct (first (filter #(= (:account/id %) acct-id) accounts))
        selected-cat  (first (filter #(= (:category/id %) cat-id) categories))]
    (rn/scroll-view {:style {:flex 1} :contentContainerStyle {:padding (:md styles/spacing)}}
      (ff/labeled-amount-input
        {:label "Amount" :value amount :on-change set-amount!
         :currency-symbol (:symbol (settings/currency-by-code currency-code))})
      (ff/picker-button
        {:label "Destination Account" :value (:account/name selected-acct)
         :on-press #(set-show-accts! true)})
      (ff/picker-button
        {:label "Category" :value (:category/name selected-cat)
         :placeholder "Select category"
         :on-press #(set-show-cats! true)})
      (ff/labeled-input {:label "Date" :value date-val :on-change set-date!
                         :placeholder "YYYY-MM-DD"})
      (ff/labeled-input {:label "Source (optional)" :value source :on-change set-source!
                         :placeholder "e.g. Employer Inc."})
      (ff/labeled-input {:label "Note (optional)" :value note :on-change set-note!})
      (rn/view {:style {:marginTop (:lg styles/spacing)}}
        (ff/primary-button
          {:title "Save"
           :disabled (or (some? (validate-amount amount)) (nil? acct-id) (nil? cat-id))
           :on-press (fn []
                       (let [amt (js/parseFloat amount)]
                         (save-income! {:amount amt :date date-val
                                        :account-id acct-id :category-id cat-id
                                        :source source :note note})
                         (on-saved)))}))
      (ff/selection-modal
        {:visible show-accts :title "Select Account"
         :items (mapv (fn [a] {:id (:account/id a) :label (:account/name a)}) accounts)
         :on-select (fn [item] (set-acct-id! (:id item)) (set-show-accts! false))
         :on-close #(set-show-accts! false)})
      (ff/selection-modal
        {:visible show-cats :title "Select Category"
         :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) categories)
         :on-select (fn [item] (set-cat-id! (:id item)) (set-show-cats! false))
         :on-close #(set-show-cats! false)}))))

(defn transfer-form [{:keys [accounts currency-code on-saved]}]
  (let [[amount set-amount!] (react/useState "")
        [from-id set-from-id!] (react/useState nil)
        [to-id set-to-id!] (react/useState nil)
        [note set-note!] (react/useState "")
        [date-val set-date!] (react/useState (d/today))
        [show-from set-show-from!] (react/useState false)
        [show-to set-show-to!] (react/useState false)
        from-acct (first (filter #(= (:account/id %) from-id) accounts))
        to-acct   (first (filter #(= (:account/id %) to-id) accounts))]
    (rn/scroll-view {:style {:flex 1} :contentContainerStyle {:padding (:md styles/spacing)}}
      (ff/labeled-amount-input
        {:label "Amount" :value amount :on-change set-amount!
         :currency-symbol (:symbol (settings/currency-by-code currency-code))})
      (ff/picker-button
        {:label "From Account" :value (:account/name from-acct)
         :placeholder "Select source" :on-press #(set-show-from! true)})
      (ff/picker-button
        {:label "To Account" :value (:account/name to-acct)
         :placeholder "Select destination" :on-press #(set-show-to! true)})
      (ff/labeled-input {:label "Date" :value date-val :on-change set-date!
                         :placeholder "YYYY-MM-DD"})
      (ff/labeled-input {:label "Note (optional)" :value note :on-change set-note!})
      (rn/view {:style {:marginTop (:lg styles/spacing)}}
        (ff/primary-button
          {:title "Transfer"
           :disabled (or (some? (validate-amount amount))
                         (nil? from-id) (nil? to-id) (= from-id to-id))
           :on-press (fn []
                       (let [amt (js/parseFloat amount)]
                         (save-transfer! {:amount amt :date date-val
                                          :from-account-id from-id
                                          :to-account-id to-id :note note})
                         (on-saved)))}))
      (ff/selection-modal
        {:visible show-from :title "From Account"
         :items (mapv (fn [a] {:id (:account/id a) :label (:account/name a)})
                      (remove #(= (:account/id %) to-id) accounts))
         :on-select (fn [item] (set-from-id! (:id item)) (set-show-from! false))
         :on-close #(set-show-from! false)})
      (ff/selection-modal
        {:visible show-to :title "To Account"
         :items (mapv (fn [a] {:id (:account/id a) :label (:account/name a)})
                      (remove #(= (:account/id %) from-id) accounts))
         :on-select (fn [item] (set-to-id! (:id item)) (set-show-to! false))
         :on-close #(set-show-to! false)}))))

(defn add-transaction-screen [{:keys [navigation]}]
  (let [[tab set-tab!] (react/useState :expense)
        [data set-data!] (react/useState nil)
        load-data (fn []
                    (let [accounts (filter #(= :active (:account/status %)) (db/load-accounts))
                          categories (db/load-categories)
                          currency (db/get-setting :currency-code)]
                      (set-data! {:accounts accounts
                                  :expense-cats (filter #(= :expense (:category/type %)) categories)
                                  :income-cats (filter #(= :income (:category/type %)) categories)
                                  :currency currency})))
        reset-form! (fn [& [action]]
                      (load-data)
                      (when (= action :close)
                        (.goBack navigation)))]
    (react/useEffect (fn [] (load-data) js/undefined) #js [])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (rn/view {:style (:screen styles/common)}
        (rn/view {:style {:padding (:md styles/spacing)}}
          (ff/segmented-control
            {:options [{:key :expense :label "Expense"}
                       {:key :income :label "Income"}
                       {:key :transfer :label "Transfer"}]
             :selected tab :on-select set-tab!}))
        (case tab
          :expense  (rn/as-element expense-form
                      {:accounts (:accounts data)
                       :categories (:expense-cats data)
                       :currency-code (:currency data)
                       :on-saved reset-form!})
          :income   (rn/as-element income-form
                      {:accounts (:accounts data)
                       :categories (:income-cats data)
                       :currency-code (:currency data)
                       :on-saved reset-form!})
          :transfer (rn/as-element transfer-form
                      {:accounts (:accounts data)
                       :currency-code (:currency data)
                       :on-saved reset-form!}))))))
