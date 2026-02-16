(ns app.ui.components
  (:require
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]
   [app.logic.currency :as currency]
   [app.logic.date-util :as date]))

(defn format-money [state-map cents & [{:keys [show-sign?]}]]
  (let [cur (or (:settings/currency state-map) "USD")]
    (currency/format-cents cents cur show-sign?)))

(defsc Toast [this {:keys [message type]}]
  {}
  (when message
    (dom/div {:className (str "toast alert-" (name (or type :info)))}
      message)))

(def ui-toast (comp/factory Toast))

(defn modal-overlay [{:keys [on-close]} & children]
  (dom/div {:className "modal-overlay"
            :onClick (fn [e]
                       (when (= (.-target e) (.-currentTarget e))
                         (when on-close (on-close))))}
    (apply dom/div {:className "modal"} children)))

(defn form-group [{:keys [label error]} & children]
  (dom/div {:className "form-group"}
    (when label (dom/label {:className "form-label"} label))
    (apply dom/div {} children)
    (when error (dom/div {:className "form-error"} error))))

(defn amount-display [{:keys [cents currency-code className show-sign?]}]
  (let [cur (or currency-code "USD")]
    (dom/span {:className (or className "")}
      (currency/format-cents cents cur show-sign?))))

(defn empty-state [{:keys [icon text action-label on-action]}]
  (dom/div {:className "empty-state"}
    (dom/div {:className "empty-state-icon"} icon)
    (dom/div {:className "empty-state-text"} text)
    (when on-action
      (dom/button {:className "btn btn-primary btn-sm" :onClick on-action}
        action-label))))

(defn confirm-dialog [{:keys [title message confirm-label cancel-label on-confirm on-cancel danger?]}]
  (modal-overlay {:on-close on-cancel}
    (dom/div {:className "modal-handle"})
    (dom/div {:className "modal-title"} title)
    (dom/p {:className "mb-4"} message)
    (dom/div {:className "flex gap-3"}
      (dom/button {:className "btn btn-secondary" :onClick on-cancel :style {:flex 1}}
        (or cancel-label "Cancel"))
      (dom/button {:className (str "btn " (if danger? "btn-danger" "btn-primary"))
                   :onClick on-confirm :style {:flex 1}}
        (or confirm-label "Confirm")))))

(defn segmented-control [{:keys [options active on-change]}]
  (dom/div {:className "segmented"}
    (map (fn [{:keys [id label]}]
           (dom/button {:key (str id)
                        :className (str "segmented-btn" (when (= id active) " active"))
                        :onClick #(on-change id)}
             label))
         options)))

(defn filter-chips [{:keys [options active on-change]}]
  (dom/div {:className "filter-bar"}
    (map (fn [{:keys [id label]}]
           (dom/div {:key (str id)
                     :className (str "chip" (when (= id active) " active"))
                     :onClick #(on-change id)}
             label))
         options)))

(defn account-type-icon [account-type]
  (case account-type
    :cash "💵"
    :debit-checking "🏦"
    :savings "🐖"
    :credit-card "💳"
    "📦"))

(defn account-type-label [account-type]
  (case account-type
    :cash "Cash"
    :debit-checking "Checking"
    :savings "Savings"
    :credit-card "Credit Card"
    "Unknown"))
