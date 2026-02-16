(ns app.ui.accounts
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.account :as acct]
   [app.model.settings :as settings]
   [app.logic.currency :as currency]
   [app.ui.components :as ui]))

(defsc AccountsScreen [this {:keys [ui/accounts-view]}]
  {:query [:ui/accounts-view]
   :ident (fn [] [:component/id :accounts-screen])
   :initial-state {:ui/accounts-view {:editing? false :creating? false
                                       :edit-data {} :confirm-close nil}}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        fmt (fn [cents] (currency/format-cents cents cur))
        view (or accounts-view {})
        accounts (acct/all-accounts state-map)
        active (filter #(= :active (:account/status %)) accounts)
        closed (filter #(= :closed (:account/status %)) accounts)
        update-view! (fn [k v] (m/set-value! this :ui/accounts-view (assoc view k v)))
        update-edit! (fn [k v] (update-view! :edit-data (assoc (:edit-data view) k v)))]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Accounts")

      (dom/div {:className "card"}
        (dom/div {:className "card-header"}
          (dom/div {:className "card-title"} "Active Accounts"))
        (if (empty? active)
          (ui/empty-state {:icon "🏦" :text "No active accounts"})
          (map (fn [a]
                 (dom/div {:key (str (:account/id a)) :className "account-row"
                           :onClick #(comp/transact! this
                                       [(settings/set-ui-state
                                          {:path [:ui/selected-account] :value (:account/id a)})
                                        (settings/set-active-tab {:tab :transactions})])}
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
                         (str "Limit: " (fmt (or (:account/credit-limit a) 0)))))
                     (dom/div {:style {:display "flex" :gap "8px" :justify-content "flex-end"
                                       :margin-top "4px"}}
                       (dom/button {:className "btn btn-outline btn-sm"
                                    :onClick (fn [e]
                                               (.stopPropagation e)
                                               (update-view! :editing? true)
                                               (update-view! :edit-data
                                                 {:id (:account/id a)
                                                  :name (:account/name a)
                                                  :credit-limit (when (:account/credit-limit a)
                                                                  (str (currency/cents->amount
                                                                         (:account/credit-limit a) cur)))
                                                  :type (:account/type a)}))}
                         "Edit")
                       (when (> (count active) 1)
                         (dom/button {:className "btn btn-outline btn-sm"
                                      :style {:color "var(--danger)" :border-color "var(--danger-light)"}
                                      :onClick (fn [e]
                                                 (.stopPropagation e)
                                                 (update-view! :confirm-close (:account/id a)))}
                           "Close"))))))
               active)))

      (when (seq closed)
        (dom/div {:className "card"}
          (dom/div {:className "card-header"}
            (dom/div {:className "card-title"} "Closed Accounts"))
          (map (fn [a]
                 (dom/div {:key (str (:account/id a)) :className "account-row"
                           :style {:opacity 0.5}}
                   (dom/div {:className "account-info"}
                     (dom/div {:className "account-icon"} (ui/account-type-icon (:account/type a)))
                     (dom/div {}
                       (dom/div {:className "account-name"} (:account/name a))
                       (dom/div {:className "account-type"} "Closed")))
                   (dom/div {:className "account-balance"} (fmt (:account/balance a)))))
               closed)))

      (when (:confirm-close view)
        (let [acct-name (:account/name (get-in state-map [:account/id (:confirm-close view)]))]
          (ui/confirm-dialog
            {:title "Close Account"
             :message (str "Close \"" acct-name "\"? This cannot be undone. The account will remain in historical data.")
             :confirm-label "Close Account"
             :danger? true
             :on-confirm (fn []
                           (comp/transact! this
                             [(acct/close-account {:id (:confirm-close view)})
                              (settings/show-toast {:message "Account closed"})])
                           (update-view! :confirm-close nil))
             :on-cancel #(update-view! :confirm-close nil)})))

      (when (:editing? view)
        (let [edit (:edit-data view)]
          (ui/modal-overlay {:on-close #(update-view! :editing? false)}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "Edit Account")
            (ui/form-group {:label "Name"}
              (dom/input {:className "form-input" :type "text"
                          :value (or (:name edit) "")
                          :onChange #(update-edit! :name (.. % -target -value))}))
            (when (= :credit-card (:type edit))
              (ui/form-group {:label "Credit Limit"}
                (dom/input {:className "form-input" :type "number"
                            :step "0.01" :value (or (:credit-limit edit) "")
                            :onChange #(update-edit! :credit-limit (.. % -target -value))})))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(update-view! :editing? false)}
                "Cancel")
              (dom/button {:className "btn btn-primary" :style {:flex 1}
                           :onClick (fn []
                                      (comp/transact! this
                                        [(acct/update-account
                                           {:id (:id edit)
                                            :name (:name edit)
                                            :credit-limit (when (:credit-limit edit)
                                                            (currency/amount->cents
                                                              (js/parseFloat (:credit-limit edit)) cur))})
                                         (settings/show-toast {:message "Account updated"})])
                                      (update-view! :editing? false))}
                "Save")))))

      (when (:creating? view)
        (let [edit (:edit-data view)]
          (ui/modal-overlay {:on-close #(update-view! :creating? false)}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "New Account")
            (ui/form-group {:label "Name"}
              (dom/input {:className "form-input" :type "text"
                          :placeholder "Account name"
                          :value (or (:name edit) "")
                          :onChange #(update-edit! :name (.. % -target -value))}))
            (ui/form-group {:label "Type"}
              (dom/select {:className "form-select"
                           :value (or (:type-str edit) "")
                           :onChange #(update-edit! :type-str (.. % -target -value))}
                (dom/option {:value ""} "Select type...")
                (dom/option {:value "cash"} "Cash")
                (dom/option {:value "debit-checking"} "Checking")
                (dom/option {:value "savings"} "Savings")
                (dom/option {:value "credit-card"} "Credit Card")))
            (ui/form-group {:label "Opening Balance"}
              (dom/input {:className "form-input" :type "number"
                          :step "0.01" :placeholder "0.00"
                          :value (or (:balance edit) "")
                          :onChange #(update-edit! :balance (.. % -target -value))}))
            (when (= "credit-card" (:type-str edit))
              (ui/form-group {:label "Credit Limit"}
                (dom/input {:className "form-input" :type "number"
                            :step "0.01" :placeholder "0.00"
                            :value (or (:credit-limit edit) "")
                            :onChange #(update-edit! :credit-limit (.. % -target -value))})))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(update-view! :creating? false)}
                "Cancel")
              (dom/button {:className "btn btn-primary" :style {:flex 1}
                           :disabled (or (empty? (:name edit)) (empty? (:type-str edit)))
                           :onClick (fn []
                                      (let [balance (currency/amount->cents
                                                      (or (js/parseFloat (:balance edit)) 0) cur)
                                            cl (when (= "credit-card" (:type-str edit))
                                                 (currency/amount->cents
                                                   (or (js/parseFloat (:credit-limit edit)) 0) cur))]
                                        (comp/transact! this
                                          [(acct/create-account
                                             {:account/id (random-uuid)
                                              :account/name (:name edit)
                                              :account/type (keyword (:type-str edit))
                                              :account/balance balance
                                              :account/credit-limit cl})
                                           (settings/show-toast {:message "Account created"})]))
                                      (update-view! :creating? false)
                                      (update-view! :edit-data {}))}
                "Create")))))

      (dom/button {:className "btn btn-primary mt-4"
                   :onClick #(do (update-view! :creating? true)
                                 (update-view! :edit-data {}))}
        "New Account"))))

(def ui-accounts-screen (comp/factory AccountsScreen))
