(ns app.model.budget
  (:require
    [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(defsc BudgetRule [_ _]
  {:query [:budget/id
           :budget/month
           :budget/limit
           {:budget/category [:category/id :category/name :category/color :category/icon]}]
   :ident :budget/id})

(defn budget-key [category-id month]
  (str category-id "-" month))

(defn new-budget [{:keys [id category-id month limit]}]
  {:budget/id       id
   :budget/month    month
   :budget/limit    limit
   :budget/category [:category/id category-id]})

(defmutation set-budget [{:keys [budget]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:budget/id (:budget/id budget)] budget)
    (swap! state update :all-budgets (fnil conj []) [:budget/id (:budget/id budget)])))

(defmutation update-budget-limit [{:keys [id new-limit]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:budget/id id :budget/limit] new-limit)))

(defmutation delete-budget [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state update :budget/id dissoc id)
    (swap! state update :all-budgets
           (fn [bs] (vec (remove #(= (second %) id) bs))))))
