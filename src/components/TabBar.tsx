import { useContext, useEffect, useState } from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { NavigationGradient, Txt } from "./ui";
import { BarMotion } from "./motion";
import { useTheme, font } from "@/theme";

export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { c } = useTheme();
  const compact = useContext(BarMotion);
  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const [keyboard, setKeyboard] = useState(Keyboard.isVisible());
  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboard(true),
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboard(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const side = Math.max(insets.left, insets.right, 4);
  const slot = Math.min(820, width - 2 * side) / state.routes.length;
  const markerWidth = Math.min(84, slot - 6);
  const selected = useSharedValue(state.index);
  useEffect(() => {
    selected.value = reduced
      ? state.index
      : withTiming(state.index, { duration: 225 });
  }, [selected, reduced, state.index]);
  const size = useAnimatedStyle(() => ({
    height: 66 - 14 * (compact?.value ?? 0),
  }));
  const position = useAnimatedStyle(() => ({
    transform: [
      { translateX: (selected.value + 0.5) * slot - markerWidth / 2 },
    ],
  }));
  const fill = useAnimatedStyle(() => ({
    opacity: 1 - 0.8 * (compact?.value ?? 0),
    transform: [{ scaleY: 1 - 0.22 * (compact?.value ?? 0) }],
  }));
  const underline = useAnimatedStyle(() => ({
    opacity: compact?.value ?? 0,
    transform: [{ scaleX: 0.35 + 0.65 * (compact?.value ?? 0) }],
  }));
  if (keyboard) return null;
  return (
    <View
      style={{
        paddingBottom: insets.bottom,
        paddingHorizontal: side,
        backgroundColor: c.bg,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: c.line,
      }}
    >
      <NavigationGradient />
      <Animated.View
        accessibilityRole="tablist"
        style={[
          {
            width: "100%",
            maxWidth: 820,
            alignSelf: "center",
            flexDirection: "row",
          },
          size,
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              width: markerWidth,
              alignItems: "center",
            },
            position,
          ]}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 6,
                bottom: 6,
                left: 0,
                right: 0,
                borderRadius: 18,
                backgroundColor: c.selection,
              },
              fill,
            ]}
          />
          <Animated.View
            style={[
              {
                width: 28,
                height: 3,
                borderRadius: 2,
                backgroundColor: c.accent,
              },
              underline,
            ]}
          />
        </Animated.View>
        {state.routes.map((route, i) => {
          const focused = i === state.index;
          const { options } = descriptors[route.key];
          const title = options.title ?? route.name;
          const color = focused ? c.accent : c.muted;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={title}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 48,
                gap: 3,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.65 : 1,
              })}
              onLongPress={() =>
                emitter.emit({ type: "tabLongPress", target: route.key })
              }
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented)
                  navigateToTab(route.key);
              }}
            >
              {options.tabBarIcon?.({ focused, color, size: 22 })}
              <Txt
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  color,
                  fontFamily: focused ? font.bold : font.medium,
                  fontSize: width < 360 ? 9 : 10.5,
                }}
              >
                {title}
              </Txt>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}
