(ns app.ui.add
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.transaction :as tx]
   [app.model.account :as acct]
   [app.model.category :as cat]
   [app.model.budget :as budget]
   [app.model.settings :as settings]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.logic.shorthand :as shorthand]
   [app.logic.validation :as validate]
   [app.ui.components :as ui]
   [clojure.string :as str]))

(defn- reset-form [this]
  (m/set-value! this :ui/add-form
    {:tab :expense :amount "" :account-id nil :category-id nil
     :date (date/today) :note "" :merchant ""
     :from-account-id nil :to-account-id nil
     :shorthand "" :split-mode? false :split-items []
     :errors {} :confirmation? false :source ""}))

(defn- save-transaction! [this state-map form]
  (let [cur (or (:settings/currency state-map) "USD")
        tab (:tab form)
        cents (currency/amount->cents (js/parseFloat (:amount form)) cur)
        tx-id (random-uuid)
        tx-base {:transaction/id tx-id
                 :transaction/amount cents
                 :transaction/date (or (:date form) (date/today))
                 :transaction/type tab
                 :transaction/note (when (seq (:note form)) (:note form))
                 :transaction/merchant (when (seq (:merchant form)) (:merchant form))}
        tx (case tab
             :expense (assoc tx-base
                        :transaction/account [:account/id (:account-id form)]
                        :transaction/from-account nil
                        :transaction/to-account nil)
             :income  (assoc tx-base
                        :transaction/account [:account/id (:account-id form)]
                        :transaction/from-account nil
                        :transaction/to-account nil
                        :transaction/merchant (or (when (seq (:source form)) (:source form))
                                                  (:transaction/merchant tx-base)))
             :transfer (assoc tx-base
                         :transaction/account nil
                         :transaction/from-account [:account/id (:from-account-id form)]
                         :transaction/to-account [:account/id (:to-account-id form)]))
        line-items (if (and (:split-mode? form) (seq (:split-items form)))
                     (mapv (fn [si]
                             {:line-item/id (random-uuid)
                              :line-item/amount (currency/amount->cents (:amount si) cur)
                              :line-item/category [:category/id (:category-id si)]})
                           (:split-items form))
                     (when (#{:expense :income} tab)
                       [{:line-item/id (random-uuid)
                         :line-item/amount cents
                         :line-item/category [:category/id (:category-id form)]}]))]

    (when (and (#{:expense} tab) (:category-id form))
      (let [month (date/date->month (or (:date form) (date/today)))
            budget-info (budget/get-budget-for-category state-map (:category-id form) month)]
        (when budget-info
          (let [already-spent (budget/category-spent-in-month state-map (:category-id form) month)
                new-total (+ already-spent cents)
                limit (:budget-rule/monthly-limit budget-info)]
            (when (> new-total limit)
              (let [over-by (- new-total limit)]
                (comp/transact! this
                  [(settings/show-toast
                     {:message (str "Budget warning: Over by " (currency/format-cents over-by cur))
                      :type :warning})])))))))

    (when (and (#{:expense} tab) (:account-id form))
      (let [account (get-in state-map [:account/id (:account-id form)])
            warning (validate/check-overdraw account cents)]
        (when warning
          (comp/transact! this
            [(settings/show-toast
               {:message (case (:type warning)
                           :overdraw (str "Warning: Account will be overdrawn by "
                                          (currency/format-cents (:amount warning) cur))
                           :over-limit (str "Warning: Credit limit exceeded by "
                                            (currency/format-cents (:amount warning) cur))
                           "Balance warning")
                :type :warning})]))))

    (comp/transact! this
      [(tx/create-transaction {:transaction tx :line-items (or line-items [])})
       (settings/show-toast {:message (str (str/capitalize (name tab)) " saved")})])
    (reset-form this)))

(defsc AddScreen [this {:keys [ui/add-form]}]
  {:query [:ui/add-form]
   :ident (fn [] [:component/id :add-screen])
   :initial-state {:ui/add-form {:tab :expense :amount "" :account-id nil
                                  :category-id nil :date nil :note "" :merchant ""
                                  :from-account-id nil :to-account-id nil
                                  :shorthand "" :split-mode? false :split-items []
                                  :errors {} :confirmation? false :source ""}}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        form (merge {:tab :expense :amount "" :date (date/today)
                     :note "" :merchant "" :shorthand ""
                     :split-mode? false :split-items [] :errors {} :source ""}
                    add-form)
        tab (:tab form)
        accounts (acct/active-accounts state-map)
        expense-cats (cat/get-categories-by-type state-map :expense)
        income-cats (cat/get-categories-by-type state-map :income)
        cats (if (= :income tab) income-cats expense-cats)
        update-form! (fn [k v] (m/set-value! this :ui/add-form (assoc form k v)))
        fmt (fn [cents] (currency/format-cents cents cur))]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Add Transaction")

      (ui/segmented-control
        {:options [{:id :expense :label "Expense"}
                   {:id :income :label "Income"}
                   {:id :transfer :label "Transfer"}]
         :active tab
         :on-change #(update-form! :tab %)})

      (when (= :expense tab)
        (dom/div {:className "form-group"}
          (dom/input {:className "shorthand-input form-input"
                      :type "text"
                      :placeholder "Quick: $45 groceries at Walmart"
                      :value (or (:shorthand form) "")
                      :onChange #(update-form! :shorthand (.. % -target -value))
                      :onKeyDown (fn [e]
                                   (when (= "Enter" (.-key e))
                                     (let [parsed (shorthand/parse-shorthand state-map (:shorthand form))
                                           new-form (cond-> form
                                                      (:amount parsed)
                                                      (assoc :amount (str (:amount parsed)))

                                                      (:category parsed)
                                                      (assoc :category-id (:category/id (:category parsed)))

                                                      (:merchant parsed)
                                                      (assoc :merchant (:merchant parsed))

                                                      (:account parsed)
                                                      (assoc :account-id (:account/id (:account parsed)))

                                                      (:note parsed)
                                                      (assoc :note (:note parsed)))]
                                       (m/set-value! this :ui/add-form new-form))))})))

      (dom/div {:className "form-group"}
        (dom/input {:className "form-input amount-input"
                    :type "number" :inputMode "decimal"
                    :placeholder "0.00" :step "0.01"
                    :value (or (:amount form) "")
                    :onChange #(update-form! :amount (.. % -target -value))})
        (when-let [err (get-in form [:errors :amount])]
          (dom/div {:className "form-error"} err)))

      (cond
        (= :transfer tab)
        (dom/div {}
          (ui/form-group {:label "From Account"
                          :error (get-in form [:errors :from-account])}
            (dom/select {:className "form-select"
                         :value (or (str (:from-account-id form)) "")
                         :onChange #(update-form! :from-account-id
                                     (let [v (.. % -target -value)]
                                       (when (seq v) (uuid v))))}
              (dom/option {:value ""} "Select account...")
              (map (fn [a]
                     (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                       (str (:account/name a) " (" (fmt (:account/balance a)) ")")))
                   accounts)))

          (ui/form-group {:label "To Account"
                          :error (get-in form [:errors :to-account])}
            (dom/select {:className "form-select"
                         :value (or (str (:to-account-id form)) "")
                         :onChange #(update-form! :to-account-id
                                     (let [v (.. % -target -value)]
                                       (when (seq v) (uuid v))))}
              (dom/option {:value ""} "Select account...")
              (map (fn [a]
                     (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                       (str (:account/name a) " (" (fmt (:account/balance a)) ")")))
                   (remove #(= (:account/id %) (:from-account-id form)) accounts)))))

        :else
        (dom/div {}
          (ui/form-group {:label (if (= :income tab) "Destination Account" "Account")
                          :error (get-in form [:errors :account])}
            (dom/select {:className "form-select"
                         :value (or (str (:account-id form)) "")
                         :onChange #(update-form! :account-id
                                     (let [v (.. % -target -value)]
                                       (when (seq v) (uuid v))))}
              (dom/option {:value ""} "Select account...")
              (map (fn [a]
                     (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                       (str (:account/name a) " (" (fmt (:account/balance a)) ")")))
                   accounts)))

          (when-not (:split-mode? form)
            (ui/form-group {:label "Category"
                            :error (get-in form [:errors :category])}
              (dom/select {:className "form-select"
                           :value (or (str (:category-id form)) "")
                           :onChange #(update-form! :category-id
                                       (let [v (.. % -target -value)]
                                         (when (seq v) (keyword v))))}
                (dom/option {:value ""} "Select category...")
                (map (fn [c]
                       (dom/option {:key (str (:category/id c)) :value (str (:category/id c))}
                         (str (:category/icon c) " " (:category/name c))))
                     cats))))))

      (ui/form-group {:label "Date"}
        (dom/input {:className "form-input" :type "date"
                    :value (or (:date form) (date/today))
                    :onChange #(update-form! :date (.. % -target -value))}))

      (when (not= :transfer tab)
        (ui/form-group {:label (if (= :income tab) "Source" "Merchant")}
          (dom/input {:className "form-input" :type "text"
                      :placeholder (if (= :income tab) "e.g. Employer Inc." "e.g. Walmart")
                      :value (or (if (= :income tab) (:source form) (:merchant form)) "")
                      :onChange #(if (= :income tab)
                                   (update-form! :source (.. % -target -value))
                                   (update-form! :merchant (.. % -target -value)))})))

      (ui/form-group {:label "Note (optional)"}
        (dom/input {:className "form-input" :type "text"
                    :placeholder "Add a note..."
                    :value (or (:note form) "")
                    :onChange #(update-form! :note (.. % -target -value))}))

      (when (and (#{:expense} tab) (not (:split-mode? form)))
        (dom/button {:className "btn btn-outline btn-sm mb-4"
                     :onClick #(update-form! :split-mode? true)}
          "Split Transaction"))

      (when (:split-mode? form)
        (let [total-str (:amount form)
              total-cents (when (seq total-str)
                            (currency/amount->cents (js/parseFloat total-str) cur))
              items (:split-items form)
              items-sum (reduce + 0 (map (fn [si]
                                           (or (currency/amount->cents
                                                 (js/parseFloat (str (:amount si))) cur) 0))
                                         items))
              remaining (when total-cents (- total-cents items-sum))]
          (dom/div {:className "card mb-4"}
            (dom/div {:className "split-header"}
              (dom/div {}
                (dom/div {:className "split-total-label"} "Total")
                (dom/div {:className "split-total"}
                  (if total-cents (fmt total-cents) "Enter amount")))
              (dom/div {}
                (dom/div {:className (str "split-remaining"
                                          (when (and remaining (neg? remaining)) " error"))}
                  (if remaining
                    (str "Remaining: " (fmt remaining))
                    ""))))

            (map-indexed (fn [i si]
                           (dom/div {:key i :className "split-item"}
                             (dom/div {:className "split-item-fields"}
                               (dom/input {:className "form-input mb-2"
                                           :type "number" :placeholder "Amount" :step "0.01"
                                           :value (or (:amount si) "")
                                           :onChange #(let [new-items (assoc-in items [i :amount]
                                                                                (.. % -target -value))]
                                                        (update-form! :split-items new-items))})
                               (dom/select {:className "form-select"
                                            :value (or (str (:category-id si)) "")
                                            :onChange #(let [v (.. % -target -value)
                                                            new-items (assoc-in items [i :category-id]
                                                                                (when (seq v) (keyword v)))]
                                                         (update-form! :split-items new-items))}
                                 (dom/option {:value ""} "Category...")
                                 (map (fn [c]
                                        (dom/option {:key (str (:category/id c))
                                                     :value (str (:category/id c))}
                                          (str (:category/icon c) " " (:category/name c))))
                                      expense-cats)))
                             (dom/div {:className "split-remove"
                                       :onClick #(update-form! :split-items
                                                   (vec (concat (subvec items 0 i)
                                                                (subvec items (inc i)))))}
                               "✕")))
                         items)

            (dom/button {:className "btn btn-outline btn-sm mt-2"
                         :onClick #(update-form! :split-items
                                     (conj (or items []) {:amount "" :category-id nil}))}
              "+ Add Line Item")

            (dom/button {:className "btn btn-outline btn-sm mt-2"
                         :onClick #(do (update-form! :split-mode? false)
                                       (update-form! :split-items []))}
              "Cancel Split"))))

      (dom/div {:className "flex gap-3 mt-4"}
        (dom/button {:className "btn btn-primary" :style {:flex 2}
                     :onClick (fn []
                                (let [errors (validate/validate-transaction
                                               {:amount (when (seq (:amount form))
                                                          (currency/amount->cents
                                                            (js/parseFloat (:amount form)) cur))
                                                :account-id (:account-id form)
                                                :category-id (:category-id form)
                                                :type tab
                                                :from-account-id (:from-account-id form)
                                                :to-account-id (:to-account-id form)})]
                                  (if (seq errors)
                                    (update-form! :errors errors)
                                    (save-transaction! this state-map form))))}
          "Save")
        (dom/button {:className "btn btn-secondary" :style {:flex 1}
                     :onClick #(reset-form this)}
          "Clear")))))

(def ui-add-screen (comp/factory AddScreen))
