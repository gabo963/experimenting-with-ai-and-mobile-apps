(ns app.model.budget
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [app.logic.date-util :as date]))

(defsc BudgetRule [_ _]
  {:query [:budget-rule/id :budget-rule/monthly-limit :budget-rule/month
           {:budget-rule/category [:category/id :category/name :category/icon :category/color]}]
   :ident :budget-rule/id})

(defn budget-id [category-id month]
  (keyword (str (name category-id) "--" month)))

(defmutation set-budget [{:keys [category-id month monthly-limit]}]
  (action [{:keys [state]}]
    (let [id (budget-id category-id month)
          rule {:budget-rule/id id
                :budget-rule/category [:category/id category-id]
                :budget-rule/monthly-limit monthly-limit
                :budget-rule/month month}]
      (swap! state assoc-in [:budget-rule/id id] rule))))

(defmutation delete-budget [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state update :budget-rule/id dissoc id)))

(defn get-budget-for-category [state-map category-id month]
  (->> (vals (:budget-rule/id state-map))
       (filter #(and (= [:category/id category-id] (:budget-rule/category %))
                     (= month (:budget-rule/month %))))
       first))

(defn get-latest-budget-for-category [state-map category-id current-month]
  (or (get-budget-for-category state-map category-id current-month)
      (->> (vals (:budget-rule/id state-map))
           (filter #(= [:category/id category-id] (:budget-rule/category %)))
           (sort-by :budget-rule/month #(compare %2 %1))
           first)))

(defn ensure-budget-for-month [state-map category-id month]
  (if (get-budget-for-category state-map category-id month)
    state-map
    (when-let [latest (get-latest-budget-for-category state-map category-id month)]
      (let [id (budget-id category-id month)]
        (assoc-in state-map [:budget-rule/id id]
                  {:budget-rule/id id
                   :budget-rule/category [:category/id category-id]
                   :budget-rule/monthly-limit (:budget-rule/monthly-limit latest)
                   :budget-rule/month month})))))

(defn category-spent-in-month [state-map category-id month]
  (let [start (date/month-start month)
        end (date/month-end month)]
    (->> (vals (:transaction/id state-map))
         (filter #(= :expense (:transaction/type %)))
         (filter #(date/date-between? (:transaction/date %) start end))
         (mapcat (fn [tx]
                   (map (fn [[_ li-id]]
                          (get-in state-map [:line-item/id li-id]))
                        (:transaction/line-items tx))))
         (filter #(= [:category/id category-id] (:line-item/category %)))
         (reduce (fn [total li] (+ total (or (:line-item/amount li) 0))) 0))))

(defn budget-status [spent limit]
  (if (zero? limit)
    :normal
    (let [pct (/ spent limit)]
      (cond
        (>= pct 1.0) :over
        (>= pct 0.8) :warning
        :else :normal))))

(defn all-budgets-for-month [state-map month]
  (->> (vals (:budget-rule/id state-map))
       (filter #(= month (:budget-rule/month %)))
       (map (fn [rule]
              (let [cat-ident (:budget-rule/category rule)
                    cat-id (second cat-ident)
                    cat (get-in state-map cat-ident)
                    spent (category-spent-in-month state-map cat-id month)
                    limit (:budget-rule/monthly-limit rule)]
                (merge rule
                       {:budget/category cat
                        :budget/spent spent
                        :budget/remaining (- limit spent)
                        :budget/percentage (if (zero? limit) 0 (* 100 (/ spent limit)))
                        :budget/status (budget-status spent limit)}))))
       (sort-by (fn [b]
                  [(if (= :over (:budget/status b)) 0 1)
                   (- (:budget/percentage b))]))))
