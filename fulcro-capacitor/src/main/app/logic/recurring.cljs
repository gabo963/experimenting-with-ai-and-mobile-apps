(ns app.logic.recurring
  (:require
   [app.logic.date-util :as date]
   [app.model.recurring :as recurring-model]
   [app.model.transaction :as tx-model]
   [com.fulcrologic.fulcro.components :as comp]
   [com.fulcrologic.fulcro.application :as fapp]))

(defn next-occurrence
  [{:recurring-rule/keys [frequency day-of-recurrence]} from-date]
  (let [{:keys [year month day]} (date/parse-date from-date)]
    (case frequency
      :monthly
      (let [clamped (date/clamp-day year month day-of-recurrence)]
        (if (> clamped day)
          (str year "-" (.padStart (str month) 2 "0") "-" (.padStart (str clamped) 2 "0"))
          (let [next-m (if (= month 12) 1 (inc month))
                next-y (if (= month 12) (inc year) year)
                next-d (date/clamp-day next-y next-m day-of-recurrence)]
            (str next-y "-" (.padStart (str next-m) 2 "0") "-" (.padStart (str next-d) 2 "0")))))

      :weekly
      (let [current-dow (inc (.getDay (date/date->js from-date)))
            target-dow day-of-recurrence
            days-ahead (mod (- target-dow current-dow) 7)
            days-ahead (if (zero? days-ahead) 7 days-ahead)]
        (date/add-days from-date days-ahead))

      :bi-weekly
      (let [current-dow (inc (.getDay (date/date->js from-date)))
            target-dow day-of-recurrence
            days-ahead (mod (- target-dow current-dow) 7)
            days-ahead (if (zero? days-ahead) 14 (+ days-ahead 7))]
        (date/add-days from-date days-ahead))

      from-date)))

(defn occurrences-since [rule since-date up-to-date]
  (let [dates (atom [])
        current (atom (or since-date (:recurring-rule/start-date rule)))
        safety (atom 0)]
    (loop []
      (let [next-date (next-occurrence rule @current)]
        (when (and (not (date/date-after? next-date up-to-date))
                   (< @safety 500))
          (when (date/date-after? next-date (or since-date "0000-00-00"))
            (when (or (nil? (:recurring-rule/end-date rule))
                      (not (date/date-after? next-date (:recurring-rule/end-date rule))))
              (swap! dates conj next-date)))
          (reset! current next-date)
          (swap! safety inc)
          (recur))))
    @dates))

(defn create-recurring-transaction [state-map rule occurrence-date]
  (let [tx-id (random-uuid)
        li-id (random-uuid)
        tx-type (:recurring-rule/type rule)
        account-ident (:recurring-rule/account rule)
        category-ident (:recurring-rule/category rule)]
    {:transaction {:transaction/id tx-id
                   :transaction/amount (:recurring-rule/amount rule)
                   :transaction/date occurrence-date
                   :transaction/type tx-type
                   :transaction/merchant (:recurring-rule/merchant rule)
                   :transaction/note (:recurring-rule/note rule)
                   :transaction/account (when (#{:expense :income} tx-type) account-ident)
                   :transaction/from-account nil
                   :transaction/to-account nil
                   :transaction/recurring-rule-id (:recurring-rule/id rule)}
     :line-items [{:line-item/id li-id
                   :line-item/amount (:recurring-rule/amount rule)
                   :line-item/category category-ident}]}))

(defn process-recurring-rules! [app]
  (let [state-map @(::fapp/state-atom app)
        today-str (date/today)
        active-rules (recurring-model/active-recurring-rules state-map)
        created (atom [])]
    (doseq [rule active-rules]
      (let [since (or (:recurring-rule/last-processed-date rule)
                      (date/add-days (:recurring-rule/start-date rule) -1))
            dates (occurrences-since rule since today-str)]
        (doseq [d dates]
          (let [{:keys [transaction line-items]} (create-recurring-transaction state-map rule d)]
            (comp/transact! app [(tx-model/create-transaction {:transaction transaction :line-items line-items})])
            (comp/transact! app [(recurring-model/set-last-processed {:id (:recurring-rule/id rule) :date d})])
            (swap! created conj {:merchant (or (:recurring-rule/merchant rule) "Recurring")
                                 :amount (:recurring-rule/amount rule)
                                 :date d})))))
    (when (seq @created)
      (let [summary (str "Created " (count @created) " recurring transaction"
                         (when (> (count @created) 1) "s") ": "
                         (clojure.string/join ", "
                           (map #(str (:merchant %) " on " (:date %)) @created)))]
        (comp/transact! app [(app.model.settings/show-toast {:message summary :type :info})])))))
