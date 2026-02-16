(ns app.model.settings
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]))

(defmutation set-currency [{:keys [currency]}]
  (action [{:keys [state]}]
    (swap! state assoc :settings/currency currency)))

(defmutation complete-setup [_]
  (action [{:keys [state]}]
    (swap! state assoc :settings/setup-complete? true)))

(defmutation set-active-tab [{:keys [tab]}]
  (action [{:keys [state]}]
    (swap! state assoc :ui/active-tab tab)))

(defmutation set-ui-state [{:keys [path value]}]
  (action [{:keys [state]}]
    (swap! state assoc-in path value)))

(defmutation show-toast [{:keys [message type]}]
  (action [{:keys [state]}]
    (let [toast-id (random-uuid)]
      (swap! state assoc :ui/toast {:id toast-id :message message :type (or type :info)})
      (js/setTimeout #(swap! state (fn [s]
                                     (if (= toast-id (get-in s [:ui/toast :id]))
                                       (dissoc s :ui/toast)
                                       s)))
                     3000))))

(defmutation show-modal [{:keys [modal-type modal-props]}]
  (action [{:keys [state]}]
    (swap! state assoc :ui/modal {:type modal-type :props modal-props})))

(defmutation close-modal [_]
  (action [{:keys [state]}]
    (swap! state dissoc :ui/modal)))
