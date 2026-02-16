(ns app.client
  (:require
   [app.application :refer [app]]
   [app.ui.root :as root]
   [app.logic.persistence :as persistence]
   [app.logic.recurring :as recurring]
   [com.fulcrologic.fulcro.application :as fapp]
   [com.fulcrologic.fulcro.routing.dynamic-routing :as dr]))

(defn ^:export init []
  (persistence/restore-state! app
    (fn []
      (fapp/mount! app root/Root "app" {:initialize-state? true})
      (dr/initialize! app)
      (persistence/setup-auto-save! app)
      (recurring/process-recurring-rules! app))))

(defn ^:export refresh []
  (fapp/mount! app root/Root "app"))
