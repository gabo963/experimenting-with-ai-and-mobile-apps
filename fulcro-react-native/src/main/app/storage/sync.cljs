(ns app.storage.sync
  (:require
    [app.storage.sqlite :as db]
    [app.model.category :as cat]
    [app.util.id :as id]
    [com.fulcrologic.fulcro.application :as app]))

(defn seed-default-categories! []
  (let [existing (db/load-categories)]
    (when (empty? existing)
      (doseq [[idx cat-def] (map-indexed vector cat/default-expense-categories)]
        (let [cat-id (id/new-uuid)]
          (db/save-category! {:category/id         cat-id
                              :category/name       (:name cat-def)
                              :category/type       :expense
                              :category/color      (:color cat-def)
                              :category/icon       (:icon cat-def)
                              :category/sort-order idx
                              :category/keywords   (:keywords cat-def)})))
      (doseq [[idx cat-def] (map-indexed vector cat/default-income-categories)]
        (let [cat-id (id/new-uuid)]
          (db/save-category! {:category/id         cat-id
                              :category/name       (:name cat-def)
                              :category/type       :income
                              :category/color      (:color cat-def)
                              :category/icon       (:icon cat-def)
                              :category/sort-order (+ idx 100)
                              :category/keywords   (:keywords cat-def)}))))))

(defn load-all-into-state! [app-atom]
  (let [accounts   (db/load-accounts)
        categories (db/load-categories)
        txns       (db/load-transactions)
        budgets    (db/load-budgets)
        recurring  (db/load-recurring-rules)
        settings   {:settings/currency-code  (db/get-setting :currency-code)
                    :settings/setup-complete (or (db/get-setting :setup-complete) false)
                    :settings/last-launch    (db/get-setting :last-launch)}]
    (swap! (::app/state-atom app-atom)
           (fn [state]
             (let [acct-table  (into {} (map (fn [a] [(:account/id a) a]) accounts))
                   cat-table   (into {} (map (fn [c] [(:category/id c) c]) categories))
                   li-table    (into {} (mapcat (fn [t]
                                                  (map (fn [li] [(:line-item/id li) li])
                                                       (:transaction/line-items t)))
                                                txns))
                   txn-table   (into {} (map (fn [t]
                                               [(:transaction/id t)
                                                (assoc t :transaction/line-items
                                                       (mapv #(vector :line-item/id (:line-item/id %))
                                                             (:transaction/line-items t)))])
                                             txns))
                   budget-table (into {} (map (fn [b] [(:budget/id b) b]) budgets))
                   recur-table  (into {} (map (fn [r] [(:recurring/id r) r]) recurring))
                   expense-cats (vec (sort-by :category/sort-order
                                             (filter #(= :expense (:category/type %)) categories)))
                   income-cats  (vec (sort-by :category/sort-order
                                             (filter #(= :income (:category/type %)) categories)))]
               (merge state
                      {:account/id      acct-table
                       :category/id     cat-table
                       :line-item/id    li-table
                       :transaction/id  txn-table
                       :budget/id       budget-table
                       :recurring/id    recur-table
                       :all-accounts    (mapv #(vector :account/id (:account/id %)) accounts)
                       :all-transactions (mapv #(vector :transaction/id (:transaction/id %)) txns)
                       :all-budgets      (mapv #(vector :budget/id (:budget/id %)) budgets)
                       :all-recurring-rules (mapv #(vector :recurring/id (:recurring/id %)) recurring)
                       :expense-categories (mapv #(vector :category/id (:category/id %)) expense-cats)
                       :income-categories  (mapv #(vector :category/id (:category/id %)) income-cats)
                       :component/id    {:settings settings}}))))))
