(ns app.ui.screens.budgets
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.currency :as currency]
    [app.util.date :as d]
    [app.util.id :as id]
    [app.storage.sqlite :as db]
    [app.model.settings :as settings]
    [clojure.string :as str]))

(defn- budget-category-card [{:keys [category-name color spent limit currency-code on-press]}]
  (let [pct       (if (pos? limit) (* 100 (/ spent limit)) 0)
        remaining (- limit spent)
        over?     (>= pct 100)
        warning?  (and (>= pct 80) (< pct 100))]
    (rn/touchable-opacity
      {:style (merge (:card styles/common) {:marginHorizontal (:md styles/spacing)})
       :onPress on-press}
      (rn/view {:style {:flexDirection "row" :justifyContent "space-between" :marginBottom (:sm styles/spacing)}}
        (rn/view {:style {:flexDirection "row" :alignItems "center"}}
          (rn/view {:style {:width 12 :height 12 :borderRadius 6
                            :backgroundColor color :marginRight (:sm styles/spacing)}})
          (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes) :fontWeight "600"}}
            category-name))
        (rn/text {:style {:color (cond over? (:danger styles/colors)
                                       warning? (:warning styles/colors)
                                       :else (:text-secondary styles/colors))
                          :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
          (str (Math/round pct) "%")))
      (rn/view {:style {:height 6 :backgroundColor (:bg-input styles/colors) :borderRadius 3
                        :marginBottom (:sm styles/spacing)}}
        (rn/view {:style {:width (str (min pct 100) "%") :height 6 :borderRadius 3
                          :backgroundColor (cond over? (:danger styles/colors)
                                                 warning? (:warning styles/colors)
                                                 :else (:primary styles/colors))}}))
      (rn/view {:style {:flexDirection "row" :justifyContent "space-between"}}
        (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:sm styles/font-sizes)}}
          (str "Spent: " (currency/format-amount spent currency-code)))
        (if over?
          (rn/text {:style {:color (:danger styles/colors) :fontSize (:sm styles/font-sizes) :fontWeight "600"}}
            (str "Over by " (currency/format-amount (- spent limit) currency-code)))
          (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:sm styles/font-sizes)}}
            (str "Left: " (currency/format-amount remaining currency-code))))))))

(defn- set-budget-modal [{:keys [visible categories currency-code on-save on-close
                                  edit-budget]}]
  (let [[cat-id set-cat-id!] (react/useState (when edit-budget
                                               (second (:budget/category edit-budget))))
        [limit-str set-limit!] (react/useState (when edit-budget
                                                 (str (:budget/limit edit-budget))))
        [show-cats set-show-cats!] (react/useState false)
        selected-cat (first (filter #(= (:category/id %) cat-id) categories))]
    (react/useEffect
      (fn []
        (when edit-budget
          (set-cat-id! (second (:budget/category edit-budget)))
          (set-limit! (str (:budget/limit edit-budget))))
        js/undefined)
      #js [edit-budget])
    (rn/modal {:visible visible :animationType "slide" :transparent true}
      (rn/view {:style {:flex 1 :backgroundColor "rgba(0,0,0,0.7)" :justifyContent "flex-end"}}
        (rn/view {:style {:backgroundColor (:bg-card styles/colors)
                          :borderTopLeftRadius 20 :borderTopRightRadius 20
                          :padding (:lg styles/spacing)}}
          (rn/text {:style (merge (:title styles/common) {:marginBottom (:lg styles/spacing)})}
            (if edit-budget "Edit Budget" "Set Budget"))
          (ff/picker-button
            {:label "Category" :value (:category/name selected-cat)
             :placeholder "Select expense category"
             :on-press #(set-show-cats! true)})
          (ff/labeled-amount-input
            {:label "Monthly Limit" :value limit-str :on-change set-limit!
             :currency-symbol (:symbol (settings/currency-by-code currency-code))})
          (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing) :marginTop (:md styles/spacing)}}
            (rn/view {:style {:flex 1}}
              (ff/secondary-button {:title "Cancel" :on-press (fn []
                                                                (set-cat-id! nil)
                                                                (set-limit! "")
                                                                (on-close))}))
            (rn/view {:style {:flex 1}}
              (ff/primary-button
                {:title "Save"
                 :disabled (or (nil? cat-id) (empty? limit-str))
                 :on-press (fn []
                             (let [limit-val (js/parseFloat limit-str)]
                               (when (and (not (js/isNaN limit-val)) (pos? limit-val) cat-id)
                                 (on-save {:category-id cat-id :limit limit-val})
                                 (set-cat-id! nil)
                                 (set-limit! ""))))})))
          (ff/selection-modal
            {:visible show-cats :title "Select Category"
             :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) categories)
             :on-select (fn [item] (set-cat-id! (:id item)) (set-show-cats! false))
             :on-close #(set-show-cats! false)}))))))

(defn budgets-screen [{:keys [navigation]}]
  (let [[data set-data!] (react/useState nil)
        [show-form set-show-form!] (react/useState false)
        [edit-budget set-edit-budget!] (react/useState nil)
        month (d/current-month)
        load-data (fn []
                    (let [categories (filter #(= :expense (:category/type %)) (db/load-categories))
                          cat-map (into {} (map (fn [c] [(:category/id c) c]) categories))
                          budgets (db/load-budgets)
                          month-budgets (filter #(= month (:budget/month %)) budgets)
                          cur (db/get-setting :currency-code)
                          li-spent (let [rows (db/query
                                                "SELECT li.category_id, SUM(li.amount) as total
                                                 FROM line_items li
                                                 JOIN transactions t ON t.id = li.transaction_id
                                                 WHERE t.type = 'expense' AND t.date >= ? AND t.date <= ?
                                                 GROUP BY li.category_id"
                                                (d/month-start month) (d/month-end month))]
                                     (into {} (map (fn [r] [(:category_id r) (:total r)]) rows)))
                          budgeted-cat-ids (set (map #(second (:budget/category %)) month-budgets))
                          budgeted (sort-by
                                     (fn [b]
                                       (let [spent (get li-spent (second (:budget/category b)) 0)
                                             pct (if (pos? (:budget/limit b)) (/ spent (:budget/limit b)) 0)]
                                         (- pct)))
                                     month-budgets)
                          unbudgeted-spending (->> li-spent
                                                   (filter (fn [[cat-id _]] (not (budgeted-cat-ids cat-id))))
                                                   (map (fn [[cat-id amt]]
                                                          {:category-id cat-id
                                                           :category-name (:category/name (get cat-map cat-id))
                                                           :color (:category/color (get cat-map cat-id))
                                                           :spent amt}))
                                                   (sort-by :spent >))]
                      (set-data! {:budgets budgeted :categories categories
                                  :cat-map cat-map :li-spent li-spent
                                  :currency cur :unbudgeted unbudgeted-spending})))]
    (react/useEffect
      (fn []
        (load-data)
        (let [unsub (.addListener navigation "focus" load-data)]
          (fn [] (.remove unsub))))
      #js [])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (rn/scroll-view {:style (:screen styles/common)
                       :contentContainerStyle {:paddingVertical (:md styles/spacing)}}
        (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                          :alignItems "center" :paddingHorizontal (:md styles/spacing)
                          :marginBottom (:md styles/spacing)}}
          (rn/text {:style (:title styles/common)}
            (let [[y m] (str/split month #"-")]
              (str (nth ["" "January" "February" "March" "April" "May" "June"
                         "July" "August" "September" "October" "November" "December"]
                        (js/parseInt m))
                   " " y)))
          (rn/touchable-opacity
            {:style {:backgroundColor (:primary styles/colors) :borderRadius 20
                     :width 40 :height 40 :alignItems "center" :justifyContent "center"}
             :onPress #(do (set-edit-budget! nil) (set-show-form! true))}
            (rn/text {:style {:color (:text styles/colors) :fontSize 24 :fontWeight "700"}} "+")))

        (if (empty? (:budgets data))
          (rn/view {:style {:padding (:xl styles/spacing) :alignItems "center"}}
            (rn/text {:style {:color (:text-muted styles/colors) :fontSize (:md styles/font-sizes)
                              :textAlign "center"}}
              "No budgets set.\nTap + to set a monthly budget."))
          (for [budget (:budgets data)]
            (let [cat-id (second (:budget/category budget))
                  cat    (get (:cat-map data) cat-id)]
              (budget-category-card
                {:key (:budget/id budget)
                 :category-name (:category/name cat)
                 :color (:category/color cat)
                 :spent (get (:li-spent data) cat-id 0)
                 :limit (:budget/limit budget)
                 :currency-code (:currency data)
                 :on-press #(do (set-edit-budget! budget) (set-show-form! true))}))))

        (when (seq (:unbudgeted data))
          (rn/view {:style {:marginTop (:lg styles/spacing)}}
            (rn/text {:style (merge (:subtitle styles/common)
                                    {:paddingHorizontal (:md styles/spacing)
                                     :marginBottom (:sm styles/spacing) :fontWeight "600"})}
              "Unbudgeted Spending")
            (for [item (:unbudgeted data)]
              (rn/view {:key (:category-id item)
                        :style (merge (:card styles/common)
                                      {:flexDirection "row" :justifyContent "space-between"
                                       :alignItems "center"
                                       :marginHorizontal (:md styles/spacing)})}
                (rn/view {:style {:flexDirection "row" :alignItems "center"}}
                  (rn/view {:style {:width 12 :height 12 :borderRadius 6
                                    :backgroundColor (:color item) :marginRight (:sm styles/spacing)}})
                  (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes)}}
                    (:category-name item)))
                (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:md styles/font-sizes)}}
                  (currency/format-amount (:spent item) (:currency data)))))))

        (set-budget-modal
          {:visible show-form
           :categories (:categories data)
           :currency-code (:currency data)
           :edit-budget edit-budget
           :on-close #(set-show-form! false)
           :on-save (fn [{:keys [category-id limit]}]
                      (let [existing (db/query-one
                                       "SELECT id FROM budget_rules WHERE category_id = ? AND month = ?"
                                       category-id month)
                            budget-id (or (:id existing) (id/new-uuid))]
                        (db/save-budget! {:budget/id budget-id
                                          :budget/category [:category/id category-id]
                                          :budget/month month
                                          :budget/limit limit})
                        (set-show-form! false)
                        (load-data)))})))))
