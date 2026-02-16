(ns app.logic.persistence
  (:require
   [com.fulcrologic.fulcro.application :as app]
   [com.fulcrologic.fulcro.algorithms.transit :as transit]
   [cljs.core.async :refer [go]]
   [cljs.core.async.interop :refer-macros [<p!]]))

(def STORAGE-KEY "money-minder-state")

(defn serialize-state [state-map]
  (transit/transit-clj->str state-map))

(defn deserialize-state [s]
  (when (and s (not= s ""))
    (try
      (transit/transit-str->clj s)
      (catch :default _e nil))))

(defn save-state! [app]
  (let [state @(::app/state-atom app)
        serialized (serialize-state state)]
    (try
      (.setItem js/localStorage STORAGE-KEY serialized)
      (catch :default _e nil))))

(defn restore-state! [app on-complete]
  (try
    (let [raw (.getItem js/localStorage STORAGE-KEY)]
      (when-let [state (deserialize-state raw)]
        (when (:settings/setup-complete? state)
          (reset! (::app/state-atom app) state)))
      (when on-complete (on-complete)))
    (catch :default _e
      (when on-complete (on-complete)))))

(defonce ^:private save-debounce-timer (atom nil))

(defn setup-auto-save! [app]
  (add-watch (::app/state-atom app) ::auto-save
    (fn [_ _ old-state new-state]
      (when (not= old-state new-state)
        (when-let [t @save-debounce-timer]
          (js/clearTimeout t))
        (reset! save-debounce-timer
          (js/setTimeout #(save-state! app) 500))))))
