(ns app.model.account
  (:require
    [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(def account-types #{:cash :debit-checking :savings :credit-card})

(defsc Account [_ _]
  {:query [:account/id
           :account/name
           :account/type
           :account/balance
           :account/credit-limit
           :account/status
           :account/created-at]
   :ident :account/id})

(defn new-account [{:keys [id name type balance credit-limit]}]
  {:account/id           id
   :account/name         name
   :account/type         type
   :account/balance      (or balance 0.0)
   :account/credit-limit (when (= type :credit-card) (or credit-limit 0.0))
   :account/status       :active
   :account/created-at   (str (js/Date.))})

(defn credit-card? [account]
  (= (:account/type account) :credit-card))

(defn available-credit [account]
  (when (credit-card? account)
    (- (:account/credit-limit account) (:account/balance account))))

(defn active? [account]
  (= (:account/status account) :active))

(defmutation create-account [{:keys [account]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:account/id (:account/id account)] account)
    (swap! state update :all-accounts (fnil conj []) [:account/id (:account/id account)])))

(defmutation update-account [{:keys [id updates]}]
  (action [{:keys [state]}]
    (swap! state update-in [:account/id id] merge updates)))

(defmutation close-account [{:keys [id]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:account/id id :account/status] :closed)))

(defmutation adjust-balance [{:keys [id amount]}]
  (action [{:keys [state]}]
    (swap! state update-in [:account/id id :account/balance] + amount)))
