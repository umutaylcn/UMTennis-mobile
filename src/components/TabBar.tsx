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
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "./icons";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
  interpolateColor,
} from "react-native-reanimated";
import { tabWeight } from "../utils/tabSwipe";
import { navigationLayout } from "../utils/navigationLayout";
import { NavigationGradient } from "./ui";
import { BarMotion } from "./motion";
import { useTheme, font } from "@/theme";

type Item = { title: string; Icon: LucideIcon };
type Props = {
  tabs: Item[];
  selected: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  active: number;
  onPress: (i: number) => void;
  onLongPress: (i: number) => void;
};

function TabItem({
  item,
  selected,
  from,
  to,
  index,
  focused,
  onPress,
  onLongPress,
}: Pick<Props, "selected" | "from" | "to" | "onPress" | "onLongPress"> & {
  item: Item;
  index: number;
  focused: boolean;
}) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { title, Icon } = item;
  const compact = useContext(BarMotion);
  const weight = useDerivedValue(() =>
    tabWeight(index, selected.value, from.value, to.value),
  );
  const box = useAnimatedStyle(() => ({
    opacity: weight.value * (1 - (compact?.value ?? 0)),
  }));
  const line = useAnimatedStyle(() => ({
    opacity: weight.value * (compact?.value ?? 0),
  }));
  const accent = useAnimatedStyle(() => ({ opacity: weight.value }));
  const text = useAnimatedStyle(() => ({
    color: interpolateColor(weight.value, [0, 1], [c.muted, c.accent]),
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
        gap: 2,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 3,
            bottom: 3,
            width: "90%",
            maxWidth: 84,
            alignSelf: "center",
            borderRadius: 15,
            backgroundColor: c.selection,
          },
          box,
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 0,
            width: 28,
            height: 3,
            borderRadius: 2,
            alignSelf: "center",
            backgroundColor: c.accent,
          },
          line,
        ]}
      />
      <View>
        <Icon size={22} color={c.muted} strokeWidth={1.85} />
        <Animated.View style={[StyleSheet.absoluteFill, accent]}>
          <Icon size={22} color={c.accent} strokeWidth={2.5} />
        </Animated.View>
      </View>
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
  from,
  to,
  onPress,
  onLongPress,
}: Props) {
  const insets = useSafeAreaInsets();
  const { footer, compactFooter } = navigationLayout(
    useWindowDimensions().height,
    insets,
  );
  const { c } = useTheme();
  const compact = useContext(BarMotion);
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
  const size = useAnimatedStyle(() => ({
    height: footer - (footer - compactFooter) * (compact?.value ?? 0),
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
      {insets.bottom > 0 && (
        <LinearGradient
          pointerEvents="none"
          colors={c.navEdge}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: insets.bottom,
          }}
        />
      )}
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
        {tabs.map((item, i) => (
          <TabItem
            key={i}
            item={item}
            index={i}
            focused={i === active}
            selected={selected}
            from={from}
            to={to}
            onPress={onPress}
            onLongPress={onLongPress}
          />
        ))}
      </Animated.View>
    </View>
  );
}
