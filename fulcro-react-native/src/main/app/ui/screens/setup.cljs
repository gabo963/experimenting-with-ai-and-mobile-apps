(ns app.ui.screens.setup
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.model.settings :as settings]
    [app.model.account :as account]
    [app.model.recurring :as recurring]
    [app.storage.sqlite :as db]
    [app.util.id :as id]
    [app.util.date :as d]
    [clojure.string :as str]
    [com.fulcrologic.fulcro.components :as comp]
    [com.fulcrologic.fulcro.mutations :as m]))

(defn currency-step [{:keys [on-next]}]
  (let [[search set-search!] (react/useState "")
        [selected set-selected!] (react/useState nil)
        filtered (filter
                   (fn [c]
                     (let [q (str/lower-case search)]
                       (or (str/includes? (str/lower-case (:code c)) q)
                           (str/includes? (str/lower-case (:name c)) q))))
                   settings/supported-currencies)]
    (rn/view {:style (merge (:screen styles/common) {:padding (:lg styles/spacing)})}
      (rn/text {:style (merge (:title styles/common) {:marginBottom (:sm styles/spacing)
                                                       :marginTop (:xl styles/spacing)})}
        "Select Your Currency")
      (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:lg styles/spacing)})}
        "This cannot be changed later.")
      (rn/text-input
        {:style (merge (:input styles/common) {:marginBottom (:md styles/spacing)})
         :value search
         :onChangeText set-search!
         :placeholder "Search currencies..."
         :placeholderTextColor (:text-muted styles/colors)})
      (rn/scroll-view {:style {:flex 1}}
        (for [currency filtered]
          (rn/touchable-opacity
            {:key (:code currency)
             :style (merge {:padding (:md styles/spacing)
                            :borderRadius 8
                            :marginBottom (:xs styles/spacing)
                            :flexDirection "row"
                            :alignItems "center"}
                           (when (= selected (:code currency))
                             {:backgroundColor (:primary-dark styles/colors)}))
             :onPress #(set-selected! (:code currency))}
            (rn/text {:style {:color (:text styles/colors) :fontSize (:lg styles/font-sizes)
                              :width 50}} (:symbol currency))
            (rn/view {:style {:flex 1}}
              (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes)
                                :fontWeight "600"}} (:code currency))
              (rn/text {:style {:color (:text-secondary styles/colors)
                                :fontSize (:sm styles/font-sizes)}} (:name currency))))))
      (ff/primary-button
        {:title "Continue"
         :disabled (nil? selected)
         :on-press #(on-next selected)}))))

(defn account-step [{:keys [on-next currency-code]}]
  (let [[name-val set-name!] (react/useState "")
        [acct-type set-type!] (react/useState :debit-checking)
        [balance set-balance!] (react/useState "0")
        [credit-limit set-cl!] (react/useState "0")
        [errors set-errors!] (react/useState {})
        currency (settings/currency-by-code currency-code)
        types [{:key :cash :label "Cash"}
               {:key :debit-checking :label "Checking"}
               {:key :savings :label "Savings"}
               {:key :credit-card :label "Credit Card"}]]
    (rn/view {:style (merge (:screen styles/common) {:padding (:lg styles/spacing)})}
      (rn/text {:style (merge (:title styles/common) {:marginBottom (:sm styles/spacing)
                                                       :marginTop (:xl styles/spacing)})}
        "Create Your First Account")
      (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:lg styles/spacing)})}
        "Start tracking your money.")
      (ff/labeled-input
        {:label "Account Name" :value name-val :on-change set-name!
         :placeholder "e.g. Main Checking" :error (:name errors)})
      (rn/text {:style (:label styles/common)} "Account Type")
      (rn/view {:style {:flexDirection "row" :flexWrap "wrap" :marginBottom (:md styles/spacing)}}
        (for [{:keys [key label]} types]
          (rn/touchable-opacity
            {:key (str key)
             :style (merge {:paddingHorizontal (:md styles/spacing)
                            :paddingVertical (:sm styles/spacing)
                            :borderRadius 8 :marginRight (:sm styles/spacing)
                            :marginBottom (:sm styles/spacing)
                            :borderWidth 1 :borderColor (:border styles/colors)}
                           (when (= acct-type key)
                             {:backgroundColor (:primary styles/colors)
                              :borderColor (:primary styles/colors)}))
             :onPress #(set-type! key)}
            (rn/text {:style {:color (if (= acct-type key) (:text styles/colors)
                                       (:text-secondary styles/colors))
                              :fontSize (:sm styles/font-sizes)}} label))))
      (ff/labeled-amount-input
        {:label "Opening Balance" :value balance :on-change set-balance!
         :currency-symbol (:symbol currency) :error (:balance errors)})
      (when (= acct-type :credit-card)
        (ff/labeled-amount-input
          {:label "Credit Limit" :value credit-limit :on-change set-cl!
           :currency-symbol (:symbol currency) :error (:credit-limit errors)}))
      (rn/view {:style {:flex 1}})
      (ff/primary-button
        {:title "Continue"
         :disabled (empty? name-val)
         :on-press (fn []
                     (let [bal (js/parseFloat balance)
                           cl  (js/parseFloat credit-limit)]
                       (if (or (js/isNaN bal) (empty? name-val))
                         (set-errors! (cond-> {}
                                        (empty? name-val) (assoc :name "Name is required")
                                        (js/isNaN bal) (assoc :balance "Invalid amount")))
                         (on-next {:name name-val :type acct-type
                                   :balance bal :credit-limit cl}))))}))))

(defn recurring-income-step [{:keys [on-next on-skip account-id currency-code categories]}]
  (let [[amount set-amount!] (react/useState "")
        [cat-id set-cat-id!] (react/useState nil)
        [source set-source!] (react/useState "")
        [freq set-freq!] (react/useState :monthly)
        [day-val set-day!] (react/useState "1")
        [show-cats set-show-cats!] (react/useState false)
        currency (settings/currency-by-code currency-code)
        selected-cat (when cat-id (first (filter #(= (:category/id %) cat-id) categories)))]
    (rn/view {:style (merge (:screen styles/common) {:padding (:lg styles/spacing)})}
      (rn/text {:style (merge (:title styles/common) {:marginBottom (:sm styles/spacing)
                                                       :marginTop (:xl styles/spacing)})}
        "Set Up Recurring Income")
      (rn/text {:style (merge (:subtitle styles/common) {:marginBottom (:lg styles/spacing)})}
        "Do you have regular income like a paycheck?")
      (rn/scroll-view {:style {:flex 1}}
        (ff/labeled-amount-input
          {:label "Amount" :value amount :on-change set-amount!
           :currency-symbol (:symbol currency)})
        (ff/picker-button
          {:label "Category" :value (:category/name selected-cat)
           :placeholder "Select category"
           :on-press #(set-show-cats! true)})
        (ff/labeled-input
          {:label "Source (optional)" :value source :on-change set-source!
           :placeholder "e.g. Employer Inc."})
        (ff/segmented-control
          {:options [{:key :weekly :label "Weekly"}
                     {:key :bi-weekly :label "Bi-weekly"}
                     {:key :monthly :label "Monthly"}]
           :selected freq
           :on-select set-freq!})
        (ff/labeled-input
          {:label (if (= freq :monthly) "Day of month (1-31)" "Day of week (1=Mon, 7=Sun)")
           :value day-val :on-change set-day!
           :keyboard-type "number-pad"}))
      (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing)}}
        (rn/view {:style {:flex 1}}
          (ff/secondary-button {:title "Skip" :on-press on-skip}))
        (rn/view {:style {:flex 1}}
          (ff/primary-button
            {:title "Save"
             :disabled (or (empty? amount) (nil? cat-id))
             :on-press (fn []
                         (let [d (js/parseInt day-val)]
                           (on-next {:amount (js/parseFloat amount)
                                     :category-id cat-id
                                     :source source
                                     :frequency freq
                                     :day d})))})))
      (ff/selection-modal
        {:visible show-cats
         :title "Select Category"
         :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c) :data c}) categories)
         :on-select (fn [item]
                      (set-cat-id! (:id item))
                      (set-show-cats! false))
         :on-close #(set-show-cats! false)}))))

(defn setup-wizard [{:keys [on-complete]}]
  (let [[step set-step!] (react/useState :currency)
        [currency-code set-currency!] (react/useState nil)
        [account-id set-acct-id!] (react/useState nil)
        [income-cats set-income-cats!] (react/useState [])]
    (case step
      :currency
      (rn/as-element currency-step
        {:on-next (fn [code]
                    (set-currency! code)
                    (db/set-setting! :currency-code code)
                    (set-step! :account))})

      :account
      (rn/as-element account-step
        {:currency-code currency-code
         :on-next (fn [{:keys [name type balance credit-limit]}]
                    (let [acct-id (id/new-uuid)
                          acct (account/new-account
                                 {:id acct-id :name name :type type
                                  :balance balance :credit-limit credit-limit})]
                      (db/save-account! acct)
                      (set-acct-id! acct-id)
                      (let [cats (filter #(= :income (:category/type %)) (db/load-categories))]
                        (set-income-cats! cats))
                      (set-step! :recurring)))})

      :recurring
      (rn/as-element recurring-income-step
        {:account-id account-id
         :currency-code currency-code
         :categories income-cats
         :on-skip (fn []
                    (db/set-setting! :setup-complete true)
                    (on-complete))
         :on-next (fn [{:keys [amount category-id source frequency day]}]
                       (let [rule-id (id/new-uuid)
                             rule {:recurring/id         rule-id
                                   :recurring/amount     amount
                                   :recurring/account    [:account/id account-id]
                                   :recurring/category   [:category/id category-id]
                                   :recurring/merchant   (when (seq source) source)
                                   :recurring/frequency  frequency
                                   :recurring/day        day
                                   :recurring/start-date (d/today)
                                   :recurring/status     :active
                                   :recurring/type       :income}]
                         (db/save-recurring-rule! rule)
                         (db/set-setting! :setup-complete true)
                         (on-complete)))}))))
