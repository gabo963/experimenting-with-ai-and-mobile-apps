(ns app.model.transaction
  (:require
    [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(defsc LineItem [_ _]
  {:query [:line-item/id
           :line-item/amount
           {:line-item/category [:category/id :category/name :category/color :category/icon]}]
   :ident :line-item/id})

(defsc Transaction [_ _]
  {:query [:transaction/id
           :transaction/amount
           :transaction/date
           :transaction/type
           :transaction/note
           :transaction/merchant
           {:transaction/source-account [:account/id :account/name]}
           {:transaction/dest-account [:account/id :account/name]}
           {:transaction/line-items (comp/get-query LineItem)}
           :transaction/recurring-rule-id
           :transaction/created-at]
   :ident :transaction/id})

(defn new-line-item [{:keys [id amount category-id]}]
  {:line-item/id       id
   :line-item/amount   amount
   :line-item/category [:category/id category-id]})

(defn new-transaction [{:keys [id amount date type note merchant
                               source-account-id dest-account-id
                               line-items recurring-rule-id]}]
  (cond-> {:transaction/id         id
           :transaction/amount     amount
           :transaction/date       date
           :transaction/type       type
           :transaction/line-items (mapv #(vector :line-item/id (:line-item/id %)) line-items)
           :transaction/created-at (str (js/Date.))}
    note               (assoc :transaction/note note)
    merchant           (assoc :transaction/merchant merchant)
    source-account-id  (assoc :transaction/source-account [:account/id source-account-id])
    dest-account-id    (assoc :transaction/dest-account [:account/id dest-account-id])
    recurring-rule-id  (assoc :transaction/recurring-rule-id recurring-rule-id)))

(defmutation create-transaction [{:keys [transaction line-items]}]
  (action [{:keys [state]}]
    (doseq [li line-items]
      (swap! state assoc-in [:line-item/id (:line-item/id li)] li))
    (swap! state assoc-in [:transaction/id (:transaction/id transaction)] transaction)
    (swap! state update :all-transactions (fnil conj [])
           [:transaction/id (:transaction/id transaction)])
    (let [txn-type (:transaction/type transaction)
          amount   (:transaction/amount transaction)]
      (case txn-type
        :expense
        (let [acct-ref (:transaction/source-account transaction)]
          (swap! state update-in [(:account/id (first acct-ref)) (second acct-ref) :account/balance] - amount))
        :income
        (let [acct-ref (:transaction/dest-account transaction)]
          (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] + amount))
        :transfer
        (let [from-ref (:transaction/source-account transaction)
              to-ref   (:transaction/dest-account transaction)]
          (swap! state update-in [(first from-ref) (second from-ref) :account/balance] - amount)
          (swap! state update-in [(first to-ref) (second to-ref) :account/balance] + amount))
        nil))))

(defmutation update-transaction [{:keys [id old-transaction updates new-line-items]}]
  (action [{:keys [state]}]
    (let [old-type   (:transaction/type old-transaction)
          old-amount (:transaction/amount old-transaction)
          new-amount (or (:transaction/amount updates) old-amount)]
      (when (= old-type :expense)
        (let [acct-ref (:transaction/source-account old-transaction)]
          (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] + old-amount)))
      (when (= old-type :income)
        (let [acct-ref (:transaction/dest-account old-transaction)]
          (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] - old-amount)))
      (when (= old-type :transfer)
        (let [from-ref (:transaction/source-account old-transaction)
              to-ref   (:transaction/dest-account old-transaction)]
          (swap! state update-in [(first from-ref) (second from-ref) :account/balance] + old-amount)
          (swap! state update-in [(first to-ref) (second to-ref) :account/balance] - old-amount)))
      (swap! state update-in [:transaction/id id] merge updates)
      (when new-line-items
        (doseq [li new-line-items]
          (swap! state assoc-in [:line-item/id (:line-item/id li)] li))
        (swap! state assoc-in [:transaction/id id :transaction/line-items]
               (mapv #(vector :line-item/id (:line-item/id %)) new-line-items)))
      (let [txn      (get-in @state [:transaction/id id])
            txn-type (:transaction/type txn)]
        (case txn-type
          :expense
          (let [acct-ref (:transaction/source-account txn)]
            (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] - new-amount))
          :income
          (let [acct-ref (:transaction/dest-account txn)]
            (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] + new-amount))
          :transfer
          (let [from-ref (:transaction/source-account txn)
                to-ref   (:transaction/dest-account txn)]
            (swap! state update-in [(first from-ref) (second from-ref) :account/balance] - new-amount)
            (swap! state update-in [(first to-ref) (second to-ref) :account/balance] + new-amount))
          nil)))))

(defmutation delete-transaction [{:keys [id]}]
  (action [{:keys [state]}]
    (let [txn      (get-in @state [:transaction/id id])
          txn-type (:transaction/type txn)
          amount   (:transaction/amount txn)]
      (case txn-type
        :expense
        (let [acct-ref (:transaction/source-account txn)]
          (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] + amount))
        :income
        (let [acct-ref (:transaction/dest-account txn)]
          (swap! state update-in [(first acct-ref) (second acct-ref) :account/balance] - amount))
        :transfer
        (let [from-ref (:transaction/source-account txn)
              to-ref   (:transaction/dest-account txn)]
          (swap! state update-in [(first from-ref) (second from-ref) :account/balance] + amount)
          (swap! state update-in [(first to-ref) (second to-ref) :account/balance] - amount))
        nil)
      (let [li-refs (:transaction/line-items txn)]
        (doseq [li-ref li-refs]
          (swap! state update :line-item/id dissoc (second li-ref))))
      (swap! state update :transaction/id dissoc id)
      (swap! state update :all-transactions
             (fn [txns] (vec (remove #(= (second %) id) txns)))))))
