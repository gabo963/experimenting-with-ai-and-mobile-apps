(ns app.application
  (:require
   [com.fulcrologic.fulcro.application :as app]
   [com.fulcrologic.fulcro.algorithms.tx-processing.synchronous-tx-processing :as stx]))

(defonce app
  (stx/with-synchronous-transactions
    (app/fulcro-app {})))
