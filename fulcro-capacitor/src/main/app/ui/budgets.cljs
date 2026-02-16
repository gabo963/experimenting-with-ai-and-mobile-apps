(ns app.ui.budgets
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.budget :as budget]
   [app.model.category :as cat]
   [app.model.settings :as settings]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]))

(defsc BudgetScreen [this {:keys [ui/budget-view]}]
  {:query [:ui/budget-view]
   :ident (fn [] [:component/id :budget-screen])
   :initial-state {:ui/budget-view {:month nil :editing? false :edit-category nil :edit-amount ""}}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        fmt (fn [cents] (currency/format-cents cents cur))
        view (merge {:month (date/current-month) :editing? false} budget-view)
        month (or (:month view) (date/current-month))
        budgets (budget/all-budgets-for-month state-map month)
        expense-cats (cat/get-categories-by-type state-map :expense)
        budgeted-cat-ids (set (map #(second (:budget-rule/category %)) budgets))
        unbudgeted-cats (remove #(budgeted-cat-ids (:category/id %)) expense-cats)
        unbudgeted-spending (->> unbudgeted-cats
                                 (map (fn [c]
                                        {:category c
                                         :spent (budget/category-spent-in-month
                                                  state-map (:category/id c) month)}))
                                 (filter #(pos? (:spent %))))
        update-view! (fn [k v] (m/set-value! this :ui/budget-view (assoc view k v)))
        total-budgeted (reduce + 0 (map :budget-rule/monthly-limit budgets))
        total-spent (reduce + 0 (map :budget/spent budgets))]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Budgets")

      (dom/div {:className "flex-between mb-4"}
        (dom/button {:className "btn btn-icon btn-outline"
                     :onClick #(update-view! :month
                                 (subs (date/add-months (str month "-01") -1) 0 7))}
          "←")
        (dom/div {:className "text-center" :style {:font-weight 600 :font-size "16px"}}
          (let [{:keys [year month]} (date/parse-date (str month "-01"))
                months-name ["" "January" "February" "March" "April" "May" "June"
                              "July" "August" "September" "October" "November" "December"]]
            (str (nth months-name month) " " year)))
        (dom/button {:className "btn btn-icon btn-outline"
                     :onClick #(update-view! :month
                                 (subs (date/add-months (str month "-01") 1) 0 7))}
          "→"))

      (dom/div {:className "card mb-4"}
        (dom/div {:className "flex-between"}
          (dom/div {}
            (dom/div {:className "card-title"} "TOTAL BUDGETED")
            (dom/div {:style {:font-size "20px" :font-weight 700}} (fmt total-budgeted)))
          (dom/div {:style {:text-align "right"}}
            (dom/div {:className "card-title"} "TOTAL SPENT")
            (dom/div {:style {:font-size "20px" :font-weight 700
                              :color (if (> total-spent total-budgeted)
                                       "var(--danger)" "inherit")}}
              (fmt total-spent)))))

      (when (seq budgets)
        (dom/div {:className "card"}
          (dom/div {:className "card-header"}
            (dom/div {:className "card-title"} "Budgeted Categories"))
          (map (fn [b]
                 (let [cat-data (:budget/category b)
                       status (:budget/status b)
                       pct (min 100 (:budget/percentage b))]
                   (dom/div {:key (str (:budget-rule/id b)) :className "budget-item"}
                     (dom/div {:className "budget-header"}
                       (dom/div {:className "budget-cat"}
                         (dom/span {} (or (:category/icon cat-data) "📦"))
                         (or (:category/name cat-data) "Unknown"))
                       (dom/div {:className "budget-amounts"}
                         (str (fmt (:budget/spent b)) " / "
                              (fmt (:budget-rule/monthly-limit b)))))
                     (dom/div {:className "budget-bar"}
                       (dom/div {:className (str "budget-bar-fill " (name status))
                                 :style {:width (str pct "%")}}))
                     (dom/div {:className (str "budget-remaining"
                                               (when (= :over status) " over"))}
                       (if (= :over status)
                         (str "Over by " (fmt (Math/abs (:budget/remaining b))))
                         (str (fmt (:budget/remaining b)) " remaining"))))))
               budgets)))

      (when (seq unbudgeted-spending)
        (dom/div {:className "card"}
          (dom/div {:className "card-header"}
            (dom/div {:className "card-title"} "Unbudgeted Spending"))
          (map (fn [{:keys [category spent]}]
                 (dom/div {:key (str (:category/id category)) :className "budget-item"}
                   (dom/div {:className "budget-header"}
                     (dom/div {:className "budget-cat"}
                       (dom/span {} (:category/icon category))
                       (:category/name category))
                     (dom/div {:className "budget-amounts"} (fmt spent)))))
               unbudgeted-spending)))

      (when (:editing? view)
        (ui/modal-overlay {:on-close #(update-view! :editing? false)}
          (dom/div {:className "modal-handle"})
          (dom/div {:className "modal-title"} "Set Budget")
          (ui/form-group {:label "Category"}
            (dom/select {:className "form-select"
                         :value (or (str (:edit-category view)) "")
                         :onChange #(update-view! :edit-category
                                     (let [v (.. % -target -value)]
                                       (when (seq v) (keyword v))))}
              (dom/option {:value ""} "Select category...")
              (map (fn [c]
                     (dom/option {:key (str (:category/id c)) :value (str (:category/id c))}
                       (str (:category/icon c) " " (:category/name c))))
                   expense-cats)))
          (ui/form-group {:label "Monthly Limit"}
            (dom/input {:className "form-input" :type "number"
                        :placeholder "0.00" :step "0.01"
                        :value (or (:edit-amount view) "")
                        :onChange #(update-view! :edit-amount (.. % -target -value))}))
          (dom/div {:className "flex gap-3 mt-4"}
            (dom/button {:className "btn btn-secondary" :style {:flex 1}
                         :onClick #(update-view! :editing? false)}
              "Cancel")
            (dom/button {:className "btn btn-primary" :style {:flex 1}
                         :disabled (or (nil? (:edit-category view))
                                       (empty? (:edit-amount view)))
                         :onClick (fn []
                                    (let [cents (currency/amount->cents
                                                  (js/parseFloat (:edit-amount view)) cur)]
                                      (comp/transact! this
                                        [(budget/set-budget
                                           {:category-id (:edit-category view)
                                            :month month
                                            :monthly-limit cents})
                                         (settings/show-toast {:message "Budget saved"})]))
                                    (update-view! :editing? false))}
              "Save"))))

      (dom/button {:className "btn btn-primary mt-4"
                   :onClick #(update-view! :editing? true)}
        "Set Budget"))))

(def ui-budget-screen (comp/factory BudgetScreen))
