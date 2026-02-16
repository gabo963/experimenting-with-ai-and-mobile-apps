(ns app.util.date
  (:require [clojure.string :as str]))

(defn today []
  (let [d (js/Date.)]
    (str (.getFullYear d)
         "-"
         (let [m (inc (.getMonth d))]
           (if (< m 10) (str "0" m) (str m)))
         "-"
         (let [day (.getDate d)]
           (if (< day 10) (str "0" day) (str day))))))

(defn current-month []
  (subs (today) 0 7))

(defn parse-date [date-str]
  (let [[y m d] (map js/parseInt (str/split date-str #"-"))]
    {:year y :month m :day d}))

(defn date-str [year month day]
  (str year
       "-"
       (if (< month 10) (str "0" month) (str month))
       "-"
       (if (< day 10) (str "0" day) (str day))))

(defn month-str [year month]
  (str year "-" (if (< month 10) (str "0" month) (str month))))

(defn days-in-month [year month]
  (let [d (js/Date. year month 0)]
    (.getDate d)))

(defn leap-year? [year]
  (or (and (zero? (mod year 4))
           (not (zero? (mod year 100))))
      (zero? (mod year 400))))

(defn clamp-day [year month day]
  (let [max-day (days-in-month year month)]
    (min day max-day)))

(defn add-months [date-str n]
  (let [{:keys [year month day]} (parse-date date-str)
        total-months (+ (* year 12) (dec month) n)
        new-year     (quot total-months 12)
        new-month    (inc (mod total-months 12))
        new-day      (clamp-day new-year new-month day)]
    (date-str new-year new-month new-day)))

(defn add-weeks [date-str n]
  (let [d (js/Date. date-str)
        ms (* n 7 24 60 60 1000)]
    (.setTime d (+ (.getTime d) ms))
    (date-str (.getFullYear d) (inc (.getMonth d)) (.getDate d))))

(defn date-compare [a b]
  (compare a b))

(defn date-before? [a b]
  (neg? (date-compare a b)))

(defn date-after? [a b]
  (pos? (date-compare a b)))

(defn date-between? [date start end]
  (and (not (date-before? date start))
       (not (date-after? date end))))

(defn month-start [year-month]
  (str year-month "-01"))

(defn month-end [year-month]
  (let [{:keys [year month]} (parse-date (str year-month "-01"))]
    (date-str year month (days-in-month year month))))

(defn day-of-week [date-str]
  (let [d (js/Date. date-str)
        dow (.getDay d)]
    (if (zero? dow) 7 dow)))

(defn format-display-date [date-str]
  (let [d (js/Date. date-str)
        days ["Sun" "Mon" "Tue" "Wed" "Thu" "Fri" "Sat"]
        months ["Jan" "Feb" "Mar" "Apr" "May" "Jun"
                "Jul" "Aug" "Sep" "Oct" "Nov" "Dec"]]
    (str (nth days (.getDay d)) ", "
         (nth months (.getMonth d)) " "
         (.getDate d))))

(defn months-between [start-month end-month]
  (let [start-parts (str/split start-month #"-")
        end-parts   (str/split end-month #"-")
        sy (js/parseInt (first start-parts))
        sm (js/parseInt (second start-parts))
        ey (js/parseInt (first end-parts))
        em (js/parseInt (second end-parts))]
    (loop [y sy m sm result []]
      (let [ms (month-str y m)]
        (if (date-after? (str ms "-01") (str end-month "-28"))
          result
          (recur (if (= m 12) (inc y) y)
                 (if (= m 12) 1 (inc m))
                 (conj result ms)))))))
