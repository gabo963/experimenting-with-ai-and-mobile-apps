(ns app.ui.analytics
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.account :as acct]
   [app.model.settings :as settings]
   [app.logic.analytics :as analytics]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]
   [app.ui.components :as ui]))

(defn render-bar-chart [data {:keys [label-fn value-fn color-fn max-value]}]
  (let [max-val (or max-value (apply max 1 (map value-fn data)))]
    (dom/div {:className "mb-4"}
      (map-indexed (fn [i d]
                     (let [v (value-fn d)
                           pct (min 100 (* 100 (/ v max-val)))]
                       (dom/div {:key i :className "mb-2"}
                         (dom/div {:className "flex-between mb-1"}
                           (dom/span {:style {:font-size "13px" :font-weight 500}}
                             (label-fn d))
                           (dom/span {:style {:font-size "13px" :font-weight 600}}
                             (str v)))
                         (dom/div {:style {:height "8px" :background "var(--gray-200)"
                                           :borderRadius "4px" :overflow "hidden"}}
                           (dom/div {:style {:height "100%" :width (str pct "%")
                                             :borderRadius "4px"
                                             :background (if color-fn (color-fn d) "var(--primary)")}})))))
                   data))))

(defn render-comparison [current previous label currency-code]
  (let [fmt (fn [c] (currency/format-cents c currency-code))
        direction (analytics/trend-direction current previous)
        pct-change (if (zero? previous) 0
                     (Math/round (* 100 (/ (- current previous) previous))))]
    (dom/div {:className "card mb-4"}
      (dom/div {:className "card-title"} label)
      (dom/div {:style {:font-size "28px" :font-weight 700}} (fmt current))
      (dom/div {:style {:font-size "14px" :color (case direction
                                                    :increasing "var(--danger)"
                                                    :decreasing "var(--success)"
                                                    "var(--gray-500)")}}
        (str (case direction :increasing "↑" :decreasing "↓" "→")
             " " (Math/abs pct-change) "% vs previous period")))))

(defsc AnalyticsScreen [this {:keys [ui/analytics-view]}]
  {:query [:ui/analytics-view]
   :ident (fn [] [:component/id :analytics-screen])
   :initial-state {:ui/analytics-view {:tab :spending :period :this-month :account-id nil}}}
  (let [state-map (comp/component->state-map this)
        cur (or (:settings/currency state-map) "USD")
        fmt (fn [cents] (currency/format-cents cents cur))
        view (merge {:tab :spending :period :this-month} analytics-view)
        today (date/today)
        month (date/current-month)
        update-view! (fn [k v] (m/set-value! this :ui/analytics-view (assoc view k v)))

        [start-date end-date] (case (:period view)
                                :this-month [(date/month-start month) (date/month-end month)]
                                :last-month (let [prev (date/add-months (str month "-01") -1)
                                                  prev-m (date/date->month prev)]
                                              [(date/month-start prev-m) (date/month-end prev-m)])
                                :last-3 [(date/add-months today -3) today]
                                :last-6 [(date/add-months today -6) today]
                                :last-12 [(date/add-months today -12) today]
                                [(date/month-start month) (date/month-end month)])]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Analytics")

      (ui/segmented-control
        {:options [{:id :spending :label "Spending"}
                   {:id :income-vs :label "Inc vs Exp"}
                   {:id :trends :label "Trends"}
                   {:id :account :label "Account"}]
         :active (:tab view)
         :on-change #(update-view! :tab %)})

      (when (#{:spending :income-vs :trends} (:tab view))
        (ui/filter-chips
          {:options [{:id :this-month :label "This Month"}
                     {:id :last-month :label "Last Month"}
                     {:id :last-3 :label "3 Months"}
                     {:id :last-6 :label "6 Months"}
                     {:id :last-12 :label "12 Months"}]
           :active (:period view)
           :on-change #(update-view! :period %)}))

      (case (:tab view)
        :spending
        (let [data (analytics/spending-by-category state-map start-date end-date)
              total (reduce + 0 (map :total data))]
          (dom/div {}
            (dom/div {:className "card mb-4"}
              (dom/div {:className "card-title"} "TOTAL SPENDING")
              (dom/div {:style {:font-size "28px" :font-weight 700}} (fmt total)))
            (if (empty? data)
              (ui/empty-state {:icon "📊" :text "No spending data for this period"})
              (dom/div {:className "card"}
                (map (fn [{:keys [category total percentage]}]
                       (dom/div {:key (str (:category/id category)) :className "budget-item"}
                         (dom/div {:className "budget-header"}
                           (dom/div {:className "budget-cat"}
                             (dom/span {} (or (:category/icon category) "📦"))
                             (or (:category/name category) "Unknown"))
                           (dom/div {:className "budget-amounts"}
                             (str (fmt total) " (" (.toFixed percentage 0) "%)")))
                         (dom/div {:className "budget-bar"}
                           (dom/div {:style {:height "100%" :borderRadius "4px"
                                             :width (str (.toFixed percentage 0) "%")
                                             :background (or (:category/color category) "var(--primary)")}}))))
                     data)))))

        :income-vs
        (let [months (date/month-seq
                       (date/date->month (date/add-months today -11))
                       12)
              data (analytics/income-vs-expenses-monthly state-map months)
              max-val (apply max 1 (mapcat (juxt :income :expenses) data))]
          (dom/div {}
            (dom/div {:className "card"}
              (map (fn [{:keys [month income expenses net]}]
                     (let [{:keys [year] m :month} (date/parse-date (str month "-01"))
                           months-name ["" "Jan" "Feb" "Mar" "Apr" "May" "Jun"
                                        "Jul" "Aug" "Sep" "Oct" "Nov" "Dec"]
                           label (str (nth months-name m) " " (mod year 100))]
                       (dom/div {:key month :className "mb-4"}
                         (dom/div {:className "flex-between mb-1"}
                           (dom/span {:style {:font-size "13px" :font-weight 600}} label)
                           (dom/span {:style {:font-size "12px"
                                              :color (if (neg? net) "var(--danger)" "var(--success)")}}
                             (str "Net: " (currency/format-cents net cur true))))
                         (dom/div {:style {:display "flex" :gap "4px"}}
                           (dom/div {:style {:flex 1}}
                             (dom/div {:style {:height "8px" :background "var(--gray-200)"
                                               :borderRadius "4px" :overflow "hidden"}}
                               (dom/div {:style {:height "100%" :borderRadius "4px"
                                                  :width (str (* 100 (/ income max-val)) "%")
                                                  :background "var(--success)"}})))
                           (dom/div {:style {:flex 1}}
                             (dom/div {:style {:height "8px" :background "var(--gray-200)"
                                               :borderRadius "4px" :overflow "hidden"}}
                               (dom/div {:style {:height "100%" :borderRadius "4px"
                                                  :width (str (* 100 (/ expenses max-val)) "%")
                                                  :background "var(--danger)"}})))) )))
                   (reverse data)))
            (dom/div {:className "flex gap-3" :style {:justify-content "center" :margin-top "12px"}}
              (dom/div {:className "flex gap-2" :style {:align-items "center"}}
                (dom/div {:style {:width "12px" :height "12px" :borderRadius "3px"
                                  :background "var(--success)"}})
                (dom/span {:style {:fontSize "12px"}} "Income"))
              (dom/div {:className "flex gap-2" :style {:align-items "center"}}
                (dom/div {:style {:width "12px" :height "12px" :borderRadius "3px"
                                  :background "var(--danger)"}})
                (dom/span {:style {:fontSize "12px"}} "Expenses")))))

        :trends
        (let [months (date/month-seq
                       (date/date->month (date/add-months today -11))
                       12)
              monthly-data (analytics/spending-trend-monthly state-map months)
              current-total (:total (last monthly-data))
              prev-total (:total (nth monthly-data (- (count monthly-data) 2) {:total 0}))]
          (dom/div {}
            (render-comparison current-total prev-total "This Month vs Last Month" cur)
            (dom/div {:className "card"}
              (dom/div {:className "card-header"}
                (dom/div {:className "card-title"} "Monthly Spending"))
              (render-bar-chart monthly-data
                {:label-fn (fn [d]
                             (let [{:keys [year] m :month} (date/parse-date (str (:month d) "-01"))
                                   names ["" "Jan" "Feb" "Mar" "Apr" "May" "Jun"
                                          "Jul" "Aug" "Sep" "Oct" "Nov" "Dec"]]
                               (str (nth names m) " " (mod year 100))))
                 :value-fn :total
                 :color-fn (constantly "var(--primary)")}))))

        :account
        (let [accounts (acct/active-accounts state-map)
              sel-id (:account-id view)]
          (dom/div {}
            (ui/form-group {:label "Select Account"}
              (dom/select {:className "form-select"
                           :value (or (str sel-id) "")
                           :onChange #(update-view! :account-id
                                       (let [v (.. % -target -value)]
                                         (when (seq v) (uuid v))))}
                (dom/option {:value ""} "Choose account...")
                (map (fn [a]
                       (dom/option {:key (str (:account/id a)) :value (str (:account/id a))}
                         (:account/name a)))
                     accounts)))

            (when sel-id
              (let [summary (analytics/account-summary state-map sel-id start-date end-date)]
                (dom/div {}
                  (dom/div {:className "card"}
                    (dom/div {:className "stat-row"}
                      (dom/span {:className "stat-label"} "Total Inflows")
                      (dom/span {:className "stat-value" :style {:color "var(--success)"}}
                        (str "+" (fmt (:inflows summary)))))
                    (dom/div {:className "stat-row"}
                      (dom/span {:className "stat-label"} "Total Outflows")
                      (dom/span {:className "stat-value" :style {:color "var(--danger)"}}
                        (str "-" (fmt (:outflows summary)))))
                    (dom/div {:className "stat-row"}
                      (dom/span {:className "stat-label"} "Net Change")
                      (dom/span {:className "stat-value"
                                 :style {:color (if (neg? (:net-change summary))
                                                  "var(--danger)" "var(--success)")}}
                        (currency/format-cents (:net-change summary) cur true)))))))))

        (dom/div {} "Unknown tab")))))

(def ui-analytics-screen (comp/factory AnalyticsScreen))
