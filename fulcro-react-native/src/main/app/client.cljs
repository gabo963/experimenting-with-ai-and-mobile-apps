(ns app.client
  (:require
    ["react" :as react]
    ["expo" :as expo]
    ["expo-status-bar" :refer [StatusBar]]
    ["create-react-class" :as crc]
    [clojure.string :as str]
    [app.rn :as rn]
    [app.ui.styles :as styles]
    [app.ui.navigation :as nav]
    [app.ui.screens.setup :as setup]
    [app.storage.sqlite :as db]
    [app.storage.sync :as sync]
    [app.engine.recurring :as recurring-engine]
    [app.application :refer [SPA]]
    [com.fulcrologic.fulcro.application :as app]))

(defn- recurring-notification [created-entries]
  (when (seq created-entries)
    (let [summary (str "Created " (count created-entries) " recurring transaction"
                       (when (> (count created-entries) 1) "s") ":\n"
                       (str/join "\n"
                         (map (fn [{:keys [rule date amount type]}]
                                (str (or (:recurring/merchant rule)
                                         (name type))
                                     " $" (.toFixed amount 2) " on " date))
                              created-entries)))]
      (.alert rn/alert "Recurring Transactions" summary))))

(defn root []
  (let [[ready? set-ready!] (react/useState false)
        [setup-done? set-setup-done!] (react/useState false)
        status-bar-factory (rn/factory StatusBar)]
    (react/useEffect
      (fn []
        (try
          (js/console.log "[MoneyBag] Initializing DB...")
          (db/init-schema!)
          (sync/seed-default-categories!)
          (let [setup-complete (db/get-setting :setup-complete)]
            (js/console.log "[MoneyBag] Setup complete?" (boolean setup-complete))
            (set-setup-done! (boolean setup-complete))
            (when setup-complete
              (let [created (recurring-engine/process-recurring-rules!)]
                (when (seq created)
                  (js/setTimeout #(recurring-notification created) 500)))))
          (set-ready! true)
          (catch :default e
            (js/console.error "[MoneyBag] Init error:" e)
            (set-ready! true)))
        js/undefined)
      #js [])
    (if (not ready?)
      (rn/view {:style (merge (:screen styles/common) {:alignItems "center" :justifyContent "center"})}
        (rn/activity-indicator {:size "large" :color (:primary styles/colors)})
        (rn/text {:style {:color (:text-secondary styles/colors) :marginTop (:md styles/spacing)}}
          "Loading..."))
      (rn/view {:style {:flex 1 :backgroundColor (:bg styles/colors)}}
        (status-bar-factory {:style "light"})
        (if setup-done?
          (rn/as-element nav/app-navigator {})
          (rn/as-element setup/setup-wizard
            {:on-complete (fn []
                            (sync/seed-default-categories!)
                            (set-setup-done! true))}))))))

;; --- Root component management (PEZ/rn-rf-shadow pattern) ---

(defonce root-ref (atom nil))
(defonce root-component-ref (atom nil))

(defn render-root [body]
  (let [first-call? (nil? @root-ref)]
    (reset! root-ref body)
    (if-not first-call?
      (when-let [comp @root-component-ref]
        (js/console.log "[MoneyBag] Hot reload: forceUpdate")
        (.forceUpdate ^js comp))
      (let [Root (crc
                   #js {:componentDidMount
                        (fn []
                          (this-as this
                            (js/console.log "[MoneyBag] Root component mounted")
                            (reset! root-component-ref this)))
                        :componentWillUnmount
                        (fn []
                          (reset! root-component-ref nil))
                        :render
                        (fn []
                          (let [b @root-ref]
                            (if (fn? b) (b) b)))})]
        (js/console.log "[MoneyBag] Registering root component with Expo...")
        (expo/registerRootComponent Root)))))

(defn ^:export start
  {:dev/after-load true}
  []
  (js/console.log "[MoneyBag] start called")
  (render-root (fn [] (react/createElement root))))

(defn ^:export init []
  (js/console.log "[MoneyBag] init called")
  (start))
