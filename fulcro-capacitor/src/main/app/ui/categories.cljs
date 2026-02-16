(ns app.ui.categories
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [com.fulcrologic.fulcro.mutations :as m]
   [app.model.category :as cat]
   [app.model.settings :as settings]
   [app.ui.components :as ui]
   [clojure.string :as str]))

(def available-colors
  ["#6366f1" "#22c55e" "#3b82f6" "#f59e0b" "#ec4899"
   "#14b8a6" "#f97316" "#a855f7" "#0ea5e9" "#8b5cf6"
   "#e11d48" "#059669" "#dc2626" "#7c3aed" "#0891b2"
   "#ca8a04" "#16a34a" "#6b7280" "#334155" "#991b1b"])

(def available-icons
  ["🏠" "🛒" "🚗" "🍽️" "🎬" "💊" "💡" "🛍️" "📚" "📱"
   "💰" "💻" "🎁" "↩️" "📈" "📦" "🎮" "✈️" "🐕" "👶"
   "💇" "🔧" "🎵" "⚽" "🌿" "💍" "🎓" "🏋️" "☕" "🍺"])

(defsc CategoriesScreen [this {:keys [ui/cat-view]}]
  {:query [:ui/cat-view]
   :ident (fn [] [:component/id :categories-screen])
   :initial-state {:ui/cat-view {:tab :expense :editing? false :creating? false
                                  :deleting? false :edit-data {}}}}
  (let [state-map (comp/component->state-map this)
        view (merge {:tab :expense} cat-view)
        tab (:tab view)
        cats (cat/get-categories-by-type state-map tab)
        update-view! (fn [k v] (m/set-value! this :ui/cat-view (assoc view k v)))
        update-edit! (fn [k v] (update-view! :edit-data (assoc (:edit-data view) k v)))

        tx-count-for-cat (fn [cat-id]
                           (->> (vals (:line-item/id state-map))
                                (filter #(= [:category/id cat-id] (:line-item/category %)))
                                count))]

    (dom/div {:className "screen"}
      (dom/h1 {:className "screen-header"} "Categories")

      (ui/segmented-control
        {:options [{:id :expense :label "Expense"} {:id :income :label "Income"}]
         :active tab
         :on-change #(update-view! :tab %)})

      (dom/div {:className "card"}
        (map (fn [c]
               (let [count (tx-count-for-cat (:category/id c))]
                 (dom/div {:key (str (:category/id c)) :className "category-row"}
                   (dom/div {:className "category-icon-badge"
                             :style {:background (:category/color c) :color "white"}}
                     (:category/icon c))
                   (dom/div {:className "category-name"} (:category/name c))
                   (when (pos? count)
                     (dom/span {:className "category-count"} (str count " txns")))
                   (dom/div {:style {:display "flex" :gap "6px"}}
                     (dom/button {:className "btn btn-icon btn-outline btn-sm"
                                  :onClick #(do
                                              (update-view! :editing? true)
                                              (update-view! :edit-data
                                                {:id (:category/id c)
                                                 :name (:category/name c)
                                                 :icon (:category/icon c)
                                                 :color (:category/color c)}))}
                       "✏️")
                     (dom/button {:className "btn btn-icon btn-outline btn-sm"
                                  :style {:color "var(--danger)"}
                                  :onClick #(if (pos? count)
                                              (do (update-view! :deleting? true)
                                                  (update-view! :edit-data
                                                    {:id (:category/id c)
                                                     :name (:category/name c)
                                                     :count count
                                                     :replacement-id nil}))
                                              (do (update-view! :confirm-delete true)
                                                  (update-view! :edit-data
                                                    {:id (:category/id c)
                                                     :name (:category/name c)
                                                     :count 0})))}
                       "🗑")))))
             cats))

      (when (:confirm-delete view)
        (let [edit (:edit-data view)]
          (ui/confirm-dialog
            {:title "Delete Category"
             :message (str "Delete \"" (:name edit) "\"? This cannot be undone.")
             :confirm-label "Delete"
             :danger? true
             :on-confirm (fn []
                           (comp/transact! this
                             [(cat/delete-category {:id (:id edit)})
                              (settings/show-toast {:message "Category deleted"})])
                           (update-view! :confirm-delete false))
             :on-cancel #(update-view! :confirm-delete false)})))

      (when (:deleting? view)
        (let [edit (:edit-data view)
              replacements (remove #(= (:category/id %) (:id edit)) cats)]
          (ui/modal-overlay {:on-close #(update-view! :deleting? false)}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "Reassign Transactions")
            (dom/div {:className "alert alert-warning mb-4"}
              (str "\"" (:name edit) "\" is used by " (:count edit) " transactions. "
                   "Choose a replacement category."))
            (ui/form-group {:label "Move transactions to:"}
              (dom/select {:className "form-select"
                           :value (or (str (:replacement-id edit)) "")
                           :onChange #(update-edit! :replacement-id
                                       (let [v (.. % -target -value)]
                                         (when (seq v) (keyword v))))}
                (dom/option {:value ""} "Select category...")
                (map (fn [c]
                       (dom/option {:key (str (:category/id c)) :value (str (:category/id c))}
                         (str (:category/icon c) " " (:category/name c))))
                     replacements)))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(update-view! :deleting? false)}
                "Cancel")
              (dom/button {:className "btn btn-danger" :style {:flex 1}
                           :disabled (nil? (:replacement-id edit))
                           :onClick (fn []
                                      (comp/transact! this
                                        [(cat/delete-category
                                           {:id (:id edit)
                                            :replacement-id (:replacement-id edit)})
                                         (settings/show-toast {:message "Category deleted and transactions reassigned"})])
                                      (update-view! :deleting? false))}
                "Delete & Reassign")))))

      (when (:editing? view)
        (let [edit (:edit-data view)]
          (ui/modal-overlay {:on-close #(update-view! :editing? false)}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "Edit Category")
            (ui/form-group {:label "Name"}
              (dom/input {:className "form-input" :type "text"
                          :value (or (:name edit) "")
                          :onChange #(update-edit! :name (.. % -target -value))}))
            (ui/form-group {:label "Icon"}
              (dom/div {:style {:display "flex" :flex-wrap "wrap" :gap "8px"}}
                (map (fn [icon]
                       (dom/div {:key icon
                                 :style {:width "40px" :height "40px" :display "flex"
                                         :alignItems "center" :justifyContent "center"
                                         :fontSize "20px" :cursor "pointer"
                                         :borderRadius "8px"
                                         :border (if (= icon (:icon edit))
                                                   "2px solid var(--primary)" "2px solid transparent")
                                         :background (if (= icon (:icon edit))
                                                       "var(--primary-light)" "var(--gray-50)")}
                                 :onClick #(update-edit! :icon icon)}
                         icon))
                     available-icons)))
            (ui/form-group {:label "Color"}
              (dom/div {:className "color-grid"}
                (map (fn [color]
                       (dom/div {:key color
                                 :className (str "color-swatch"
                                                 (when (= color (:color edit)) " selected"))
                                 :style {:background color}
                                 :onClick #(update-edit! :color color)}))
                     available-colors)))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(update-view! :editing? false)}
                "Cancel")
              (dom/button {:className "btn btn-primary" :style {:flex 1}
                           :onClick (fn []
                                      (comp/transact! this
                                        [(cat/rename-category {:id (:id edit) :new-name (:name edit)})
                                         (settings/show-toast {:message "Category updated"})])
                                      (update-view! :editing? false))}
                "Save")))))

      (when (:creating? view)
        (let [edit (:edit-data view)]
          (ui/modal-overlay {:on-close #(update-view! :creating? false)}
            (dom/div {:className "modal-handle"})
            (dom/div {:className "modal-title"} "New Category")
            (ui/form-group {:label "Name"}
              (dom/input {:className "form-input" :type "text"
                          :placeholder "Category name"
                          :value (or (:name edit) "")
                          :onChange #(update-edit! :name (.. % -target -value))}))
            (ui/form-group {:label "Icon"}
              (dom/div {:style {:display "flex" :flex-wrap "wrap" :gap "8px"}}
                (map (fn [icon]
                       (dom/div {:key icon
                                 :style {:width "40px" :height "40px" :display "flex"
                                         :alignItems "center" :justifyContent "center"
                                         :fontSize "20px" :cursor "pointer" :borderRadius "8px"
                                         :border (if (= icon (:icon edit))
                                                   "2px solid var(--primary)" "2px solid transparent")
                                         :background (if (= icon (:icon edit))
                                                       "var(--primary-light)" "var(--gray-50)")}
                                 :onClick #(update-edit! :icon icon)}
                         icon))
                     available-icons)))
            (ui/form-group {:label "Color"}
              (dom/div {:className "color-grid"}
                (map (fn [color]
                       (dom/div {:key color
                                 :className (str "color-swatch"
                                                 (when (= color (:color edit)) " selected"))
                                 :style {:background color}
                                 :onClick #(update-edit! :color color)}))
                     available-colors)))
            (dom/div {:className "flex gap-3 mt-4"}
              (dom/button {:className "btn btn-secondary" :style {:flex 1}
                           :onClick #(update-view! :creating? false)}
                "Cancel")
              (dom/button {:className "btn btn-primary" :style {:flex 1}
                           :disabled (empty? (:name edit))
                           :onClick (fn []
                                      (comp/transact! this
                                        [(cat/create-category
                                           {:category/id (keyword (str "cat-" (random-uuid)))
                                            :category/name (:name edit)
                                            :category/type tab
                                            :category/icon (or (:icon edit) "📦")
                                            :category/color (or (:color edit) "#6b7280")})
                                         (settings/show-toast {:message "Category created"})])
                                      (update-view! :creating? false)
                                      (update-view! :edit-data {}))}
                "Create")))))

      (dom/button {:className "btn btn-primary mt-4"
                   :onClick #(do (update-view! :creating? true)
                                 (update-view! :edit-data {}))}
        "New Category"))))

(def ui-categories-screen (comp/factory CategoriesScreen))
