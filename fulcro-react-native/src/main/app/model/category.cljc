(ns app.model.category
  (:require
    [clojure.string :as str]
    [com.fulcrologic.fulcro.components :as comp :refer [defsc]]
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(defsc Category [_ _]
  {:query [:category/id
           :category/name
           :category/type
           :category/color
           :category/icon
           :category/sort-order
           :category/keywords]
   :ident :category/id})

(def default-expense-categories
  [{:name "Housing"        :color "#E74C3C" :icon "home"          :keywords ["housing" "rent" "mortgage"]}
   {:name "Groceries"      :color "#2ECC71" :icon "cart"          :keywords ["groceries" "groc" "food"]}
   {:name "Transport"      :color "#3498DB" :icon "car"           :keywords ["transport" "gas" "uber" "lyft" "transit"]}
   {:name "Dining Out"     :color "#E67E22" :icon "restaurant"    :keywords ["dining" "coffee" "restaurant"]}
   {:name "Entertainment"  :color "#9B59B6" :icon "film"          :keywords ["entertainment" "movies" "concerts"]}
   {:name "Health"         :color "#1ABC9C" :icon "heart"         :keywords ["health" "medical" "pharmacy" "fitness"]}
   {:name "Utilities"      :color "#F39C12" :icon "flash"         :keywords ["utilities" "electricity" "water" "internet" "phone"]}
   {:name "Shopping"       :color "#E91E63" :icon "bag"           :keywords ["shopping" "clothing" "electronics"]}
   {:name "Education"      :color "#00BCD4" :icon "book"          :keywords ["education" "tuition" "books" "courses"]}
   {:name "Subscriptions"  :color "#FF5722" :icon "repeat"        :keywords ["subscriptions" "streaming" "memberships"]}
   {:name "Other"          :color "#95A5A6" :icon "ellipsis"      :keywords ["other" "misc"]}])

(def default-income-categories
  [{:name "Salary"     :color "#27AE60" :icon "briefcase"  :keywords ["salary" "paycheck"]}
   {:name "Freelance"  :color "#2980B9" :icon "code"       :keywords ["freelance" "contract" "gig"]}
   {:name "Gift"       :color "#8E44AD" :icon "gift"       :keywords ["gift"]}
   {:name "Refund"     :color "#16A085" :icon "refresh"    :keywords ["refund" "return" "reimbursement"]}
   {:name "Investment" :color "#D4AC0D" :icon "trending-up" :keywords ["investment" "dividends" "interest"]}
   {:name "Other"      :color "#7F8C8D" :icon "ellipsis"   :keywords ["other"]}])

(defn new-category [{:keys [id name type color icon sort-order keywords]}]
  {:category/id         id
   :category/name       name
   :category/type       type
   :category/color      (or color "#95A5A6")
   :category/icon       (or icon "ellipsis")
   :category/sort-order (or sort-order 999)
   :category/keywords   (or keywords [(str/lower-case name)])})

(defmutation create-category [{:keys [category]}]
  (action [{:keys [state]}]
    (let [cat-type (:category/type category)
          list-key (if (= cat-type :expense) :expense-categories :income-categories)]
      (swap! state assoc-in [:category/id (:category/id category)] category)
      (swap! state update list-key (fnil conj []) [:category/id (:category/id category)]))))

(defmutation rename-category [{:keys [id new-name]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:category/id id :category/name] new-name)))

(defmutation delete-category [{:keys [id replacement-id]}]
  (action [{:keys [state]}]
    (let [cat (get-in @state [:category/id id])
          cat-type (:category/type cat)
          list-key (if (= cat-type :expense) :expense-categories :income-categories)]
      (when replacement-id
        (let [txns (vals (get @state :transaction/id))]
          (doseq [txn txns]
            (let [line-items (:transaction/line-items txn)]
              (doseq [li-ref line-items]
                (let [li (get-in @state li-ref)]
                  (when (= (get-in li [:line-item/category 1]) id)
                    (swap! state assoc-in [(first li-ref) (second li-ref) :line-item/category]
                           [:category/id replacement-id]))))))))
      (swap! state update :category/id dissoc id)
      (swap! state update list-key
             (fn [cats] (vec (remove #(= (second %) id) cats)))))))

(defmutation reorder-categories [{:keys [category-type ordered-ids]}]
  (action [{:keys [state]}]
    (let [list-key (if (= category-type :expense) :expense-categories :income-categories)]
      (swap! state assoc list-key (mapv #(vector :category/id %) ordered-ids))
      (doseq [[idx id] (map-indexed vector ordered-ids)]
        (swap! state assoc-in [:category/id id :category/sort-order] idx)))))
