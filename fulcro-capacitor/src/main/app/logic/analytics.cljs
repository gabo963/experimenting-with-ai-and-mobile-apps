(ns app.logic.analytics
  (:require
   [app.logic.date-util :as date]
   [app.model.transaction :as tx]))

(defn spending-by-category [state-map start-date end-date]
  (let [txs (->> (vals (:transaction/id state-map))
                 (filter #(= :expense (:transaction/type %)))
                 (filter #(date/date-between? (:transaction/date %) start-date end-date)))
        line-items (mapcat (fn [t]
                             (map (fn [[_ li-id]]
                                    (get-in state-map [:line-item/id li-id]))
                                  (:transaction/line-items t)))
                           txs)
        grouped (group-by :line-item/category line-items)
        totals (map (fn [[cat-ident items]]
                      (let [cat (get-in state-map cat-ident)]
                        {:category cat
                         :total (reduce + 0 (map :line-item/amount items))}))
                    grouped)
        grand-total (reduce + 0 (map :total totals))]
    (->> totals
         (map #(assoc % :percentage
                  (if (zero? grand-total) 0
                    (* 100 (/ (:total %) grand-total)))))
         (sort-by :total >))))

(defn income-vs-expenses-monthly [state-map months]
  (mapv (fn [month]
          (let [start (date/month-start month)
                end (date/month-end month)
                txs (->> (vals (:transaction/id state-map))
                         (filter #(date/date-between? (:transaction/date %) start end)))
                income (->> txs
                            (filter #(= :income (:transaction/type %)))
                            (reduce (fn [t x] (+ t (:transaction/amount x))) 0))
                expenses (->> txs
                              (filter #(= :expense (:transaction/type %)))
                              (reduce (fn [t x] (+ t (:transaction/amount x))) 0))]
            {:month month
             :income income
             :expenses expenses
             :net (- income expenses)}))
        months))

(defn spending-trend-monthly [state-map months]
  (mapv (fn [month]
          (let [start (date/month-start month)
                end (date/month-end month)
                total (->> (vals (:transaction/id state-map))
                           (filter #(= :expense (:transaction/type %)))
                           (filter #(date/date-between? (:transaction/date %) start end))
                           (reduce (fn [t x] (+ t (:transaction/amount x))) 0))]
            {:month month :total total}))
        months))

(defn spending-trend-weekly [state-map weeks-back]
  (let [today (date/today)]
    (mapv (fn [i]
            (let [end (date/add-days today (- (* i 7)))
                  start (date/add-days end -6)
                  total (->> (vals (:transaction/id state-map))
                             (filter #(= :expense (:transaction/type %)))
                             (filter #(date/date-between? (:transaction/date %) start end))
                             (reduce (fn [t x] (+ t (:transaction/amount x))) 0))]
              {:week-end end :week-start start :total total}))
          (range weeks-back -1 -1))))

(defn trend-direction [current previous]
  (if (or (zero? previous) (zero? current))
    :stable
    (let [pct-change (/ (- current previous) previous)]
      (cond
        (> pct-change 0.05) :increasing
        (< pct-change -0.05) :decreasing
        :else :stable))))

(defn account-summary [state-map account-id start-date end-date]
  (let [txs (->> (vals (:transaction/id state-map))
                 (filter #(date/date-between? (:transaction/date %) start-date end-date)))
        inflows (->> txs
                     (filter (fn [t]
                               (or (and (= :income (:transaction/type t))
                                        (= [:account/id account-id] (:transaction/account t)))
                                   (and (= :transfer (:transaction/type t))
                                        (= [:account/id account-id] (:transaction/to-account t))))))
                     (reduce (fn [sum t] (+ sum (:transaction/amount t))) 0))
        outflows (->> txs
                      (filter (fn [t]
                                (or (and (= :expense (:transaction/type t))
                                         (= [:account/id account-id] (:transaction/account t)))
                                    (and (= :transfer (:transaction/type t))
                                         (= [:account/id account-id] (:transaction/from-account t))))))
                      (reduce (fn [sum t] (+ sum (:transaction/amount t))) 0))]
    {:inflows inflows
     :outflows outflows
     :net-change (- inflows outflows)}))

(defn balance-over-time [state-map account-id start-date end-date]
  (let [account (get-in state-map [:account/id account-id])
        current-balance (:account/balance account)
        all-txs (->> (vals (:transaction/id state-map))
                     (filter (fn [t]
                               (or (= [:account/id account-id] (:transaction/account t))
                                   (= [:account/id account-id] (:transaction/from-account t))
                                   (= [:account/id account-id] (:transaction/to-account t)))))
                     (sort-by :transaction/date))
        future-txs (->> all-txs
                        (filter #(date/date-after? (:transaction/date %) end-date)))
        starting-balance (reduce (fn [bal tx]
                                   (let [amt (:transaction/amount tx)]
                                     (cond
                                       (and (= :expense (:transaction/type tx))
                                            (= [:account/id account-id] (:transaction/account tx)))
                                       (+ bal amt)

                                       (and (= :income (:transaction/type tx))
                                            (= [:account/id account-id] (:transaction/account tx)))
                                       (- bal amt)

                                       (and (= :transfer (:transaction/type tx))
                                            (= [:account/id account-id] (:transaction/from-account tx)))
                                       (+ bal amt)

                                       (and (= :transfer (:transaction/type tx))
                                            (= [:account/id account-id] (:transaction/to-account tx)))
                                       (- bal amt)

                                       :else bal)))
                                 current-balance future-txs)
        range-txs (->> all-txs
                       (filter #(date/date-between? (:transaction/date %) start-date end-date)))]
    (let [points (atom [{:date start-date :balance starting-balance}])
          running (atom starting-balance)]
      (doseq [tx (reverse (sort-by :transaction/date range-txs))]
        (let [amt (:transaction/amount tx)]
          (cond
            (and (= :expense (:transaction/type tx))
                 (= [:account/id account-id] (:transaction/account tx)))
            (swap! running - amt)

            (and (= :income (:transaction/type tx))
                 (= [:account/id account-id] (:transaction/account tx)))
            (swap! running + amt)

            (and (= :transfer (:transaction/type tx))
                 (= [:account/id account-id] (:transaction/from-account tx)))
            (swap! running - amt)

            (and (= :transfer (:transaction/type tx))
                 (= [:account/id account-id] (:transaction/to-account tx)))
            (swap! running + amt))
          (swap! points conj {:date (:transaction/date tx) :balance @running})))
      @points)))
