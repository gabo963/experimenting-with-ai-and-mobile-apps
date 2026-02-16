(ns app.model.account
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]))

(defsc Account [_ _]
  {:query [:account/id :account/name :account/type :account/balance
           :account/credit-limit :account/status]
   :ident :account/id})

(def account-type-icons
  {:cash "💵" :debit-checking "🏦" :savings "🐖" :credit-card "💳"})

(def account-type-labels
  {:cash "Cash" :debit-checking "Checking" :savings "Savings" :credit-card "Credit Card"})

(defmutation create-account [{:account/keys [id name type balance credit-limit]}]
  (action [{:keys [state]}]
    (let [acct {:account/id id
                :account/name name
                :account/type type
                :account/balance (or balance 0)
                :account/credit-limit (when (= type :credit-card) (or credit-limit 0))
                :account/status :active}]
      (swap! state assoc-in [:account/id id] acct))))

(defmutation update-account [{:keys [id name credit-limit]}]
  (action [{:keys [state]}]
    (swap! state (fn [s]
                   (cond-> s
                     name (assoc-in [:account/id id :account/name] name)
                     credit-limit (assoc-in [:account/id id :account/credit-limit] credit-limit))))))

(defmutation close-account [{:keys [id]}]
  (action [{:keys [state]}]
    (let [active-count (->> (vals (:account/id @state))
                            (filter #(= :active (:account/status %)))
                            count)]
      (when (> active-count 1)
        (swap! state assoc-in [:account/id id :account/status] :closed)))))

(defmutation adjust-balance [{:keys [id amount-delta]}]
  (action [{:keys [state]}]
    (swap! state update-in [:account/id id :account/balance] + amount-delta)))

(defn active-accounts [state-map]
  (->> (vals (:account/id state-map))
       (filter #(= :active (:account/status %)))
       (sort-by :account/name)))

(defn all-accounts [state-map]
  (->> (vals (:account/id state-map))
       (sort-by :account/name)))

(defn net-worth [state-map]
  (->> (vals (:account/id state-map))
       (filter #(= :active (:account/status %)))
       (reduce (fn [total acct]
                 (if (= :credit-card (:account/type acct))
                   (- total (:account/balance acct))
                   (+ total (:account/balance acct))))
               0)))

(defn available-credit [account]
  (when (= :credit-card (:account/type account))
    (- (or (:account/credit-limit account) 0)
       (or (:account/balance account) 0))))
