(ns app.ui.setup-wizard
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.logic.currency :as currency]
   [app.model.settings :as settings]
   [app.model.account :as account]
   [app.model.category :as cat]
   [app.model.recurring :as recurring]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]))

(defsc SetupWizard [this {:keys [settings/currency settings/setup-complete?
                                  ui/wizard-step ui/wizard-data]}]
  {:query [:settings/currency :settings/setup-complete?
           :ui/wizard-step :ui/wizard-data]
   :ident (fn [] [:component/id :setup-wizard])
   :initial-state {:settings/currency nil
                   :settings/setup-complete? false
                   :ui/wizard-step :currency
                   :ui/wizard-data {}}}
  (let [step (or wizard-step :currency)
        data (or wizard-data {})
        set-step! (fn [s] (m/set-value! this :ui/wizard-step s))
        update-data! (fn [k v] (m/set-value! this :ui/wizard-data (assoc data k v)))]

    (dom/div {:className "wizard"}
      (dom/div {:className "wizard-progress"}
        (dom/div {:className (str "wizard-dot" (when (= step :currency) " active"))})
        (dom/div {:className (str "wizard-dot" (when (= step :account) " active"))})
        (dom/div {:className (str "wizard-dot" (when (= step :recurring) " active"))})  )

      (case step
        :currency
        (dom/div {:className "wizard-step"}
          (dom/div {:className "wizard-content"}
            (dom/h1 {:className "wizard-title"} "Welcome")
            (dom/p {:className "wizard-subtitle"}
              "Select your currency. This cannot be changed later.")
            (dom/div {:className "form-group"}
              (dom/select {:className "form-select"
                           :value (or (:currency data) "")
                           :onChange #(update-data! :currency (.. % -target -value))}
                (dom/option {:value ""} "Choose currency...")
                (map (fn [code]
                       (let [info (get currency/currency-data code)]
                         (dom/option {:key code :value code}
                           (str code " - " (:symbol info)))))
                     currency/currency-list))))
          (dom/div {:className "wizard-footer"}
            (dom/button {:className "btn btn-primary"
                         :disabled (empty? (:currency data))
                         :onClick (fn []
                                    (comp/transact! this [(settings/set-currency {:currency (:currency data)})])
                                    (doseq [c cat/all-default-categories]
                                      (comp/transact! this [(cat/create-category c)]))
                                    (set-step! :account))}
              "Continue")))

        :account
        (dom/div {:className "wizard-step"}
          (dom/div {:className "wizard-content"}
            (dom/h1 {:className "wizard-title"} "First Account")
            (dom/p {:className "wizard-subtitle"}
              "Create your first account to start tracking money.")
            (ui/form-group {:label "Account Name"
                            :error (:account-error data)}
              (dom/input {:className "form-input" :type "text"
                          :placeholder "e.g. Main Checking"
                          :value (or (:account-name data) "")
                          :onChange #(update-data! :account-name (.. % -target -value))}))
            (ui/form-group {:label "Account Type"}
              (dom/select {:className "form-select"
                           :value (or (:account-type data) "")
                           :onChange #(update-data! :account-type (.. % -target -value))}
                (dom/option {:value ""} "Select type...")
                (dom/option {:value "cash"} "Cash")
                (dom/option {:value "debit-checking"} "Checking")
                (dom/option {:value "savings"} "Savings")
                (dom/option {:value "credit-card"} "Credit Card")))
            (ui/form-group {:label "Opening Balance"}
              (dom/input {:className "form-input" :type "number"
                          :placeholder "0.00" :step "0.01"
                          :value (or (:account-balance data) "")
                          :onChange #(update-data! :account-balance (.. % -target -value))}))
            (when (= "credit-card" (:account-type data))
              (ui/form-group {:label "Credit Limit"}
                (dom/input {:className "form-input" :type "number"
                            :placeholder "0.00" :step "0.01"
                            :value (or (:credit-limit data) "")
                            :onChange #(update-data! :credit-limit (.. % -target -value))}))))
          (dom/div {:className "wizard-footer"}
            (dom/button {:className "btn btn-primary"
                         :disabled (or (empty? (:account-name data))
                                       (empty? (:account-type data)))
                         :onClick (fn []
                                    (let [cur (:currency data)
                                          balance (currency/amount->cents
                                                    (or (js/parseFloat (:account-balance data)) 0)
                                                    (or cur "USD"))
                                          cl (when (= "credit-card" (:account-type data))
                                               (currency/amount->cents
                                                 (or (js/parseFloat (:credit-limit data)) 0)
                                                 (or cur "USD")))]
                                      (comp/transact! this
                                        [(account/create-account
                                           {:account/id (random-uuid)
                                            :account/name (:account-name data)
                                            :account/type (keyword (:account-type data))
                                            :account/balance balance
                                            :account/credit-limit cl})]))
                                    (set-step! :recurring))}
              "Continue")))

        :recurring
        (dom/div {:className "wizard-step"}
          (dom/div {:className "wizard-content"}
            (dom/h1 {:className "wizard-title"} "Recurring Income")
            (dom/p {:className "wizard-subtitle"}
              "Do you have regular income like a paycheck? Set it up now or skip.")

            (when (:show-recurring-form data)
              (let [state-map (comp/component->state-map this)
                    accounts (account/active-accounts state-map)
                    income-cats (cat/get-categories-by-type state-map :income)]
                (dom/div {}
                  (ui/form-group {:label "Amount"}
                    (dom/input {:className "form-input" :type "number"
                                :placeholder "0.00" :step "0.01"
                                :value (or (:rec-amount data) "")
                                :onChange #(update-data! :rec-amount (.. % -target -value))}))
                  (ui/form-group {:label "Destination Account"}
                    (dom/select {:className "form-select"
                                 :value (or (:rec-account data) "")
                                 :onChange #(update-data! :rec-account (.. % -target -value))}
                      (dom/option {:value ""} "Select account...")
                      (map (fn [a]
                             (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                               (:account/name a)))
                           accounts)))
                  (ui/form-group {:label "Category"}
                    (dom/select {:className "form-select"
                                 :value (or (:rec-category data) "")
                                 :onChange #(update-data! :rec-category (.. % -target -value))}
                      (dom/option {:value ""} "Select category...")
                      (map (fn [c]
                             (dom/option {:key (str (:category/id c)) :value (str (:category/id c))}
                               (str (:category/icon c) " " (:category/name c))))
                           income-cats)))
                  (ui/form-group {:label "Source (optional)"}
                    (dom/input {:className "form-input" :type "text"
                                :placeholder "e.g. Employer Inc."
                                :value (or (:rec-source data) "")
                                :onChange #(update-data! :rec-source (.. % -target -value))}))
                  (ui/form-group {:label "Frequency"}
                    (dom/select {:className "form-select"
                                 :value (or (:rec-frequency data) "")
                                 :onChange #(update-data! :rec-frequency (.. % -target -value))}
                      (dom/option {:value ""} "Select...")
                      (dom/option {:value "weekly"} "Weekly")
                      (dom/option {:value "bi-weekly"} "Bi-weekly")
                      (dom/option {:value "monthly"} "Monthly")))
                  (ui/form-group {:label "Day of Recurrence"}
                    (dom/input {:className "form-input" :type "number"
                                :placeholder (if (= "monthly" (:rec-frequency data)) "1-31" "1-7 (Mon-Sun)")
                                :value (or (:rec-day data) "")
                                :onChange #(update-data! :rec-day (.. % -target -value))}))
                  (dom/div {:className "flex gap-3 mt-4"}
                    (dom/button {:className "btn btn-secondary" :style {:flex 1}
                                 :onClick #(update-data! :show-recurring-form false)}
                      "Cancel")
                    (dom/button {:className "btn btn-primary" :style {:flex 1}
                                 :disabled (or (empty? (:rec-amount data))
                                               (empty? (:rec-account data))
                                               (empty? (:rec-category data))
                                               (empty? (:rec-frequency data))
                                               (empty? (:rec-day data)))
                                 :onClick (fn []
                                            (let [cur (or (:currency data)
                                                          (:settings/currency (comp/component->state-map this))
                                                          "USD")
                                                  cents (currency/amount->cents
                                                          (js/parseFloat (:rec-amount data)) cur)]
                                              (comp/transact! this
                                                [(recurring/create-recurring-rule
                                                   {:recurring-rule/id (random-uuid)
                                                    :recurring-rule/amount cents
                                                    :recurring-rule/account [:account/id (uuid (:rec-account data))]
                                                    :recurring-rule/category [:category/id (keyword (:rec-category data))]
                                                    :recurring-rule/merchant (:rec-source data)
                                                    :recurring-rule/frequency (keyword (:rec-frequency data))
                                                    :recurring-rule/day-of-recurrence (js/parseInt (:rec-day data))
                                                    :recurring-rule/start-date (date/today)
                                                    :recurring-rule/end-date nil
                                                    :recurring-rule/status :active
                                                    :recurring-rule/last-processed-date nil
                                                    :recurring-rule/type :income})]))
                                            (update-data! :show-recurring-form false)
                                            (update-data! :recurring-saved true))}
                      "Save"))))))

          (dom/div {:className "wizard-footer"}
            (when-not (:show-recurring-form data)
              (dom/div {}
                (when (:recurring-saved data)
                  (dom/div {:className "alert alert-success mb-4"}
                    "Recurring income saved!"))
                (dom/button {:className "btn btn-primary mb-2"
                             :onClick #(update-data! :show-recurring-form true)}
                  (if (:recurring-saved data) "Add Another" "Set Up Recurring Income"))
                (dom/button {:className "btn btn-secondary"
                             :onClick (fn []
                                        (comp/transact! this [(settings/complete-setup {})]))}
                  (if (:recurring-saved data) "Done" "Skip for Now"))))))

        (dom/div {} "Unknown step")))))

(def ui-setup-wizard (comp/factory SetupWizard))
