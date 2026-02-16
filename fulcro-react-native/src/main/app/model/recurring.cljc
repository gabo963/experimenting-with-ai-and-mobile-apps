(ns app.model.recurring
  (:require
    [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(def valid-frequencies #{:weekly :bi-weekly :monthly})

(defsc RecurringRule [_ _]
  {:query [:recurring/id
           :recurring/amount
           {:recurring/account [:account/id :account/name]}
           {:recurring/category [:category/id :category/name]}
           :recurring/merchant
           :recurring/frequency
           :recurring/day
           :recurring/start-date
           :recurring/end-date
           :recurring/status
           :recurring/last-processed
           :recurring/type]
   :ident :recurring/id})

(defn new-recurring-rule [{:keys [id amount account-id category-id merchant
                                   frequency day start-date end-date type]}]
  (cond-> {:recurring/id         id
           :recurring/amount     amount
           :recurring/account    [:account/id account-id]
           :recurring/category   [:category/id category-id]
           :recurring/frequency  frequency
           :recurring/day        day
           :recurring/start-date start-date
           :recurring/status     :active
           :recurring/type       type}
    merchant (assoc :recurring/merchant merchant)
    end-date (assoc :recurring/end-date end-date)))

(defmutation create-recurring-rule [{:keys [rule]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring/id (:recurring/id rule)] rule)
    (swap! state update :all-recurring-rules (fnil conj [])
           [:recurring/id (:recurring/id rule)])))

(defmutation update-recurring-rule [{:keys [id updates]}]
  (action [{:keys [state]}]
    (swap! state update-in [:recurring/id id] merge updates)))

(defmutation pause-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring/id id :recurring/status] :paused)))

(defmutation resume-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring/id id :recurring/status] :active)))

(defmutation delete-recurring-rule [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state update :recurring/id dissoc id)
    (swap! state update :all-recurring-rules
           (fn [rs] (vec (remove #(= (second %) id) rs))))))

(defmutation set-last-processed [{:keys [id date]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:recurring/id id :recurring/last-processed] date)))
