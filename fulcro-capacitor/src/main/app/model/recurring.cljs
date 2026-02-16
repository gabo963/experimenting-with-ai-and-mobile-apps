(ns app.model.recurring
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [app.logic.date-util :as date]))

(defsc RecurringRule [_ _]
  {:query [:recurring-rule/id :recurring-rule/amount :recurring-rule/frequency
           :recurring-rule/day-of-recurrence :recurring-rule/start-date
           :recurring-rule/end-date :recurring-rule/status
           :recurring-rule/last-processed-date :recurring-rule/type
           :recurring-rule/merchant :recurring-rule/note
           {:recurring-rule/account [:account/id :account/name]}
           {:recurring-rule/category [:category/id :category/name :category/icon :category/color]}]
   :ident :recurring-rule/id})

(defmutation create-recurring-rule [{:recurring-rule/keys [id] :as rule}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring-rule/id id] rule)))

(defmutation update-recurring-rule [{:keys [id updates]}]
  (action [{:keys [state]}]
    (swap! state update-in [:recurring-rule/id id] merge updates)))

(defmutation pause-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring-rule/id id :recurring-rule/status] :paused)))

(defmutation resume-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state (fn [s]
                   (-> s
                       (assoc-in [:recurring-rule/id id :recurring-rule/status] :active)
                       (assoc-in [:recurring-rule/id id :recurring-rule/last-processed-date] (date/today)))))))

(defmutation delete-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state update :recurring-rule/id dissoc id)))

(defmutation set-last-processed [{:keys [id date]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring-rule/id id :recurring-rule/last-processed-date] date)))

(defn active-recurring-rules [state-map]
  (->> (vals (:recurring-rule/id state-map))
       (filter #(= :active (:recurring-rule/status %)))))

(defn all-recurring-rules [state-map]
  (->> (vals (:recurring-rule/id state-map))
       (sort-by :recurring-rule/merchant)))

(defn recurring-rules-by-type [state-map rule-type]
  (->> (vals (:recurring-rule/id state-map))
       (filter #(= rule-type (:recurring-rule/type %)))
       (sort-by :recurring-rule/merchant)))
