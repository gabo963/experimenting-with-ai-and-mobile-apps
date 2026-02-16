(ns app.storage.sqlite
  (:require
    ["expo-sqlite" :as sqlite]
    [cljs.reader :as reader]))

(defonce ^:private db-ref (atom nil))

(defn get-db []
  (when-not @db-ref
    (reset! db-ref (sqlite/openDatabaseSync "moneybag.db")))
  @db-ref)

(defn exec [sql & params]
  (let [db (get-db)]
    (.runSync db sql (clj->js (vec params)))))

(defn query [sql & params]
  (let [db (get-db)
        result (.getAllSync db sql (clj->js (vec params)))]
    (js->clj result :keywordize-keys true)))

(defn query-one [sql & params]
  (let [db (get-db)
        result (.getFirstSync db sql (clj->js (vec params)))]
    (when result
      (js->clj result :keywordize-keys true))))

(defn init-schema! []
  (let [db (get-db)]
    (.execSync db
      "CREATE TABLE IF NOT EXISTS accounts (
         id TEXT PRIMARY KEY,
         name TEXT NOT NULL,
         type TEXT NOT NULL,
         balance REAL NOT NULL DEFAULT 0,
         credit_limit REAL,
         status TEXT NOT NULL DEFAULT 'active',
         created_at TEXT NOT NULL
       );

       CREATE TABLE IF NOT EXISTS categories (
         id TEXT PRIMARY KEY,
         name TEXT NOT NULL,
         type TEXT NOT NULL,
         color TEXT NOT NULL DEFAULT '#95A5A6',
         icon TEXT NOT NULL DEFAULT 'ellipsis',
         sort_order INTEGER NOT NULL DEFAULT 999,
         keywords TEXT NOT NULL DEFAULT '[]'
       );

       CREATE TABLE IF NOT EXISTS transactions (
         id TEXT PRIMARY KEY,
         amount REAL NOT NULL,
         date TEXT NOT NULL,
         type TEXT NOT NULL,
         note TEXT,
         merchant TEXT,
         source_account_id TEXT,
         dest_account_id TEXT,
         recurring_rule_id TEXT,
         created_at TEXT NOT NULL,
         FOREIGN KEY (source_account_id) REFERENCES accounts(id),
         FOREIGN KEY (dest_account_id) REFERENCES accounts(id)
       );

       CREATE TABLE IF NOT EXISTS line_items (
         id TEXT PRIMARY KEY,
         transaction_id TEXT NOT NULL,
         amount REAL NOT NULL,
         category_id TEXT NOT NULL,
         FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
         FOREIGN KEY (category_id) REFERENCES categories(id)
       );

       CREATE TABLE IF NOT EXISTS budget_rules (
         id TEXT PRIMARY KEY,
         category_id TEXT NOT NULL,
         month TEXT NOT NULL,
         budget_limit REAL NOT NULL,
         FOREIGN KEY (category_id) REFERENCES categories(id),
         UNIQUE(category_id, month)
       );

       CREATE TABLE IF NOT EXISTS recurring_rules (
         id TEXT PRIMARY KEY,
         amount REAL NOT NULL,
         account_id TEXT NOT NULL,
         category_id TEXT NOT NULL,
         merchant TEXT,
         frequency TEXT NOT NULL,
         day INTEGER NOT NULL,
         start_date TEXT NOT NULL,
         end_date TEXT,
         status TEXT NOT NULL DEFAULT 'active',
         last_processed TEXT,
         type TEXT NOT NULL,
         FOREIGN KEY (account_id) REFERENCES accounts(id),
         FOREIGN KEY (category_id) REFERENCES categories(id)
       );

       CREATE TABLE IF NOT EXISTS settings (
         key TEXT PRIMARY KEY,
         value TEXT
       );

       CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
       CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
       CREATE INDEX IF NOT EXISTS idx_transactions_source ON transactions(source_account_id);
       CREATE INDEX IF NOT EXISTS idx_transactions_dest ON transactions(dest_account_id);
       CREATE INDEX IF NOT EXISTS idx_line_items_txn ON line_items(transaction_id);
       CREATE INDEX IF NOT EXISTS idx_line_items_cat ON line_items(category_id);
       CREATE INDEX IF NOT EXISTS idx_budget_month ON budget_rules(month);
       CREATE INDEX IF NOT EXISTS idx_recurring_status ON recurring_rules(status);")))

;; --- Settings ---

(defn get-setting [key]
  (let [row (query-one "SELECT value FROM settings WHERE key = ?" (name key))]
    (when row
      (reader/read-string (:value row)))))

(defn set-setting! [key value]
  (exec "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)"
        (name key) (pr-str value)))

;; --- Accounts ---

(defn save-account! [{:account/keys [id name type balance credit-limit status created-at]}]
  (exec "INSERT OR REPLACE INTO accounts (id, name, type, balance, credit_limit, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
        id name (clojure.core/name type) balance credit-limit (clojure.core/name status) created-at))

(defn load-accounts []
  (let [rows (query "SELECT * FROM accounts")]
    (mapv (fn [row]
            {:account/id           (:id row)
             :account/name         (:name row)
             :account/type         (keyword (:type row))
             :account/balance      (:balance row)
             :account/credit-limit (:credit_limit row)
             :account/status       (keyword (:status row))
             :account/created-at   (:created_at row)})
          rows)))

(defn update-account-balance! [id balance]
  (exec "UPDATE accounts SET balance = ? WHERE id = ?" balance id))

;; --- Categories ---

(defn save-category! [{:category/keys [id name type color icon sort-order keywords]}]
  (exec "INSERT OR REPLACE INTO categories (id, name, type, color, icon, sort_order, keywords)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
        id name (clojure.core/name type) color icon sort-order (pr-str keywords)))

(defn load-categories []
  (let [rows (query "SELECT * FROM categories ORDER BY sort_order")]
    (mapv (fn [row]
            {:category/id         (:id row)
             :category/name       (:name row)
             :category/type       (keyword (:type row))
             :category/color      (:color row)
             :category/icon       (:icon row)
             :category/sort-order (:sort_order row)
             :category/keywords   (reader/read-string (:keywords row))})
          rows)))

(defn delete-category! [id]
  (exec "DELETE FROM categories WHERE id = ?" id))

(defn reassign-category! [old-id new-id]
  (exec "UPDATE line_items SET category_id = ? WHERE category_id = ?" new-id old-id))

;; --- Transactions ---

(defn save-transaction! [{:transaction/keys [id amount date type note merchant
                                              source-account dest-account
                                              recurring-rule-id created-at]}]
  (exec "INSERT OR REPLACE INTO transactions
         (id, amount, date, type, note, merchant, source_account_id, dest_account_id, recurring_rule_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        id amount date (clojure.core/name type) note merchant
        (second source-account) (second dest-account)
        recurring-rule-id created-at))

(defn save-line-item! [transaction-id {:line-item/keys [id amount category]}]
  (exec "INSERT OR REPLACE INTO line_items (id, transaction_id, amount, category_id)
         VALUES (?, ?, ?, ?)"
        id transaction-id amount (second category)))

(defn delete-line-items-for-txn! [transaction-id]
  (exec "DELETE FROM line_items WHERE transaction_id = ?" transaction-id))

(defn load-transactions []
  (let [txn-rows (query "SELECT * FROM transactions ORDER BY date DESC, created_at DESC")
        li-rows  (query "SELECT * FROM line_items")]
    (let [li-by-txn (group-by :transaction_id li-rows)]
      (mapv (fn [row]
              (let [lis (get li-by-txn (:id row) [])]
                (cond->
                  {:transaction/id         (:id row)
                   :transaction/amount     (:amount row)
                   :transaction/date       (:date row)
                   :transaction/type       (keyword (:type row))
                   :transaction/created-at (:created_at row)
                   :transaction/line-items
                   (mapv (fn [li]
                           {:line-item/id       (:id li)
                            :line-item/amount   (:amount li)
                            :line-item/category [:category/id (:category_id li)]})
                         lis)}
                  (:note row)
                  (assoc :transaction/note (:note row))
                  (:merchant row)
                  (assoc :transaction/merchant (:merchant row))
                  (:source_account_id row)
                  (assoc :transaction/source-account [:account/id (:source_account_id row)])
                  (:dest_account_id row)
                  (assoc :transaction/dest-account [:account/id (:dest_account_id row)])
                  (:recurring_rule_id row)
                  (assoc :transaction/recurring-rule-id (:recurring_rule_id row)))))
            txn-rows))))

(defn delete-transaction! [id]
  (exec "DELETE FROM line_items WHERE transaction_id = ?" id)
  (exec "DELETE FROM transactions WHERE id = ?" id))

;; --- Budget Rules ---

(defn save-budget! [{:budget/keys [id category month limit]}]
  (exec "INSERT OR REPLACE INTO budget_rules (id, category_id, month, budget_limit)
         VALUES (?, ?, ?, ?)"
        id (second category) month limit))

(defn load-budgets []
  (let [rows (query "SELECT * FROM budget_rules")]
    (mapv (fn [row]
            {:budget/id       (:id row)
             :budget/category [:category/id (:category_id row)]
             :budget/month    (:month row)
             :budget/limit    (:budget_limit row)})
          rows)))

(defn delete-budget! [id]
  (exec "DELETE FROM budget_rules WHERE id = ?" id))

;; --- Recurring Rules ---

(defn save-recurring-rule! [{:recurring/keys [id amount account category merchant
                                               frequency day start-date end-date
                                               status last-processed type]}]
  (exec "INSERT OR REPLACE INTO recurring_rules
         (id, amount, account_id, category_id, merchant, frequency, day,
          start_date, end_date, status, last_processed, type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        id amount (second account) (second category) merchant
        (clojure.core/name frequency) day start-date end-date
        (clojure.core/name status) last-processed (clojure.core/name type)))

(defn load-recurring-rules []
  (let [rows (query "SELECT * FROM recurring_rules")]
    (mapv (fn [row]
            (cond->
              {:recurring/id         (:id row)
               :recurring/amount     (:amount row)
               :recurring/account    [:account/id (:account_id row)]
               :recurring/category   [:category/id (:category_id row)]
               :recurring/frequency  (keyword (:frequency row))
               :recurring/day        (:day row)
               :recurring/start-date (:start_date row)
               :recurring/status     (keyword (:status row))
               :recurring/type       (keyword (:type row))}
              (:merchant row)    (assoc :recurring/merchant (:merchant row))
              (:end_date row)    (assoc :recurring/end-date (:end_date row))
              (:last_processed row) (assoc :recurring/last-processed (:last_processed row))))
          rows)))

(defn update-recurring-last-processed! [id date]
  (exec "UPDATE recurring_rules SET last_processed = ? WHERE id = ?" date id))
