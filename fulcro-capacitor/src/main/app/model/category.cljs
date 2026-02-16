(ns app.model.category
  (:require
   [com.fulcrologic.fulcro.mutations :refer [defmutation]]
   [com.fulcrologic.fulcro.algorithms.merge :as merge]
   [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
   [com.fulcrologic.fulcro.dom :as dom]))

(def default-expense-categories
  [{:category/id :cat-housing     :category/name "Housing"        :category/type :expense :category/icon "🏠" :category/color "#6366f1" :category/order 0  :category/keywords ["housing" "rent" "mortgage"]}
   {:category/id :cat-groceries   :category/name "Groceries"      :category/type :expense :category/icon "🛒" :category/color "#22c55e" :category/order 1  :category/keywords ["groceries" "grocery" "groc"]}
   {:category/id :cat-transport   :category/name "Transport"      :category/type :expense :category/icon "🚗" :category/color "#3b82f6" :category/order 2  :category/keywords ["transport" "gas" "uber" "transit"]}
   {:category/id :cat-dining      :category/name "Dining Out"     :category/type :expense :category/icon "🍽️" :category/color "#f59e0b" :category/order 3  :category/keywords ["dining" "restaurant" "coffee" "food"]}
   {:category/id :cat-entertain   :category/name "Entertainment"  :category/type :expense :category/icon "🎬" :category/color "#ec4899" :category/order 4  :category/keywords ["entertainment" "movies" "concert"]}
   {:category/id :cat-health      :category/name "Health"         :category/type :expense :category/icon "💊" :category/color "#14b8a6" :category/order 5  :category/keywords ["health" "medical" "pharmacy" "fitness"]}
   {:category/id :cat-utilities   :category/name "Utilities"      :category/type :expense :category/icon "💡" :category/color "#f97316" :category/order 6  :category/keywords ["utilities" "electric" "water" "internet" "phone"]}
   {:category/id :cat-shopping    :category/name "Shopping"       :category/type :expense :category/icon "🛍️" :category/color "#a855f7" :category/order 7  :category/keywords ["shopping" "clothes" "electronics"]}
   {:category/id :cat-education   :category/name "Education"      :category/type :expense :category/icon "📚" :category/color "#0ea5e9" :category/order 8  :category/keywords ["education" "tuition" "books" "courses"]}
   {:category/id :cat-subscriptions :category/name "Subscriptions" :category/type :expense :category/icon "📱" :category/color "#8b5cf6" :category/order 9  :category/keywords ["subscriptions" "streaming" "membership"]}
   {:category/id :cat-other-exp   :category/name "Other"          :category/type :expense :category/icon "📦" :category/color "#6b7280" :category/order 10 :category/keywords ["other"]}])

(def default-income-categories
  [{:category/id :cat-salary     :category/name "Salary"      :category/type :income :category/icon "💰" :category/color "#16a34a" :category/order 0 :category/keywords ["salary" "paycheck"]}
   {:category/id :cat-freelance  :category/name "Freelance"   :category/type :income :category/icon "💻" :category/color "#0891b2" :category/order 1 :category/keywords ["freelance" "contract" "gig"]}
   {:category/id :cat-gift       :category/name "Gift"        :category/type :income :category/icon "🎁" :category/color "#e11d48" :category/order 2 :category/keywords ["gift"]}
   {:category/id :cat-refund     :category/name "Refund"      :category/type :income :category/icon "↩️"  :category/color "#059669" :category/order 3 :category/keywords ["refund" "return" "reimbursement"]}
   {:category/id :cat-investment :category/name "Investment"  :category/type :income :category/icon "📈" :category/color "#7c3aed" :category/order 4 :category/keywords ["investment" "dividend" "interest"]}
   {:category/id :cat-other-inc  :category/name "Other"       :category/type :income :category/icon "📦" :category/color "#6b7280" :category/order 5 :category/keywords ["other"]}])

(def all-default-categories
  (concat default-expense-categories default-income-categories))

(defsc Category [_ _]
  {:query [:category/id :category/name :category/type :category/icon
           :category/color :category/order :category/keywords]
   :ident :category/id})

(defn initial-categories-state []
  (reduce (fn [m cat]
            (assoc m (:category/id cat) cat))
          {} all-default-categories))

(defmutation create-category [{:category/keys [id name type icon color] :as params}]
  (action [{:keys [state]}]
    (let [order (->> (vals (:category/id @state))
                     (filter #(= type (:category/type %)))
                     count)
          cat (merge {:category/id id
                      :category/name name
                      :category/type type
                      :category/icon (or icon "📦")
                      :category/color (or color "#6b7280")
                      :category/order order
                      :category/keywords [(clojure.string/lower-case name)]}
                     (dissoc params :category/order)
                     {:category/order order})]
      (swap! state assoc-in [:category/id id] cat))))

(defmutation rename-category [{:keys [id new-name]}]
  (action [{:keys [state]}]
    (swap! state (fn [s]
                   (-> s
                       (assoc-in [:category/id id :category/name] new-name)
                       (assoc-in [:category/id id :category/keywords]
                                 [(clojure.string/lower-case new-name)]))))))

(defmutation delete-category [{:keys [id replacement-id]}]
  (action [{:keys [state]}]
    (swap! state (fn [s]
                   (let [s (if replacement-id
                             (reduce-kv
                               (fn [s tid tx]
                                 (let [items (:transaction/line-items tx)]
                                   (reduce
                                     (fn [s [_ li-id]]
                                       (if (= [:category/id id]
                                              (get-in s [:line-item/id li-id :line-item/category]))
                                         (assoc-in s [:line-item/id li-id :line-item/category]
                                                   [:category/id replacement-id])
                                         s))
                                     s items)))
                               s (:transaction/id s))
                             s)]
                     (update s :category/id dissoc id))))))

(defmutation reorder-categories [{:keys [category-type ordered-ids]}]
  (action [{:keys [state]}]
    (swap! state (fn [s]
                   (reduce (fn [s [idx id]]
                             (assoc-in s [:category/id id :category/order] idx))
                           s (map-indexed vector ordered-ids))))))

(defn get-categories-by-type [state-map cat-type]
  (->> (vals (:category/id state-map))
       (filter #(= cat-type (:category/type %)))
       (sort-by :category/order)))

(defn match-category [state-map keyword-text]
  (let [kw (clojure.string/lower-case (str keyword-text))
        all-cats (vals (:category/id state-map))
        matches (->> all-cats
                     (filter (fn [cat]
                               (some #(or (= kw %)
                                          (clojure.string/starts-with? % kw)
                                          (clojure.string/starts-with? kw %))
                                     (:category/keywords cat))))
                     (sort-by :category/name))]
    (first matches)))
