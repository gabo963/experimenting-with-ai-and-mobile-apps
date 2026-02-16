(ns app.logic.currency)

(def currency-data
  {"USD" {:code "USD" :symbol "$"   :position :before :decimal "." :thousands "," :decimals 2}
   "EUR" {:code "EUR" :symbol "\u20AC" :position :after  :decimal "," :thousands "." :decimals 2}
   "GBP" {:code "GBP" :symbol "\u00A3" :position :before :decimal "." :thousands "," :decimals 2}
   "CAD" {:code "CAD" :symbol "$"   :position :before :decimal "." :thousands "," :decimals 2}
   "AUD" {:code "AUD" :symbol "$"   :position :before :decimal "." :thousands "," :decimals 2}
   "JPY" {:code "JPY" :symbol "\u00A5" :position :before :decimal "." :thousands "," :decimals 0}
   "CHF" {:code "CHF" :symbol "CHF" :position :before :decimal "." :thousands "'" :decimals 2}
   "CNY" {:code "CNY" :symbol "\u00A5" :position :before :decimal "." :thousands "," :decimals 2}
   "INR" {:code "INR" :symbol "\u20B9" :position :before :decimal "." :thousands "," :decimals 2}
   "MXN" {:code "MXN" :symbol "$"   :position :before :decimal "." :thousands "," :decimals 2}
   "BRL" {:code "BRL" :symbol "R$"  :position :before :decimal "," :thousands "." :decimals 2}
   "KRW" {:code "KRW" :symbol "\u20A9" :position :before :decimal "." :thousands "," :decimals 0}
   "SEK" {:code "SEK" :symbol "kr"  :position :after  :decimal "," :thousands " " :decimals 2}
   "NOK" {:code "NOK" :symbol "kr"  :position :after  :decimal "," :thousands " " :decimals 2}
   "DKK" {:code "DKK" :symbol "kr"  :position :after  :decimal "," :thousands "." :decimals 2}
   "COP" {:code "COP" :symbol "$"   :position :before :decimal "," :thousands "." :decimals 0}})

(def currency-list (sort (keys currency-data)))

(defn cents->amount [cents currency-code]
  (let [{:keys [decimals]} (get currency-data currency-code {:decimals 2})]
    (if (zero? decimals)
      cents
      (/ cents (Math/pow 10 decimals)))))

(defn amount->cents [amount currency-code]
  (let [{:keys [decimals]} (get currency-data currency-code {:decimals 2})]
    (if (zero? decimals)
      (Math/round amount)
      (Math/round (* amount (Math/pow 10 decimals))))))

(defn format-number [n {:keys [decimal thousands decimals]}]
  (let [sign (if (neg? n) "-" "")
        abs-n (Math/abs n)
        fixed (.toFixed abs-n (or decimals 2))
        [int-part dec-part] (.split fixed ".")
        grouped (->> (reverse int-part)
                     (partition-all 3)
                     (map #(apply str (reverse %)))
                     reverse
                     (interpose (or thousands ","))
                     (apply str))]
    (if (and dec-part (pos? (or decimals 2)))
      (str sign grouped (or decimal ".") dec-part)
      (str sign grouped))))

(defn format-cents
  ([cents currency-code] (format-cents cents currency-code false))
  ([cents currency-code show-sign?]
   (let [{:keys [symbol position] :as cfg} (get currency-data currency-code
                                             {:symbol "$" :position :before :decimal "." :thousands "," :decimals 2})
         amount (cents->amount cents currency-code)
         sign-prefix (when (and show-sign? (pos? cents)) "+")
         formatted (format-number amount cfg)]
     (str sign-prefix
       (if (= position :before)
         (str symbol formatted)
         (str formatted " " symbol))))))

(defn parse-amount-str [s currency-code]
  (let [{:keys [decimal]} (get currency-data currency-code {:decimal "."})
        cleaned (-> s
                    str
                    (.replace (js/RegExp. "[^0-9,.-]" "g") "")
                    (.replace (if (= decimal ",") "." ",") "")
                    (.replace "," "."))]
    (let [n (js/parseFloat cleaned)]
      (when-not (js/isNaN n)
        (amount->cents n currency-code)))))
