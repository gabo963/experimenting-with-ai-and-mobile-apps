(ns app.engine.recurring
  (:require
    [app.util.date :as d]
    [app.util.id :as id]
    [app.storage.sqlite :as db]
    [com.fulcrologic.fulcro.components :as comp]
    [com.fulcrologic.fulcro.mutations :as m]))

(defn- next-occurrence
  [last-date frequency day start-date]
  (let [base     (or last-date start-date)
        {:keys [year month]} (d/parse-date base)]
    (case frequency
      :monthly
      (let [next-month (if (= month 12) 1 (inc month))
            next-year  (if (= month 12) (inc year) year)
            clamped    (d/clamp-day next-year next-month day)]
        (d/date-str next-year next-month clamped))

      :weekly
      (d/add-weeks base 1)

      :bi-weekly
      (d/add-weeks base 2)

      nil)))

(defn- occurrences-between [rule from-date to-date]
  (let [{:recurring/keys [frequency day start-date end-date last-processed]} rule
        effective-start (or last-processed start-date)]
    (loop [current (next-occurrence effective-start frequency day start-date)
           result  []]
      (cond
        (nil? current)
        result

        (d/date-after? current to-date)
        result

        (and end-date (d/date-after? current end-date))
        result

        (d/date-before? current (or last-processed start-date))
        (recur (next-occurrence current frequency day start-date) result)

        :else
        (recur (next-occurrence current frequency day start-date)
               (conj result current))))))

(defn process-recurring-rules! []
  (let [today    (d/today)
        rules    (db/load-recurring-rules)
        active   (filter #(= :active (:recurring/status %)) rules)
        created  (atom [])]
    (doseq [rule active]
      (let [dates (occurrences-between rule
                    (or (:recurring/last-processed rule)
                        (:recurring/start-date rule))
                    today)]
        (doseq [date dates]
          (let [txn-id   (id/new-uuid)
                li-id    (id/new-uuid)
                txn-type (:recurring/type rule)
                amount   (:recurring/amount rule)
                txn      (cond->
                           {:transaction/id         txn-id
                            :transaction/amount     amount
                            :transaction/date       date
                            :transaction/type       txn-type
                            :transaction/created-at (str (js/Date.))
                            :transaction/recurring-rule-id (:recurring/id rule)}
                           (:recurring/merchant rule)
                           (assoc :transaction/merchant (:recurring/merchant rule))
                           (= txn-type :expense)
                           (assoc :transaction/source-account (:recurring/account rule))
                           (= txn-type :income)
                           (assoc :transaction/dest-account (:recurring/account rule)))
                li       {:line-item/id       li-id
                          :line-item/amount   amount
                          :line-item/category (:recurring/category rule)}]
            (db/save-transaction! txn)
            (db/save-line-item! txn-id li)
            (let [acct-id (second (:recurring/account rule))
                  acct    (db/query-one "SELECT balance FROM accounts WHERE id = ?" acct-id)
                  new-bal (if (= txn-type :expense)
                            (- (:balance acct) amount)
                            (+ (:balance acct) amount))]
              (db/update-account-balance! acct-id new-bal))
            (swap! created conj {:rule rule :date date :amount amount :type txn-type})))
        (when (seq dates)
          (db/update-recurring-last-processed! (:recurring/id rule) (last dates)))))
    @created))
