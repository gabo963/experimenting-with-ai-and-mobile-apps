(ns app.ui.styles)

(def colors
  {:primary       "#4A90D9"
   :primary-dark  "#2C5F8A"
   :accent        "#FF6B6B"
   :success       "#2ECC71"
   :warning       "#F39C12"
   :danger        "#E74C3C"
   :bg            "#0F0F1A"
   :bg-card       "#1A1A2E"
   :bg-input      "#252540"
   :text          "#FFFFFF"
   :text-secondary "#8E8EA0"
   :text-muted    "#5C5C6F"
   :border        "#2D2D44"
   :positive      "#2ECC71"
   :negative      "#E74C3C"})

(def spacing
  {:xs 4 :sm 8 :md 16 :lg 24 :xl 32})

(def font-sizes
  {:xs 12 :sm 14 :md 16 :lg 20 :xl 28 :xxl 36})

(def common
  {:screen       {:flex 1 :backgroundColor (:bg colors)}
   :card         {:backgroundColor (:bg-card colors)
                  :borderRadius 12
                  :padding (:md spacing)
                  :marginBottom (:sm spacing)}
   :input        {:backgroundColor (:bg-input colors)
                  :borderRadius 8
                  :padding (:md spacing)
                  :color (:text colors)
                  :fontSize (:md font-sizes)}
   :button       {:backgroundColor (:primary colors)
                  :borderRadius 8
                  :padding (:md spacing)
                  :alignItems "center"
                  :justifyContent "center"}
   :button-text  {:color (:text colors)
                  :fontSize (:md font-sizes)
                  :fontWeight "600"}
   :label        {:color (:text-secondary colors)
                  :fontSize (:sm font-sizes)
                  :marginBottom (:xs spacing)}
   :title        {:color (:text colors)
                  :fontSize (:xl font-sizes)
                  :fontWeight "700"}
   :subtitle     {:color (:text-secondary colors)
                  :fontSize (:md font-sizes)}
   :amount-large {:color (:text colors)
                  :fontSize (:xxl font-sizes)
                  :fontWeight "700"}
   :separator    {:height 1
                  :backgroundColor (:border colors)
                  :marginVertical (:sm spacing)}})
