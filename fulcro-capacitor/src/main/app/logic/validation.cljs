(ns app.logic.validation)

(def MAX-AMOUNT 99999999999)

(defn validate-amount [cents]
  (cond
    (nil? cents) "Amount is required"
    (<= cents 0) "Amount must be greater than zero"
    (> cents MAX-AMOUNT) "Amount exceeds maximum (999,999,999.99)"
    :else nil))

(defn validate-account-name [name]
  (when (or (nil? name) (empty? (clojure.string/trim (str name))))
    "Account name is required"))

(defn validate-transaction [{:keys [amount account-id category-id type
                                     from-account-id to-account-id]}]
  (cond-> {}
    (validate-amount amount)
    (assoc :amount (validate-amount amount))

    (and (#{:expense :income} type) (nil? account-id))
    (assoc :account "Account is required")

    (and (= :transfer type) (nil? from-account-id))
    (assoc :from-account "From account is required")

    (and (= :transfer type) (nil? to-account-id))
    (assoc :to-account "To account is required")

    (and (= :transfer type) (= from-account-id to-account-id) (some? from-account-id))
    (assoc :to-account "Cannot transfer to same account")

    (and (#{:expense :income} type) (nil? category-id))
    (assoc :category "Category is required")))

(defn validate-split-items [total-cents items]
  (let [item-sum (reduce + 0 (map :amount items))]
    (cond
      (empty? items) "At least one line item is required"
      (not= item-sum total-cents) (str "Line items must sum to total ("
                                       item-sum " vs " total-cents ")")
      (some #(<= (:amount %) 0) items) "Each line item amount must be greater than zero"
      (some #(nil? (:category-id %)) items) "Each line item needs a category"
      :else nil)))

(defn validate-budget [{:keys [category-id monthly-limit]}]
  (cond-> {}
    (nil? category-id) (assoc :category "Category is required")
    (validate-amount monthly-limit) (assoc :monthly-limit (validate-amount monthly-limit))))

(defn validate-recurring-rule [{:keys [amount account-id category-id frequency day-of-recurrence start-date]}]
  (cond-> {}
    (validate-amount amount) (assoc :amount (validate-amount amount))
    (nil? account-id) (assoc :account "Account is required")
    (nil? category-id) (assoc :category "Category is required")
    (nil? frequency) (assoc :frequency "Frequency is required")
    (nil? day-of-recurrence) (assoc :day "Day is required")
    (and (= :monthly frequency) (or (< day-of-recurrence 1) (> day-of-recurrence 31)))
    (assoc :day "Day must be between 1 and 31")
    (and (= :weekly frequency) (or (< day-of-recurrence 1) (> day-of-recurrence 7)))
    (assoc :day "Day must be between 1 (Mon) and 7 (Sun)")
    (nil? start-date) (assoc :start-date "Start date is required")))

(defn check-overdraw [account amount-cents]
  (when account
    (let [balance (:account/balance account)
          new-balance (- balance amount-cents)]
      (cond
        (and (#{:cash :debit-checking :savings} (:account/type account))
             (neg? new-balance))
        {:type :overdraw :amount (Math/abs new-balance)}

        (and (= :credit-card (:account/type account))
             (> (+ balance amount-cents)
                (or (:account/credit-limit account) 0)))
        {:type :over-limit
         :amount (- (+ balance amount-cents)
                    (or (:account/credit-limit account) 0))}

        :else nil))))
