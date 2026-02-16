(ns app.ui.recurring-screen
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.recurring :as recurring]
   [app.model.account :as acct]
   [app.model.category :as cat]
   [app.model.settings :as settings]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]))

(defsc RecurringScreen [this {:keys [ui/recurring-view]}]
  {:query [:ui/recurring-view]
   :ident (fn [] [:component/id :recurring-screen])
   :initial-state {:ui/recurring-view {:tab :expense :creating? false :editing? false :edit-data {}}}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        fmt (fn [cents] (currency/format-cents cents cur))
        view (merge {:tab :expense} recurring-view)
        tab (:tab view)
        rules (recurring/recurring-rules-by-type state-map tab)
        accounts (acct/active-accounts state-map)
        cats (cat/get-categories-by-type state-map tab)
        update-view! (fn [k v] (m/set-value! this :ui/recurring-view (assoc view k v)))
        update-edit! (fn [k v] (update-view! :edit-data (assoc (:edit-data view) k v)))
        freq-label (fn [f] (case f :weekly "Weekly" :bi-weekly "Bi-weekly" :monthly "Monthly" "?"))]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Recurring")

      (ui/segmented-control
        {:options [{:id :expense :label "Expenses"} {:id :income :label "Income"}]
         :active tab
         :on-change #(update-view! :tab %)})

      (if (empty? rules)
        (dom/div {:className "card"}
          (ui/empty-state {:icon "🔄" :text (str "No recurring " (name tab) "s yet")}))
        (dom/div {:className "card"}
          (map (fn [r]
                 (let [cat-ident (:recurring-rule/category r)
                       cat-data (when cat-ident (get-in state-map cat-ident))
                       acct-ident (:recurring-rule/account r)
                       acct-data (when acct-ident (get-in state-map acct-ident))
                       status (:recurring-rule/status r)]
                   (dom/div {:key (str (:recurring-rule/id r)) :className "recurring-row"}
                     (dom/div {:className "recurring-info"}
                       (dom/div {:className "recurring-merchant"}
                         (or (:recurring-rule/merchant r)
                             (when cat-data (:category/name cat-data))
                             "Recurring"))
                       (dom/div {:className "recurring-meta"}
                         (str (freq-label (:recurring-rule/frequency r))
                              " · Day " (:recurring-rule/day-of-recurrence r)
                              (when acct-data (str " · " (:account/name acct-data)))))
                       (dom/div {:className (str "recurring-status " (name status))}
                         (name status)))
                     (dom/div {:style {:text-align "right"}}
                       (dom/div {:className "recurring-amount"} (fmt (:recurring-rule/amount r)))
                       (dom/div {:style {:display "flex" :gap "6px" :justify-content "flex-end"
                                         :margin-top "6px"}}
                         (if (= :active status)
                           (dom/button {:className "btn btn-outline btn-sm"
                                        :onClick #(comp/transact! this
                                                    [(recurring/pause-recurring-rule
                                                       {:id (:recurring-rule/id r)})
                                                     (settings/show-toast {:message "Paused"})])}
                             "Pause")
                           (dom/button {:className "btn btn-outline btn-sm"
                                        :onClick #(comp/transact! this
                                                    [(recurring/resume-recurring-rule
                                                       {:id (:recurring-rule/id r)})
                                                     (settings/show-toast {:message "Resumed"})])}
                             "Resume"))
                         (dom/button {:className "btn btn-outline btn-sm"
                                      :onClick #(do
                                                   (update-view! :editing? true)
                                                   (update-view! :edit-data
                                                     {:id (:recurring-rule/id r)
                                                      :amount (str (currency/cents->amount
                                                                     (:recurring-rule/amount r) cur))
                                                      :account-id (second acct-ident)
                                                      :category-id (second cat-ident)
                                                      :merchant (:recurring-rule/merchant r)
                                                      :frequency (name (:recurring-rule/frequency r))
                                                      :day (str (:recurring-rule/day-of-recurrence r))
                                                      :end-date (:recurring-rule/end-date r)}))}
                           "Edit")
                         (dom/button {:className "btn btn-icon btn-outline btn-sm"
                                      :style {:color "var(--danger)"}
                                      :onClick #(comp/transact! this
                                                  [(recurring/delete-recurring-rule
                                                     {:id (:recurring-rule/id r)})
                                                   (settings/show-toast {:message "Deleted"})])}
                           "🗑"))))))
               rules)))

      (when (or (:creating? view) (:editing? view))
        (let [edit (:edit-data view)
              is-edit? (:editing? view)]
          (ui/modal-overlay {:on-close #(do (update-view! :creating? false)
                                            (update-view! :editing? false))}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"}
              (if is-edit? "Edit Recurring Rule" "New Recurring Rule"))
            (ui/form-group {:label "Amount"}
              (dom/input {:className "form-input" :type "number" :step "0.01"
                          :placeholder "0.00"
                          :value (or (:amount edit) "")
                          :onChange #(update-edit! :amount (.. % -target -value))}))
            (ui/form-group {:label "Account"}
              (dom/select {:className "form-select"
                           :value (or (str (:account-id edit)) "")
                           :onChange #(update-edit! :account-id
                                       (let [v (.. % -target -value)]
                                         (when (seq v) (uuid v))))}
                (dom/option {:value ""} "Select account...")
                (map (fn [a]
                       (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                         (:account/name a)))
                     accounts)))
            (ui/form-group {:label "Category"}
              (dom/select {:className "form-select"
                           :value (or (str (:category-id edit)) "")
                           :onChange #(update-edit! :category-id
                                       (let [v (.. % -target -value)]
                                         (when (seq v) (keyword v))))}
                (dom/option {:value ""} "Select category...")
                (map (fn [c]
                       (dom/option {:key (str (:category/id c)) :value (str (:category/id c))}
                         (str (:category/icon c) " " (:category/name c))))
                     cats)))
            (ui/form-group {:label "Merchant/Source (optional)"}
              (dom/input {:className "form-input" :type "text"
                          :value (or (:merchant edit) "")
                          :onChange #(update-edit! :merchant (.. % -target -value))}))
            (ui/form-group {:label "Frequency"}
              (dom/select {:className "form-select"
                           :value (or (:frequency edit) "")
                           :onChange #(update-edit! :frequency (.. % -target -value))}
                (dom/option {:value ""} "Select...")
                (dom/option {:value "weekly"} "Weekly")
                (dom/option {:value "bi-weekly"} "Bi-weekly")
                (dom/option {:value "monthly"} "Monthly")))
            (ui/form-group {:label "Day"}
              (dom/input {:className "form-input" :type "number"
                          :placeholder (if (= "monthly" (:frequency edit)) "1-31" "1-7 (Mon-Sun)")
                          :value (or (:day edit) "")
                          :onChange #(update-edit! :day (.. % -target -value))}))
            (ui/form-group {:label "End Date (optional)"}
              (dom/input {:className "form-input" :type "date"
                          :value (or (:end-date edit) "")
                          :onChange #(update-edit! :end-date
                                      (let [v (.. % -target -value)]
                                        (when (seq v) v)))}))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(do (update-view! :creating? false)
                                         (update-view! :editing? false))}
                "Cancel")
              (dom/button {:className "btn btn-primary" :style {:flex 1}
                           :disabled (or (empty? (:amount edit))
                                         (nil? (:account-id edit))
                                         (nil? (:category-id edit))
                                         (empty? (:frequency edit))
                                         (empty? (:day edit)))
                           :onClick (fn []
                                      (let [cents (currency/amount->cents
                                                    (js/parseFloat (:amount edit)) cur)
                                            rule-data {:recurring-rule/amount cents
                                                       :recurring-rule/account [:account/id (:account-id edit)]
                                                       :recurring-rule/category [:category/id (:category-id edit)]
                                                       :recurring-rule/merchant (when (seq (:merchant edit))
                                                                                 (:merchant edit))
                                                       :recurring-rule/frequency (keyword (:frequency edit))
                                                       :recurring-rule/day-of-recurrence (js/parseInt (:day edit))
                                                       :recurring-rule/end-date (:end-date edit)
                                                       :recurring-rule/type tab}]
                                        (if is-edit?
                                          (comp/transact! this
                                            [(recurring/update-recurring-rule
                                               {:id (:id edit)
                                                :updates rule-data})
                                             (settings/show-toast {:message "Rule updated"})])
                                          (comp/transact! this
                                            [(recurring/create-recurring-rule
                                               (assoc rule-data
                                                 :recurring-rule/id (random-uuid)
                                                 :recurring-rule/start-date (date/today)
                                                 :recurring-rule/status :active
                                                 :recurring-rule/last-processed-date nil))
                                             (settings/show-toast {:message "Rule created"})])))
                                      (update-view! :creating? false)
                                      (update-view! :editing? false)
                                      (update-view! :edit-data {}))}
                (if is-edit? "Update" "Create"))))))

      (dom/button {:className "btn btn-primary mt-4"
                   :onClick #(do (update-view! :creating? true)
                                 (update-view! :edit-data {}))}
        (str "New Recurring " (if (= :expense tab) "Expense" "Income"))))))

(def ui-recurring-screen (comp/factory RecurringScreen))
