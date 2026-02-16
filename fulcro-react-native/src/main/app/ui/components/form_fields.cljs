(ns app.ui.components.form-fields
  (:require
    [app.rn :as rn]
    [app.ui.styles :as styles]))

(defn labeled-input [{:keys [label value on-change placeholder keyboard-type
                              error max-length editable]
                       :or {keyboard-type "default" editable true}}]
  (rn/view {:style {:marginBottom (:md styles/spacing)}}
    (rn/text {:style (:label styles/common)} label)
    (rn/text-input
      {:style       (merge (:input styles/common)
                           (when error {:borderWidth 1 :borderColor (:danger styles/colors)}))
       :value       (str value)
       :onChangeText on-change
       :placeholder placeholder
       :placeholderTextColor (:text-muted styles/colors)
       :keyboardType keyboard-type
       :maxLength   max-length
       :editable    editable})
    (when error
      (rn/text {:style {:color (:danger styles/colors) :fontSize (:xs styles/font-sizes)
                        :marginTop (:xs styles/spacing)}}
        error))))

(defn labeled-amount-input [{:keys [label value on-change error currency-symbol]}]
  (rn/view {:style {:marginBottom (:md styles/spacing)}}
    (rn/text {:style (:label styles/common)} label)
    (rn/view {:style {:flexDirection "row" :alignItems "center"}}
      (when currency-symbol
        (rn/text {:style {:color (:text styles/colors) :fontSize (:xl styles/font-sizes)
                          :marginRight (:sm styles/spacing)}}
          currency-symbol))
      (rn/text-input
        {:style       (merge (:input styles/common)
                             {:flex 1 :fontSize (:xl styles/font-sizes)}
                             (when error {:borderWidth 1 :borderColor (:danger styles/colors)}))
         :value       (str value)
         :onChangeText on-change
         :placeholder "0.00"
         :placeholderTextColor (:text-muted styles/colors)
         :keyboardType "decimal-pad"}))
    (when error
      (rn/text {:style {:color (:danger styles/colors) :fontSize (:xs styles/font-sizes)
                        :marginTop (:xs styles/spacing)}}
        error))))

(defn picker-button [{:keys [label value on-press placeholder]}]
  (rn/view {:style {:marginBottom (:md styles/spacing)}}
    (rn/text {:style (:label styles/common)} label)
    (rn/touchable-opacity
      {:style (merge (:input styles/common)
                     {:flexDirection "row" :justifyContent "space-between" :alignItems "center"})
       :onPress on-press}
      (rn/text {:style {:color (if value (:text styles/colors) (:text-muted styles/colors))
                        :fontSize (:md styles/font-sizes)}}
        (or value placeholder "Select..."))
      (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:md styles/font-sizes)}}
        "▼"))))

(defn primary-button [{:keys [title on-press disabled]}]
  (rn/touchable-opacity
    {:style (merge (:button styles/common)
                   (when disabled {:opacity 0.5}))
     :onPress on-press
     :disabled disabled}
    (rn/text {:style (:button-text styles/common)} title)))

(defn secondary-button [{:keys [title on-press]}]
  (rn/touchable-opacity
    {:style (merge (:button styles/common)
                   {:backgroundColor "transparent"
                    :borderWidth 1
                    :borderColor (:border styles/colors)})
     :onPress on-press}
    (rn/text {:style (merge (:button-text styles/common)
                            {:color (:text-secondary styles/colors)})}
      title)))

(defn danger-button [{:keys [title on-press]}]
  (rn/touchable-opacity
    {:style (merge (:button styles/common)
                   {:backgroundColor (:danger styles/colors)})
     :onPress on-press}
    (rn/text {:style (:button-text styles/common)} title)))

(defn segmented-control [{:keys [options selected on-select]}]
  (rn/view {:style {:flexDirection "row"
                    :backgroundColor (:bg-input styles/colors)
                    :borderRadius 8
                    :padding 2
                    :marginBottom (:md styles/spacing)}}
    (for [{:keys [key label]} options]
      (rn/touchable-opacity
        {:key   (str key)
         :style (merge {:flex 1 :padding (:sm styles/spacing)
                        :borderRadius 6 :alignItems "center"}
                       (when (= selected key)
                         {:backgroundColor (:primary styles/colors)}))
         :onPress #(on-select key)}
        (rn/text {:style {:color (if (= selected key)
                                   (:text styles/colors)
                                   (:text-secondary styles/colors))
                          :fontSize (:sm styles/font-sizes)
                          :fontWeight "600"}}
          label)))))

(defn selection-modal [{:keys [visible items on-select on-close title render-item]}]
  (rn/modal {:visible visible :animationType "slide" :transparent true}
    (rn/view {:style {:flex 1 :backgroundColor "rgba(0,0,0,0.7)" :justifyContent "flex-end"}}
      (rn/view {:style {:backgroundColor (:bg-card styles/colors)
                        :borderTopLeftRadius 20 :borderTopRightRadius 20
                        :maxHeight "70%" :padding (:lg styles/spacing)}}
        (rn/view {:style {:flexDirection "row" :justifyContent "space-between"
                          :alignItems "center" :marginBottom (:md styles/spacing)}}
          (rn/text {:style (:title styles/common)} title)
          (rn/touchable-opacity {:onPress on-close}
            (rn/text {:style {:color (:text-secondary styles/colors) :fontSize (:lg styles/font-sizes)}}
              "✕")))
        (rn/scroll-view {:style {:maxHeight 400}}
          (for [item items]
            (rn/touchable-opacity
              {:key (:id item)
               :style {:padding (:md styles/spacing)
                       :borderBottomWidth 1
                       :borderBottomColor (:border styles/colors)}
               :onPress #(on-select item)}
              (if render-item
                (render-item item)
                (rn/text {:style {:color (:text styles/colors) :fontSize (:md styles/font-sizes)}}
                  (:label item))))))))))
