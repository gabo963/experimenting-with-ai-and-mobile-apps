(ns app.ui.screens.recurring
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.util.id :as id]
    [app.storage.sqlite :as db]
    [app.model.settings :as settings]
    [clojure.string :as str]))

(defn- recurring-rule-card [{:keys [rule categories accounts currency-code on-edit on-toggle-pause on-delete]}]
  (let [cat-id   (second (:recurring/category rule))
        cat      (get categories cat-id)
        acct-id  (second (:recurring/account rule))
        acct     (get accounts acct-id)
        paused?  (= :paused (:recurring/status rule))]
    (rn/view {:style (merge (:card styles/common) (when paused? {:opacity 0.6}))}
      (rn/view {:style {:flexDirection "row" :justifyContent "space-between" :alignItems "center"}}
        (rn/view {:style {:flex 1}}
          (rn/view {:style {:flexDirection "row" :alignItems "center" :marginBottom 4}}
            (rn/view {:style {:width 8 :height 8 :borderRadius 4
                              :backgroundColor (or (:color cat) (:bg-input styles/colors))
                              :marginRight (:sm styles/spacing)}})
            (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes) :fontWeight "600"}}
              (or (:name cat) "Unknown"))
            (when (:recurring/merchant rule)
              (rn/text {:style {:color (:text-secondary styles/colors) :marginLeft (:sm styles/spacing)
                                :fontSize (:sm styles/font-sizes)}}
                (str "at " (:recurring/merchant rule)))))
          (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
            (str (name (:recurring/frequency rule))
                 " · Day " (:recurring/day rule)
                 " · " (str/capitalize (name (:recurring/type rule)))
                 (when acct (str " · " (:name acct))))))
        (rn/text {:style {:color (:text styles/colors) :fontSize (:lg styles/font-sizes)
                          :fontWeight "700" :marginLeft (:md styles/spacing)}}
          (currency/format-amount (:recurring/amount rule) currency-code)))
      (when paused?
        (rn/text {:style {:color (:warning styles/colors) :fontSize (:xs styles/font-sizes)
                          :marginTop 4}} "PAUSED"))
      (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing) :marginTop (:sm styles/spacing)}}
        (rn/touchable-opacity
          {:style {:paddingVertical 4 :paddingHorizontal (:sm styles/spacing)}
           :onPress on-edit}
          (rn/text {:style {:color (:primary styles/colors) :fontSize (:sm styles/font-sizes)}} "Edit"))
        (rn/touchable-opacity
          {:style {:paddingVertical 4 :paddingHorizontal (:sm styles/spacing)}
           :onPress on-toggle-pause}
          (rn/text {:style {:color (:warning styles/colors) :fontSize (:sm styles/font-sizes)}}
            (if paused? "Resume" "Pause")))
        (rn/touchable-opacity
          {:style {:paddingVertical 4 :paddingHorizontal (:sm styles/spacing)}
           :onPress on-delete}
          (rn/text {:style {:color (:danger styles/colors) :fontSize (:sm styles/font-sizes)}} "Delete"))))))

(defn- recurring-form [{:keys [visible rule-type accounts categories currency-code
                                 on-save on-close initial-rule]}]
  (let [[amount set-amount!] (react/useState (if initial-rule (str (:recurring/amount initial-rule)) ""))
        [acct-id set-acct-id!] (react/useState (if initial-rule (second (:recurring/account initial-rule))
                                                  (:account/id (first accounts))))
        [cat-id set-cat-id!] (react/useState (when initial-rule (second (:recurring/category initial-rule))))
        [merchant set-merchant!] (react/useState (or (:recurring/merchant initial-rule) ""))
        [freq set-freq!] (react/useState (or (:recurring/frequency initial-rule) :monthly))
        [day-val set-day!] (react/useState (if initial-rule (str (:recurring/day initial-rule)) "1"))
        [show-accts set-show-accts!] (react/useState false)
        [show-cats set-show-cats!] (react/useState false)
        currency (settings/currency-by-code currency-code)
        selected-acct (first (filter #(= (:account/id %) acct-id) accounts))
        selected-cat  (first (filter #(= (:category/id %) cat-id) categories))]
    (rn/modal {:visible visible :animationType "slide" :transparent true}
      (rn/view {:style {:flex 1 :backgroundColor "rgba(0,0,0,0.7)" :justifyContent "flex-end"}}
        (rn/view {:style {:backgroundColor (:bg-card styles/colors)
                          :borderTopLeftRadius 20 :borderTopRightRadius 20
                          :padding (:lg styles/spacing) :maxHeight "85%"}}
          (rn/scroll-view {}
            (rn/text {:style (merge (:title styles/common) {:marginBottom (:lg styles/spacing)})}
              (str (if initial-rule "Edit" "New") " Recurring "
                   (str/capitalize (name rule-type))))
            (ff/labeled-amount-input
              {:label "Amount" :value amount :on-change set-amount!
               :currency-symbol (:symbol currency)})
            (ff/picker-button
              {:label (if (= rule-type :expense) "Source Account" "Destination Account")
               :value (:account/name selected-acct)
               :on-press #(set-show-accts! true)})
            (ff/picker-button
              {:label "Category" :value (:category/name selected-cat)
               :placeholder "Select category" :on-press #(set-show-cats! true)})
            (when (= rule-type :expense)
              (ff/labeled-input {:label "Merchant (optional)" :value merchant :on-change set-merchant!}))
            (when (= rule-type :income)
              (ff/labeled-input {:label "Source (optional)" :value merchant :on-change set-merchant!
                                 :placeholder "e.g. Employer Inc."}))
            (ff/segmented-control
              {:options [{:key :weekly :label "Weekly"}
                         {:key :bi-weekly :label "Bi-weekly"}
                         {:key :monthly :label "Monthly"}]
               :selected freq :on-select set-freq!})
            (ff/labeled-input
              {:label (if (= freq :monthly) "Day of month (1-31)" "Day of week (1=Mon)")
               :value day-val :on-change set-day! :keyboard-type "number-pad"})
            (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing) :marginTop (:md styles/spacing)}}
              (rn/view {:style {:flex 1}}
                (ff/secondary-button {:title "Cancel" :on-press on-close}))
              (rn/view {:style {:flex 1}}
                (ff/primary-button
                  {:title "Save"
                   :disabled (or (empty? amount) (nil? acct-id) (nil? cat-id))
                   :on-press (fn []
                               (let [amt (js/parseFloat amount)
                                     d   (js/parseInt day-val)]
                                 (when (and (not (js/isNaN amt)) (pos? amt) (not (js/isNaN d)))
                                   (on-save {:amount amt :account-id acct-id :category-id cat-id
                                             :merchant merchant :frequency freq :day d}))))}))))
          (ff/selection-modal
            {:visible show-accts :title "Select Account"
             :items (mapv (fn [a] {:id (:account/id a) :label (:account/name a)}) accounts)
             :on-select (fn [item] (set-acct-id! (:id item)) (set-show-accts! false))
             :on-close #(set-show-accts! false)})
          (ff/selection-modal
            {:visible show-cats :title "Select Category"
             :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) categories)
             :on-select (fn [item] (set-cat-id! (:id item)) (set-show-cats! false))
             :on-close #(set-show-cats! false)}))))))

(defn recurring-screen [{:keys [navigation]}]
  (let [[data set-data!] (react/useState nil)
        [show-form set-show-form!] (react/useState false)
        [form-type set-form-type!] (react/useState :expense)
        [editing set-editing!] (react/useState nil)
        load-data (fn []
                    (let [rules (db/load-recurring-rules)
                          cats (into {} (map (fn [c] [(:id c) c]) (db/query "SELECT * FROM categories")))
                          accts (into {} (map (fn [a] [(:id a) a])
                                              (db/query "SELECT * FROM accounts WHERE status = 'active'")))
                          acct-list (db/load-accounts)
                          cur (db/get-setting :currency-code)
                          expense-cats (filter #(= "expense" (:type %)) (vals cats))
                          income-cats (filter #(= "income" (:type %)) (vals cats))]
                      (set-data! {:rules rules :categories cats :accounts accts
                                  :account-list (filter #(= :active (:account/status %)) acct-list)
                                  :currency cur
                                  :expense-cats (mapv (fn [c] {:category/id (:id c)
                                                               :category/name (:name c)}) expense-cats)
                                  :income-cats (mapv (fn [c] {:category/id (:id c)
                                                              :category/name (:name c)}) income-cats)})))]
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
        (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                          :alignItems "center" :marginBottom (:md styles/spacing)}}
          (rn/text {:style (:title styles/common)} "Recurring")
          (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing)}}
            (rn/touchable-opacity
              {:style {:backgroundColor (:negative styles/colors) :borderRadius 20
                       :paddingHorizontal (:md styles/spacing) :paddingVertical (:sm styles/spacing)}
               :onPress #(do (set-form-type! :expense) (set-editing! nil) (set-show-form! true))}
              (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes)
                                :fontWeight "600"}} "+ Expense"))
            (rn/touchable-opacity
              {:style {:backgroundColor (:positive styles/colors) :borderRadius 20
                       :paddingHorizontal (:md styles/spacing) :paddingVertical (:sm styles/spacing)}
               :onPress #(do (set-form-type! :income) (set-editing! nil) (set-show-form! true))}
              (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes)
                                :fontWeight "600"}} "+ Income"))))
        (if (empty? (:rules data))
          (rn/view {:style {:padding (:xl styles/spacing) :alignItems "center"}}
            (rn/text {:style {:color (:text-muted styles/colors) :textAlign "center"}}
              "No recurring rules set up.\nAdd recurring expenses or income."))
          (for [rule (:rules data)]
            (recurring-rule-card
              {:key (:recurring/id rule)
               :rule rule
               :categories (:categories data)
               :accounts (:accounts data)
               :currency-code (:currency data)
               :on-edit (fn []
                          (set-form-type! (:recurring/type rule))
                          (set-editing! rule)
                          (set-show-form! true))
               :on-toggle-pause (fn []
                                  (let [new-status (if (= :paused (:recurring/status rule))
                                                     "active" "paused")]
                                    (db/exec "UPDATE recurring_rules SET status = ? WHERE id = ?"
                                             new-status (:recurring/id rule))
                                    (when (= new-status "active")
                                      (db/exec "UPDATE recurring_rules SET last_processed = ? WHERE id = ?"
                                               (d/today) (:recurring/id rule)))
                                    (load-data)))
               :on-delete (fn []
                            (.alert rn/alert "Delete Rule"
                                    "Delete this recurring rule? Past transactions remain."
                                    (clj->js [{:text "Cancel" :style "cancel"}
                                              {:text "Delete" :style "destructive"
                                               :onPress (fn []
                                                          (db/exec "DELETE FROM recurring_rules WHERE id = ?"
                                                                   (:recurring/id rule))
                                                          (load-data))}])))})))
        (recurring-form
          {:visible show-form
           :rule-type form-type
           :accounts (:account-list data)
           :categories (if (= form-type :expense) (:expense-cats data) (:income-cats data))
           :currency-code (:currency data)
           :initial-rule editing
           :on-close (fn [] (set-show-form! false) (set-editing! nil))
           :on-save (fn [{:keys [amount account-id category-id merchant frequency day]}]
                      (let [rule-id (or (:recurring/id editing) (id/new-uuid))
                            rule {:recurring/id         rule-id
                                  :recurring/amount     amount
                                  :recurring/account    [:account/id account-id]
                                  :recurring/category   [:category/id category-id]
                                  :recurring/merchant   (when (seq merchant) merchant)
                                  :recurring/frequency  frequency
                                  :recurring/day        day
                                  :recurring/start-date (or (:recurring/start-date editing) (d/today))
                                  :recurring/status     (or (:recurring/status editing) :active)
                                  :recurring/type       form-type
                                  :recurring/last-processed (:recurring/last-processed editing)}]
                        (db/save-recurring-rule! rule)
                        (set-show-form! false)
                        (set-editing! nil)
                        (load-data)))})))))
