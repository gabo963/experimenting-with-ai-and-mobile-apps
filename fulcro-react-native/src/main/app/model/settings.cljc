(ns app.model.settings
  (:require
    [com.fulcrologic.fulcro.mutations :as m :refer [defmutation]]))

(def supported-currencies
  [{:code "USD" :symbol "$"  :name "US Dollar"           :position :before :decimal "." :thousands ","}
   {:code "EUR" :symbol "€"  :name "Euro"                :position :after  :decimal "," :thousands "."}
   {:code "GBP" :symbol "£"  :name "British Pound"       :position :before :decimal "." :thousands ","}
   {:code "CAD" :symbol "$"  :name "Canadian Dollar"     :position :before :decimal "." :thousands ","}
   {:code "AUD" :symbol "$"  :name "Australian Dollar"   :position :before :decimal "." :thousands ","}
   {:code "JPY" :symbol "¥"  :name "Japanese Yen"        :position :before :decimal ""  :thousands "," :no-decimals true}
   {:code "CHF" :symbol "Fr" :name "Swiss Franc"         :position :before :decimal "." :thousands "'"}
   {:code "CNY" :symbol "¥"  :name "Chinese Yuan"        :position :before :decimal "." :thousands ","}
   {:code "INR" :symbol "₹"  :name "Indian Rupee"        :position :before :decimal "." :thousands ","}
   {:code "MXN" :symbol "$"  :name "Mexican Peso"        :position :before :decimal "." :thousands ","}
   {:code "BRL" :symbol "R$" :name "Brazilian Real"       :position :before :decimal "," :thousands "."}
   {:code "KRW" :symbol "₩"  :name "South Korean Won"    :position :before :decimal ""  :thousands "," :no-decimals true}
   {:code "COP" :symbol "$"  :name "Colombian Peso"      :position :before :decimal "," :thousands "."}])

(defn currency-by-code [code]
  (first (filter #(= (:code %) code) supported-currencies)))

(def default-settings
  {:settings/currency-code   nil
   :settings/setup-complete  false
   :settings/last-launch     nil})

(defmutation set-currency [{:keys [code]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:component/id :settings :settings/currency-code] code)))

(defmutation complete-setup [_]
  (action [{:keys [state]}]
    (swap! state assoc-in [:component/id :settings :settings/setup-complete] true)))

(defmutation update-last-launch [{:keys [date]}]
  (action [{:keys [state]}]
    (swap! state assoc-in [:component/id :settings :settings/last-launch] date)))
