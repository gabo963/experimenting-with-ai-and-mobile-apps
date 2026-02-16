(ns app.model.transaction
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [app.logic.date-util :as date]))

(defsc LineItem [_ _]
  {:query [:line-item/id :line-item/amount {:line-item/category [:category/id :category/name :category/icon :category/color]}]
   :ident :line-item/id})

(defsc Transaction [_ _]
  {:query [:transaction/id :transaction/amount :transaction/date
           :transaction/type :transaction/note :transaction/merchant
           {:transaction/account [:account/id :account/name]}
           {:transaction/from-account [:account/id :account/name]}
           {:transaction/to-account [:account/id :account/name]}
           {:transaction/line-items (comp/get-query LineItem)}
           :transaction/recurring-rule-id]
   :ident :transaction/id})

(defn- apply-balance-effect [state tx-type amount account-ident from-ident to-ident sign]
  (case tx-type
    :expense
    (update-in state (conj account-ident :account/balance) - (* sign amount))

    :income
    (update-in state (conj account-ident :account/balance) + (* sign amount))

    :transfer
    (-> state
        (update-in (conj from-ident :account/balance) - (* sign amount))
        (update-in (conj to-ident :account/balance) + (* sign amount)))

    state))

(defmutation create-transaction [{:keys [transaction line-items]}]
  (action [{:keys [state]}]
    (let [{:transaction/keys [id amount type account from-account to-account]} transaction
          li-entries (mapv (fn [li]
                            (let [li-id (or (:line-item/id li) (random-uuid))]
                              (assoc li :line-item/id li-id)))
                          line-items)
          li-idents (mapv (fn [li] [:line-item/id (:line-item/id li)]) li-entries)
          tx-record (assoc transaction :transaction/line-items li-idents)]
      (swap! state (fn [s]
                     (let [s (assoc-in s [:transaction/id id] tx-record)
                           s (reduce (fn [s li]
                                       (assoc-in s [:line-item/id (:line-item/id li)] li))
                                     s li-entries)
                           s (apply-balance-effect s type amount account from-account to-account 1)]
                       s))))))

(defmutation update-transaction [{:keys [old-transaction new-transaction new-line-items]}]
  (action [{:keys [state]}]
    (let [{old-type :transaction/type old-amount :transaction/amount
           old-account :transaction/account old-from :transaction/from-account
           old-to :transaction/to-account} old-transaction
          {new-type :transaction/type new-amount :transaction/amount
           new-account :transaction/account new-from :transaction/from-account
           new-to :transaction/to-account
           tx-id :transaction/id} new-transaction
          old-li-idents (get-in @state [:transaction/id tx-id :transaction/line-items])
          new-li-entries (mapv (fn [li]
                                (let [li-id (or (:line-item/id li) (random-uuid))]
                                  (assoc li :line-item/id li-id)))
                              new-line-items)
          new-li-idents (mapv (fn [li] [:line-item/id (:line-item/id li)]) new-li-entries)]
      (swap! state (fn [s]
                     (let [s (apply-balance-effect s old-type old-amount old-account old-from old-to -1)
                           s (reduce (fn [s [_ li-id]] (update s :line-item/id dissoc li-id)) s old-li-idents)
                           s (reduce (fn [s li] (assoc-in s [:line-item/id (:line-item/id li)] li)) s new-li-entries)
                           tx-record (assoc new-transaction :transaction/line-items new-li-idents)
                           s (assoc-in s [:transaction/id tx-id] tx-record)
                           s (apply-balance-effect s new-type new-amount new-account new-from new-to 1)]
                       s))))))

(defmutation delete-transaction [{:keys [id]}]
  (action [{:keys [state]}]
    (let [tx (get-in @state [:transaction/id id])
          {:transaction/keys [type amount account from-account to-account line-items]} tx]
      (swap! state (fn [s]
                     (let [s (apply-balance-effect s type amount account from-account to-account -1)
                           s (reduce (fn [s [_ li-id]] (update s :line-item/id dissoc li-id)) s line-items)
                           s (update s :transaction/id dissoc id)]
                       s))))))

(defn all-transactions [state-map]
  (->> (vals (:transaction/id state-map))
       (sort-by :transaction/date #(compare %2 %1))))

(defn transactions-for-account [state-map account-id]
  (->> (vals (:transaction/id state-map))
       (filter (fn [tx]
                 (or (= [:account/id account-id] (:transaction/account tx))
                     (= [:account/id account-id] (:transaction/from-account tx))
                     (= [:account/id account-id] (:transaction/to-account tx)))))
       (sort-by :transaction/date #(compare %2 %1))))

(defn transactions-in-month [state-map month-str]
  (let [start (date/month-start month-str)
        end (date/month-end month-str)]
    (->> (vals (:transaction/id state-map))
         (filter #(date/date-between? (:transaction/date %) start end)))))

(defn transactions-in-range [state-map start-date end-date]
  (->> (vals (:transaction/id state-map))
       (filter #(date/date-between? (:transaction/date %) start-date end-date))
       (sort-by :transaction/date #(compare %2 %1))))

(defn resolve-line-items [state-map tx]
  (mapv (fn [[_ li-id]]
          (let [li (get-in state-map [:line-item/id li-id])
                cat-ident (:line-item/category li)
                cat (when cat-ident (get-in state-map cat-ident))]
            (assoc li :line-item/category cat)))
        (:transaction/line-items tx)))

(defn resolve-transaction [state-map tx]
  (let [resolve-ref (fn [ref] (when ref (get-in state-map ref)))]
    (-> tx
        (update :transaction/account resolve-ref)
        (update :transaction/from-account resolve-ref)
        (update :transaction/to-account resolve-ref)
        (assoc :transaction/line-items (resolve-line-items state-map tx)))))
