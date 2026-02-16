(ns app.logic.shorthand
  (:require
   [clojure.string :as str]
   [app.model.category :as cat]))

(defn extract-amount [text]
  (let [patterns [#"[\$€£¥₹₩]?\s*(\d+[.,]?\d*)"
                  #"(\d+[.,]?\d*)\s*[\$€£¥₹₩]?"]]
    (some (fn [pat]
            (when-let [m (re-find pat text)]
              (let [raw (if (string? m) m (second m))
                    cleaned (-> raw (str/replace "," ".") (str/trim))
                    n (js/parseFloat cleaned)]
                (when-not (js/isNaN n) n))))
          patterns)))

(defn remove-amount-token [text]
  (-> text
      (str/replace #"[\$€£¥₹₩]?\s*\d+[.,]?\d*\s*[\$€£¥₹₩]?" " ")
      str/trim
      (str/replace #"\s+" " ")))

(defn extract-prepositions [text]
  (let [at-match (re-find #"(?i)\bat\s+(.+?)(?:\s+from\s+|\s*$)" text)
        from-match (re-find #"(?i)\bfrom\s+(.+?)(?:\s+at\s+|\s*$)" text)]
    {:merchant (when at-match (str/trim (second at-match)))
     :account-hint (when from-match (str/trim (second from-match)))
     :remaining (-> text
                    (str/replace #"(?i)\bat\s+.+?(?=\s+from\s+|\s*$)" "")
                    (str/replace #"(?i)\bfrom\s+.+?(?=\s+at\s+|\s*$)" "")
                    str/trim)}))

(defn match-account [state-map hint]
  (when hint
    (let [hint-lower (str/lower-case hint)
          accounts (->> (vals (:account/id state-map))
                        (filter #(= :active (:account/status %))))]
      (->> accounts
           (filter #(str/starts-with?
                      (str/lower-case (:account/name %))
                      hint-lower))
           first))))

(defn find-merchant-category [state-map merchant]
  (when merchant
    (let [merchant-lower (str/lower-case merchant)]
      (->> (vals (:transaction/id state-map))
           (filter #(= :expense (:transaction/type %)))
           (filter #(when-let [m (:transaction/merchant %)]
                      (= merchant-lower (str/lower-case m))))
           (mapcat (fn [tx]
                     (map (fn [[_ li-id]]
                            (get-in state-map [:line-item/id li-id :line-item/category]))
                          (:transaction/line-items tx))))
           (remove nil?)
           frequencies
           (sort-by val >)
           ffirst
           (fn [cat-ident]
             (when cat-ident
               (get-in state-map cat-ident)))))))

(defn parse-shorthand [state-map text]
  (let [text (str/trim (str text))
        amount (extract-amount text)
        without-amount (remove-amount-token text)
        {:keys [merchant account-hint remaining]} (extract-prepositions without-amount)
        category-text (when (seq remaining) remaining)
        matched-cat (when category-text (cat/match-category state-map category-text))
        matched-account (match-account state-map account-hint)
        merchant-cat (when (and (not matched-cat) (or merchant category-text))
                       (find-merchant-category state-map (or merchant category-text)))
        final-merchant (or merchant
                          (when (and (not matched-cat) category-text) category-text))
        note (when (and (not matched-cat) (not merchant) (not merchant-cat) (seq remaining))
               remaining)]
    (cond-> {}
      amount (assoc :amount amount)
      matched-cat (assoc :category matched-cat)
      (and (not matched-cat) merchant-cat) (assoc :category merchant-cat)
      final-merchant (assoc :merchant final-merchant)
      matched-account (assoc :account matched-account)
      note (assoc :note note)
      (not matched-cat) (assoc :needs-category? true))))
