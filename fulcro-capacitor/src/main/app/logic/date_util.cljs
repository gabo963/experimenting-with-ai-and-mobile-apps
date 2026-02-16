(ns app.logic.date-util)

(defn today []
  (let [d (js/Date.)]
    (str (.getFullYear d)
         "-"
         (.padStart (str (inc (.getMonth d))) 2 "0")
         "-"
         (.padStart (str (.getDate d)) 2 "0"))))

(defn current-month []
  (let [d (js/Date.)]
    (str (.getFullYear d)
         "-"
         (.padStart (str (inc (.getMonth d))) 2 "0"))))

(defn parse-date [date-str]
  (when date-str
    (let [[y m d] (map js/parseInt (.split date-str "-"))]
      {:year y :month m :day d})))

(defn date->js [date-str]
  (when date-str
    (let [{:keys [year month day]} (parse-date date-str)]
      (js/Date. year (dec month) day))))

(defn js->date [js-date]
  (str (.getFullYear js-date)
       "-"
       (.padStart (str (inc (.getMonth js-date))) 2 "0")
       "-"
       (.padStart (str (.getDate js-date)) 2 "0")))

(defn date->month [date-str]
  (when date-str
    (subs date-str 0 7)))

(defn format-display-date [date-str]
  (when date-str
    (let [d (date->js date-str)
          days ["Sun" "Mon" "Tue" "Wed" "Thu" "Fri" "Sat"]
          months ["Jan" "Feb" "Mar" "Apr" "May" "Jun"
                  "Jul" "Aug" "Sep" "Oct" "Nov" "Dec"]]
      (str (nth days (.getDay d))
           ", "
           (nth months (.getMonth d))
           " "
           (.getDate d)))))

(defn days-in-month [year month]
  (.getDate (js/Date. year month 0)))

(defn clamp-day [year month day]
  (min day (days-in-month year month)))

(defn add-days [date-str n]
  (let [d (date->js date-str)]
    (.setDate d (+ (.getDate d) n))
    (js->date d)))

(defn add-months [date-str n]
  (let [{:keys [year month day]} (parse-date date-str)
        total-months (+ (* year 12) (dec month) n)
        new-year (quot total-months 12)
        new-month (inc (mod total-months 12))
        new-day (clamp-day new-year new-month day)]
    (str new-year
         "-"
         (.padStart (str new-month) 2 "0")
         "-"
         (.padStart (str new-day) 2 "0"))))

(defn date-before? [a b]
  (neg? (.localeCompare a b)))

(defn date-after? [a b]
  (pos? (.localeCompare a b)))

(defn date-between? [date start end]
  (and (or (nil? start) (not (date-before? date start)))
       (or (nil? end) (not (date-after? date end)))))

(defn month-start [month-str]
  (str month-str "-01"))

(defn month-end [month-str]
  (let [{:keys [year month]} (parse-date (str month-str "-01"))]
    (str month-str
         "-"
         (.padStart (str (days-in-month year month)) 2 "0"))))

(defn months-between [start-month end-month]
  (let [s (parse-date (str start-month "-01"))
        e (parse-date (str end-month "-01"))
        start-total (+ (* (:year s) 12) (:month s))
        end-total (+ (* (:year e) 12) (:month e))]
    (- end-total start-total)))

(defn month-seq [start-month n]
  (let [{:keys [year month]} (parse-date (str start-month "-01"))]
    (for [i (range n)
          :let [total (+ (* year 12) (dec month) i)
                y (quot total 12)
                m (inc (mod total 12))]]
      (str y "-" (.padStart (str m) 2 "0")))))
