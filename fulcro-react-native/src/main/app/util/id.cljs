(ns app.util.id)

(defn new-uuid []
  (str (random-uuid)))
