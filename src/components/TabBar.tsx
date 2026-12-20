import { useContext, useEffect, useState } from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { LucideIcon } from "./icons";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
  interpolateColor,
} from "react-native-reanimated";
import { NavigationGradient } from "./ui";
import { BarMotion } from "./motion";
import { useTheme, font } from "@/theme";

type Item = { title: string; Icon: LucideIcon };
type Props = {
  tabs: Item[];
  selected: SharedValue<number>;
  active: number;
  onPress: (i: number) => void;
  onLongPress: (i: number) => void;
};

function TabItem({
  item,
  selected,
  index,
  focused,
  onPress,
  onLongPress,
}: Pick<Props, "selected" | "onPress" | "onLongPress"> & {
  item: Item;
  index: number;
  focused: boolean;
}) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { title, Icon } = item;
  const motion = useAnimatedStyle(() => {
    const amount = Math.max(0, 1 - Math.abs(selected.value - index));
    return {
      transform: [{ translateY: -1.6 * amount }, { scale: 1 + amount * 0.085 }],
    };
  });
  const accent = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(selected.value - index)),
  }));
  const text = useAnimatedStyle(() => ({
    color: interpolateColor(
      Math.min(1, Math.abs(selected.value - index)),
      [0, 1],
      [c.accent, c.muted],
    ),
  }));
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={title}
      onPress={() => onPress(index)}
      onLongPress={() => onLongPress(index)}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 48,
        gap: 3,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Animated.View style={motion}>
        <Icon size={22} color={c.muted} strokeWidth={1.85} />
        <Animated.View style={[StyleSheet.absoluteFill, accent]}>
          <Icon size={22} color={c.accent} strokeWidth={2.5} />
        </Animated.View>
      </Animated.View>
      <Animated.Text
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          {
            fontSize: width < 360 ? 9 : 10.5,
            fontFamily: font.bold,
            includeFontPadding: false,
          },
          text,
        ]}
      >
        {title}
      </Animated.Text>
    </Pressable>
  );
}

export function TabBar({
  tabs,
  active,
  selected,
  onPress,
  onLongPress,
}: Props) {
  const insets = useSafeAreaInsets();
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
  const slot = Math.min(820, width - 2 * side) / tabs.length;
  const markerWidth = Math.min(84, slot - 6);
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
    transform: [
      { scaleY: 1 - 0.22 * (compact?.value ?? 0) },
      {
        scaleX: reduced
          ? 1
          : 1 + 0.2 * Math.sin(Math.PI * (selected.value % 1)),
      },
    ],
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
        {tabs.map((item, i) => (
          <TabItem
            key={i}
            item={item}
            index={i}
            focused={i === active}
            selected={selected}
            onPress={onPress}
            onLongPress={onLongPress}
          />
        ))}
      </Animated.View>
    </View>
  );
}
