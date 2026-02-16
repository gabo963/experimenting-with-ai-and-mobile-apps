(ns app.util.shorthand
  (:require [clojure.string :as str]))

(defn- extract-amount [text]
  (let [pattern #"[$€£¥₹₩]?\s*(\d+(?:[.,]\d{1,2})?)"
        match (re-find pattern text)]
    (when match
      (let [raw (second match)
            normalized (str/replace raw "," ".")]
        (js/parseFloat normalized)))))

(defn- remove-amount-token [text]
  (str/trim (str/replace text #"[$€£¥₹₩]?\s*\d+(?:[.,]\d{1,2})?" "" 1)))

(defn- find-category-match [token categories]
  (let [lower-token (str/lower-case token)]
    (->> categories
         (filter (fn [cat]
                   (some #(str/starts-with? % lower-token)
                         (map str/lower-case (:category/keywords cat)))))
         (sort-by :category/sort-order)
         first)))

(defn- find-account-match [token accounts]
  (let [lower-token (str/lower-case token)]
    (first (filter #(str/starts-with?
                      (str/lower-case (:account/name %))
                      lower-token)
                   accounts))))

(defn parse-shorthand [text categories accounts merchant-history]
  (when (and text (seq (str/trim text)))
    (let [text         (str/trim text)
          amount       (extract-amount text)
          remaining    (remove-amount-token text)
          tokens       (str/split remaining #"\s+")
          at-idx       (some #(when (= "at" (str/lower-case (second %))) (first %))
                             (map-indexed vector tokens))
          from-idx     (some #(when (= "from" (str/lower-case (second %))) (first %))
                              (map-indexed vector tokens))
          merchant     (when at-idx
                         (str/join " " (subvec (vec tokens) (inc at-idx)
                                               (or from-idx (count tokens)))))
          account-name (when from-idx
                         (str/join " " (subvec (vec tokens) (inc from-idx))))
          cat-tokens   (cond
                         (and at-idx from-idx) (subvec (vec tokens) 0 at-idx)
                         at-idx                (subvec (vec tokens) 0 at-idx)
                         from-idx              (subvec (vec tokens) 0 from-idx)
                         :else                 tokens)
          cat-text     (str/join " " cat-tokens)
          matched-cat  (when (seq cat-text) (find-category-match cat-text categories))
          matched-acct (when account-name (find-account-match account-name accounts))
          known-merchant (when (and (not matched-cat) (seq cat-text))
                           (first (filter #(str/starts-with?
                                             (str/lower-case %)
                                             (str/lower-case cat-text))
                                          merchant-history)))]
      (cond-> {:amount amount}
        matched-cat    (assoc :category-id (:category/id matched-cat))
        merchant       (assoc :merchant merchant)
        known-merchant (assoc :merchant known-merchant)
        matched-acct   (assoc :account-id (:account/id matched-acct))
        (and (not matched-cat) (not known-merchant) (seq cat-text))
        (assoc :note cat-text)))))
