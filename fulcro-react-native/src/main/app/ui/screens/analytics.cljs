(ns app.ui.screens.analytics
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.storage.sqlite :as db]
    [clojure.string :as str]))

(defn- bar-chart-row [{:keys [label amount max-amount color currency-code pct-text]}]
  (let [pct (if (pos? max-amount) (* 100 (/ amount max-amount)) 0)]
    (rn/view {:style {:marginBottom (:sm styles/spacing)}}
      (rn/view {:style {:flexDirection "row" :justifyContent "space-between" :marginBottom 2}}
        (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes)}} label)
        (rn/view {:style {:flexDirection "row" :alignItems "center"}}
          (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)
                            :marginRight (:sm styles/spacing)}}
            (or pct-text ""))
          (rn/text {:style {:color (:text styles/colors) :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
            (currency/format-amount amount currency-code))))
      (rn/view {:style {:height 8 :backgroundColor (:bg-input styles/colors) :borderRadius 4}}
        (rn/view {:style {:width (str (max pct 1) "%") :height 8 :borderRadius 4
                          :backgroundColor (or color (:primary styles/colors))}})))))

(defn- spending-by-category [{:keys [currency-code period]}]
  (let [[data set-data!] (react/useState nil)
        load (fn []
               (let [[start-date end-date] period
                     rows (db/query
                            "SELECT c.name, c.color, c.id, SUM(li.amount) as total
                             FROM line_items li
                             JOIN transactions t ON t.id = li.transaction_id
                             JOIN categories c ON c.id = li.category_id
                             WHERE t.type = 'expense' AND t.date >= ? AND t.date <= ?
                             GROUP BY c.id ORDER BY total DESC"
                            start-date end-date)
                     grand-total (reduce + 0 (map :total rows))]
                 (set-data! {:rows rows :grand-total grand-total})))]
    (react/useEffect (fn [] (load) js/undefined) #js [period])
    (if (nil? data)
      (rn/activity-indicator {:size "small" :color (:primary styles/colors)})
      (rn/view {}
        (rn/text {:style (merge (:subtitle styles/common) {:fontWeight "600" :marginBottom (:md styles/spacing)})}
          "Spending by Category")
        (let [max-amt (or (:total (first (:rows data))) 1)]
          (for [row (:rows data)]
            (bar-chart-row
              {:key (:id row)
               :label (:name row)
               :amount (:total row)
               :max-amount max-amt
               :color (:color row)
               :currency-code currency-code
               :pct-text (when (pos? (:grand-total data))
                           (str (Math/round (* 100 (/ (:total row) (:grand-total data)))) "%"))})))
        (when (pos? (:grand-total data))
          (rn/view {:style (merge (:separator styles/common) {:marginTop (:sm styles/spacing)})}
            (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                              :marginTop (:sm styles/spacing)}}
              (rn/text {:style {:color (:text styles/colors) :fontWeight "700"}} "Total")
              (rn/text {:style {:color (:text styles/colors) :fontWeight "700"}}
                (currency/format-amount (:grand-total data) currency-code)))))))))

(defn- income-vs-expenses [{:keys [currency-code]}]
  (let [[data set-data!] (react/useState nil)
        load (fn []
               (let [today (d/today)
                     {:keys [year month]} (d/parse-date today)
                     months (for [i (range 12 0 -1)]
                              (let [m (- month i)
                                    adj-m (if (<= m 0) (+ m 12) m)
                                    adj-y (if (<= m 0) (dec year) year)]
                                (d/month-str adj-y adj-m)))
                     results (for [mo months]
                               (let [start (d/month-start mo)
                                     end (d/month-end mo)
                                     inc-row (db/query-one
                                               "SELECT COALESCE(SUM(amount),0) as total
                                                FROM transactions WHERE type='income'
                                                AND date >= ? AND date <= ?" start end)
                                     exp-row (db/query-one
                                               "SELECT COALESCE(SUM(amount),0) as total
                                                FROM transactions WHERE type='expense'
                                                AND date >= ? AND date <= ?" start end)]
                                 {:month mo
                                  :income (or (:total inc-row) 0)
                                  :expense (or (:total exp-row) 0)
                                  :net (- (or (:total inc-row) 0) (or (:total exp-row) 0))}))]
                 (set-data! (vec results))))]
    (react/useEffect (fn [] (load) js/undefined) #js [])
    (if (nil? data)
      (rn/activity-indicator {:size "small" :color (:primary styles/colors)})
      (rn/view {}
        (rn/text {:style (merge (:subtitle styles/common) {:fontWeight "600" :marginBottom (:md styles/spacing)})}
          "Income vs Expenses (12 months)")
        (let [max-val (apply max 1 (mapcat (juxt :income :expense) data))]
          (for [item data]
            (rn/view {:key (:month item) :style {:marginBottom (:md styles/spacing)}}
              (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)
                                :marginBottom 2}}
                (let [[_ m] (str/split (:month item) #"-")]
                  (nth ["" "Jan" "Feb" "Mar" "Apr" "May" "Jun"
                        "Jul" "Aug" "Sep" "Oct" "Nov" "Dec"]
                       (js/parseInt m))))
              (rn/view {:style {:flexDirection "row" :gap 4 :marginBottom 2}}
                (rn/view {:style {:flex (max (/ (:income item) max-val) 0.01)
                                  :height 12 :backgroundColor (:positive styles/colors)
                                  :borderRadius 2}})
                (rn/view {:style {:flex (max (/ (:expense item) max-val) 0.01)
                                  :height 12 :backgroundColor (:negative styles/colors)
                                  :borderRadius 2}}))
              (rn/text {:style {:color (if (neg? (:net item)) (:negative styles/colors)
                                         (:positive styles/colors))
                                :fontSize (:xs styles/font-sizes)}}
                (str "Net: " (when (pos? (:net item)) "+")
                     (currency/format-amount (:net item) currency-code))))))))))

(defn- spending-trends [{:keys [currency-code]}]
  (let [[data set-data!] (react/useState nil)
        load (fn []
               (let [today (d/today)
                     {:keys [year month]} (d/parse-date today)
                     curr-start (d/month-start (d/month-str year month))
                     curr-end today
                     prev-m (if (= month 1) 12 (dec month))
                     prev-y (if (= month 1) (dec year) year)
                     prev-start (d/month-start (d/month-str prev-y prev-m))
                     prev-end (d/month-end (d/month-str prev-y prev-m))
                     curr-row (db/query-one
                                "SELECT COALESCE(SUM(amount),0) as total
                                 FROM transactions WHERE type='expense'
                                 AND date >= ? AND date <= ?" curr-start curr-end)
                     prev-row (db/query-one
                                "SELECT COALESCE(SUM(amount),0) as total
                                 FROM transactions WHERE type='expense'
                                 AND date >= ? AND date <= ?" prev-start prev-end)
                     curr-total (or (:total curr-row) 0)
                     prev-total (or (:total prev-row) 0)
                     change-pct (if (pos? prev-total)
                                  (* 100 (/ (- curr-total prev-total) prev-total))
                                  0)
                     trend (cond
                             (> (abs change-pct) 5) (if (pos? change-pct) :increasing :decreasing)
                             :else :stable)]
                 (set-data! {:current curr-total :previous prev-total
                             :change-pct change-pct :trend trend})))]
    (react/useEffect (fn [] (load) js/undefined) #js [])
    (when data
      (rn/view {:style (merge (:card styles/common) {:marginTop (:md styles/spacing)})}
        (rn/text {:style (merge (:subtitle styles/common) {:fontWeight "600" :marginBottom (:sm styles/spacing)})}
          "Spending Trend")
        (rn/view {:style {:flexDirection "row" :justifyContent "space-between" :alignItems "center"}}
          (rn/view {}
            (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
              "This month")
            (rn/text {:style {:color (:text styles/colors) :fontSize (:lg styles/font-sizes) :fontWeight "700"}}
              (currency/format-amount (:current data) currency-code)))
          (rn/view {:style {:alignItems "center"}}
            (rn/text {:style {:fontSize 24}}
              (case (:trend data) :increasing "↑" :decreasing "↓" "→"))
            (rn/text {:style {:color (case (:trend data)
                                      :increasing (:negative styles/colors)
                                      :decreasing (:positive styles/colors)
                                      (:text-secondary styles/colors))
                              :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
              (str (when (pos? (:change-pct data)) "+")
                   (Math/round (:change-pct data)) "%")))
          (rn/view {:style {:alignItems "flex-end"}}
            (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
              "Last month")
            (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:lg styles/font-sizes)}}
              (currency/format-amount (:previous data) currency-code))))))))

(defn analytics-screen [{:keys [navigation]}]
  (let [[period-key set-period-key!] (react/useState :this-month)
        [currency set-currency!] (react/useState nil)
        today (d/today)
        {:keys [year month]} (d/parse-date today)
        period (case period-key
                 :this-month [(d/month-start (d/month-str year month)) today]
                 :last-month (let [pm (if (= month 1) 12 (dec month))
                                   py (if (= month 1) (dec year) year)]
                               [(d/month-start (d/month-str py pm))
                                (d/month-end (d/month-str py pm))])
                 :last-3 (let [start-m (- month 3)
                               adj-m (if (<= start-m 0) (+ start-m 12) start-m)
                               adj-y (if (<= start-m 0) (dec year) year)]
                           [(d/month-start (d/month-str adj-y adj-m)) today])
                 :last-6 (let [start-m (- month 6)
                               adj-m (if (<= start-m 0) (+ start-m 12) start-m)
                               adj-y (if (<= start-m 0) (dec year) year)]
                           [(d/month-start (d/month-str adj-y adj-m)) today])
                 :last-12 (let [start-m (- month 12)
                                adj-m (if (<= start-m 0) (+ start-m 12) start-m)
                                adj-y (if (<= start-m 0) (dec year) year)]
                            [(d/month-start (d/month-str adj-y adj-m)) today])
                 [(d/month-start (d/month-str year month)) today])]
    (react/useEffect
      (fn []
        (set-currency! (db/get-setting :currency-code))
        (let [unsub (.addListener navigation "focus"
                      #(set-currency! (db/get-setting :currency-code)))]
          (fn [] (.remove unsub))))
      #js [])
    (rn/scroll-view {:style (:screen styles/common)
                     :contentContainerStyle {:padding (:md styles/spacing)}}
      (rn/text {:style (merge (:title styles/common) {:marginBottom (:md styles/spacing)})}
        "Analytics")
      (ff/segmented-control
        {:options [{:key :this-month :label "Month"}
                   {:key :last-month :label "Last"}
                   {:key :last-3 :label "3M"}
                   {:key :last-6 :label "6M"}
                   {:key :last-12 :label "12M"}]
         :selected period-key :on-select set-period-key!})
        (when currency
          (rn/view {}
            (rn/view {:style (:card styles/common)}
              (rn/as-element spending-by-category {:currency-code currency :period period}))
            (rn/view {:style (:card styles/common)}
              (rn/as-element income-vs-expenses {:currency-code currency}))
            (rn/as-element spending-trends {:currency-code currency})))))) 
