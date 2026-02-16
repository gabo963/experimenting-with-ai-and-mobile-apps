(ns app.util.currency
  (:require [clojure.string :as str]
            [app.model.settings :as settings]))

(defn format-amount [amount currency-code]
  (let [currency   (settings/currency-by-code currency-code)
        no-dec?    (:no-decimals currency)
        decimal    (or (:decimal currency) ".")
        thousands  (or (:thousands currency) ",")
        symbol     (or (:symbol currency) "$")
        position   (or (:position currency) :before)
        abs-amount (abs amount)
        formatted  (if no-dec?
                     (str (long abs-amount))
                     (let [int-part  (long (Math/floor abs-amount))
                           dec-part  (Math/round (* 100 (- abs-amount int-part)))
                           int-str   (str int-part)
                           grouped   (loop [s int-str
                                            result ""]
                                       (if (<= (count s) 3)
                                         (str s result)
                                         (recur (subs s 0 (- (count s) 3))
                                                (str thousands (subs s (- (count s) 3)) result))))
                           dec-str   (if (< dec-part 10)
                                       (str "0" dec-part)
                                       (str dec-part))]
                       (str grouped decimal dec-str)))
        sign       (if (neg? amount) "-" "")
        with-sign  (str sign formatted)]
    (if (= position :before)
      (str sign symbol (str/replace with-sign sign ""))
      (str with-sign " " symbol))))

(defn parse-amount-str [s]
  (let [cleaned (str/replace s #"[^0-9.,]" "")
        normalized (-> cleaned
                       (str/replace #"," ".")
                       (str/replace #"\.(?=.*\.)" ""))]
    (when (seq normalized)
      (let [n (js/parseFloat normalized)]
        (when-not (js/isNaN n)
          (Math/round (* n 100)))))))

(defn cents->amount [cents]
  (/ cents 100.0))

(defn amount->cents [amount]
  (Math/round (* amount 100)))
