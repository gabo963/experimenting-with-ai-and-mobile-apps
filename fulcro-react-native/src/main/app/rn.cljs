(ns app.rn
  (:require
    ["react" :as react]
    ["react-native" :as rn]))

(defn factory [component]
  (fn [props & children]
    (apply react/createElement component (clj->js props) children)))

(def view (factory rn/View))
(def text (factory rn/Text))
(def scroll-view (factory rn/ScrollView))
(def flat-list (factory rn/FlatList))
(def touchable-opacity (factory rn/TouchableOpacity))
(def pressable (factory rn/Pressable))
(def text-input (factory rn/TextInput))
(def modal (factory rn/Modal))
(def switch-rn (factory rn/Switch))
(def activity-indicator (factory rn/ActivityIndicator))
(def image (factory rn/Image))
(def safe-area-view (factory rn/SafeAreaView))
(def status-bar (factory rn/StatusBar))
(def section-list (factory rn/SectionList))
(def alert rn/Alert)

(def stylesheet rn/StyleSheet)

(defn create-styles [styles-map]
  (.create stylesheet (clj->js styles-map)))

(defn as-element
  [component-fn clj-props]
  (react/createElement
    (fn [^js js-props]
      (component-fn (.-__clj js-props)))
    #js {:__clj clj-props}))
