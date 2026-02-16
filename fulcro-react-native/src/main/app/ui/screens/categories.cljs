(ns app.ui.screens.categories
  (:require
    ["react" :as react]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.components.form-fields :as ff]
    [app.util.id :as id]
    [app.storage.sqlite :as db]
    [clojure.string :as str]))

(def color-palette
  ["#E74C3C" "#2ECC71" "#3498DB" "#E67E22" "#9B59B6" "#1ABC9C"
   "#F39C12" "#E91E63" "#00BCD4" "#FF5722" "#795548" "#607D8B"
   "#27AE60" "#2980B9" "#8E44AD" "#D4AC0D" "#16A085" "#7F8C8D"])

(defn- category-row [{:keys [category on-edit on-delete txn-count]}]
  (rn/view {:style {:flexDirection "row" :alignItems "center"
                    :paddingVertical (:md styles/spacing) :paddingHorizontal (:md styles/spacing)
                    :borderBottomWidth 1 :borderBottomColor (:border styles/colors)}}
    (rn/view {:style {:width 32 :height 32 :borderRadius 16
                      :backgroundColor (:category/color category)
                      :alignItems "center" :justifyContent "center"
                      :marginRight (:md styles/spacing)}}
      (rn/text {:style {:color "#FFF" :fontSize 14 :fontWeight "600"}}
        (first (:category/name category))))
    (rn/view {:style {:flex 1}}
      (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes) :fontWeight "500"}}
        (:category/name category))
      (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:xs styles/font-sizes)}}
        (str (name (:category/type category))
             (when (and txn-count (pos? txn-count))
               (str " · " txn-count " transactions")))))
    (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing)}}
      (rn/touchable-opacity {:onPress on-edit}
        (rn/text {:style {:color (:primary styles/colors) :fontSize (:sm styles/font-sizes)}} "Edit"))
      (rn/touchable-opacity {:onPress on-delete}
        (rn/text {:style {:color (:danger styles/colors) :fontSize (:sm styles/font-sizes)}} "Delete")))))

(defn- edit-category-modal [{:keys [visible category categories on-save on-close]}]
  (let [[name-val set-name!] (react/useState (or (:category/name category) ""))
        [color set-color!] (react/useState (or (:category/color category) (first color-palette)))
        [cat-type set-type!] (react/useState (or (:category/type category) :expense))]
    (react/useEffect
      (fn []
        (set-name! (or (:category/name category) ""))
        (set-color! (or (:category/color category) (first color-palette)))
        (set-type! (or (:category/type category) :expense))
        js/undefined)
      #js [category])
    (rn/modal {:visible visible :animationType "slide" :transparent true}
      (rn/view {:style {:flex 1 :backgroundColor "rgba(0,0,0,0.7)" :justifyContent "flex-end"}}
        (rn/view {:style {:backgroundColor (:bg-card styles/colors)
                          :borderTopLeftRadius 20 :borderTopRightRadius 20
                          :padding (:lg styles/spacing)}}
          (rn/text {:style (merge (:title styles/common) {:marginBottom (:lg styles/spacing)})}
            (if category "Edit Category" "New Category"))
          (ff/labeled-input {:label "Name" :value name-val :on-change set-name!
                             :placeholder "Category name"})
          (when-not category
            (ff/segmented-control
              {:options [{:key :expense :label "Expense"} {:key :income :label "Income"}]
               :selected cat-type :on-select set-type!}))
          (rn/text {:style (:label styles/common)} "Color")
          (rn/view {:style {:flexDirection "row" :flexWrap "wrap" :gap (:sm styles/spacing)
                            :marginBottom (:md styles/spacing)}}
            (for [c color-palette]
              (rn/touchable-opacity
                {:key c
                 :style (merge {:width 36 :height 36 :borderRadius 18 :backgroundColor c}
                               (when (= c color) {:borderWidth 3 :borderColor (:text styles/colors)}))
                 :onPress #(set-color! c)})))
          (rn/view {:style {:flexDirection "row" :gap (:sm styles/spacing) :marginTop (:md styles/spacing)}}
            (rn/view {:style {:flex 1}}
              (ff/secondary-button {:title "Cancel" :on-press on-close}))
            (rn/view {:style {:flex 1}}
              (ff/primary-button
                {:title "Save"
                 :disabled (empty? (str/trim name-val))
                 :on-press #(on-save {:name (str/trim name-val) :color color :type cat-type})}))))))))

(defn categories-screen [{:keys [navigation]}]
  (let [[data set-data!] (react/useState nil)
        [show-form set-show-form!] (react/useState false)
        [editing set-editing!] (react/useState nil)
        [show-reassign set-show-reassign!] (react/useState nil)
        load-data (fn []
                    (let [categories (db/load-categories)
                          counts (into {}
                                   (map (fn [r] [(:category_id r) (:cnt r)])
                                        (db/query "SELECT category_id, COUNT(*) as cnt
                                                   FROM line_items GROUP BY category_id")))]
                      (set-data! {:categories categories :counts counts})))]
    (react/useEffect
      (fn []
        (load-data)
        (let [unsub (.addListener navigation "focus" load-data)]
          (fn [] (.remove unsub))))
      #js [])
    (if (nil? data)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)}))
      (rn/view {:style (:screen styles/common)}
        (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                          :alignItems "center" :padding (:md styles/spacing)}}
          (rn/text {:style (:title styles/common)} "Categories")
          (rn/touchable-opacity
            {:style {:backgroundColor (:primary styles/colors) :borderRadius 20
                     :width 40 :height 40 :alignItems "center" :justifyContent "center"}
             :onPress #(do (set-editing! nil) (set-show-form! true))}
            (rn/text {:style {:color (:text styles/colors) :fontSize 24 :fontWeight "700"}} "+")))

        (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:sm styles/font-sizes)
                          :fontWeight "600" :paddingHorizontal (:md styles/spacing)
                          :marginTop (:sm styles/spacing)}}
          "EXPENSE CATEGORIES")
        (for [cat (filter #(= :expense (:category/type %)) (:categories data))]
          (category-row
            {:key (:category/id cat) :category cat
             :txn-count (get (:counts data) (:category/id cat) 0)
             :on-edit #(do (set-editing! cat) (set-show-form! true))
             :on-delete (fn []
                          (let [cnt (get (:counts data) (:category/id cat) 0)]
                            (if (pos? cnt)
                              (set-show-reassign! cat)
                              (.alert rn/alert "Delete Category"
                                      (str "Delete " (:category/name cat) "? This cannot be undone.")
                                      (clj->js [{:text "Cancel" :style "cancel"}
                                                 {:text "Delete" :style "destructive"
                                                  :onPress (fn []
                                                             (db/exec "DELETE FROM budget_rules WHERE category_id = ?"
                                                                      (:category/id cat))
                                                             (db/delete-category! (:category/id cat))
                                                             (load-data))}])))))}))

        (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:sm styles/font-sizes)
                          :fontWeight "600" :paddingHorizontal (:md styles/spacing)
                          :marginTop (:lg styles/spacing)}}
          "INCOME CATEGORIES")
        (for [cat (filter #(= :income (:category/type %)) (:categories data))]
          (category-row
            {:key (:category/id cat) :category cat
             :txn-count (get (:counts data) (:category/id cat) 0)
             :on-edit #(do (set-editing! cat) (set-show-form! true))
             :on-delete (fn []
                          (let [cnt (get (:counts data) (:category/id cat) 0)]
                            (if (pos? cnt)
                              (set-show-reassign! cat)
                              (.alert rn/alert "Delete Category"
                                      (str "Delete " (:category/name cat) "? This cannot be undone.")
                                      (clj->js [{:text "Cancel" :style "cancel"}
                                                 {:text "Delete" :style "destructive"
                                                  :onPress (fn []
                                                             (db/delete-category! (:category/id cat))
                                                             (load-data))}])))))}))

        (edit-category-modal
          {:visible show-form :category editing
           :categories (:categories data)
           :on-close (fn [] (set-show-form! false) (set-editing! nil))
           :on-save (fn [{:keys [name color type]}]
                      (if editing
                        (db/exec "UPDATE categories SET name = ?, color = ? WHERE id = ?"
                                 name color (:category/id editing))
                        (let [cat-id (id/new-uuid)
                              order (count (filter #(= type (:category/type %)) (:categories data)))]
                          (db/save-category!
                            {:category/id cat-id :category/name name :category/type type
                             :category/color color :category/icon "ellipsis"
                             :category/sort-order order
                             :category/keywords [(str/lower-case name)]})))
                      (set-show-form! false)
                      (set-editing! nil)
                      (load-data))})

        (when show-reassign
          (let [cat-to-delete show-reassign
                cnt (get (:counts data) (:category/id cat-to-delete) 0)
                same-type-cats (filter #(and (= (:category/type %) (:category/type cat-to-delete))
                                             (not= (:category/id %) (:category/id cat-to-delete)))
                                       (:categories data))]
            (ff/selection-modal
              {:visible true
               :title (str "Move " cnt " transactions from " (:category/name cat-to-delete) " to:")
               :items (mapv (fn [c] {:id (:category/id c) :label (:category/name c)}) same-type-cats)
               :on-select (fn [item]
                            (db/reassign-category! (:category/id cat-to-delete) (:id item))
                            (db/exec "DELETE FROM budget_rules WHERE category_id = ?"
                                     (:category/id cat-to-delete))
                            (db/delete-category! (:category/id cat-to-delete))
                            (set-show-reassign! nil)
                            (load-data))
               :on-close #(set-show-reassign! nil)})))))))
