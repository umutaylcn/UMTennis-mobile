import { useContext } from "react";
import { View, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router } from "expo-router";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import { font, useTheme } from "../theme";
import { useT } from "../i18n";
import { pageOffset } from "../utils/tabSwipe";
import { Bookmark, Settings2 } from "./icons";
import { BarMotion } from "./motion";
import { Caps, Txt, NavigationGradient, IconButton } from "./ui";

type Transition = {
  position: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
};
function SectionLabel({
  index,
  text,
  position,
  from,
  to,
}: Transition & { index: number; text: string }) {
  const { s } = useTheme();
  const style = useAnimatedStyle(() => {
    const offset = pageOffset(index, position.value, from.value, to.value);
    return {
      opacity: Math.max(0, 1 - 2 * Math.abs(offset)),
      transform: [{ translateX: offset * 24 }],
    };
  });
  return (
    <Animated.View style={[{ position: "absolute", left: 0, right: 0 }, style]}>
      <Caps
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[s.head, { fontSize: 23, lineHeight: 28 }]}
      >
        {text}
      </Caps>
    </Animated.View>
  );
}

// One header spans the pager. Only the compact label follows the page transition.
export function TabHeader({
  sections,
  active,
  position,
  from,
  to,
}: Transition & { sections: string[]; active: number }) {
  const { c, s } = useTheme();
  const { top } = useSafeAreaInsets();
  const t = useT();
  const section = sections[active];
  const compact = useContext(BarMotion);
  const height = useAnimatedStyle(() => ({
    height: 60 - 12 * (compact?.value ?? 0),
  }));
  const backdrop = useAnimatedStyle(() => ({
    height: top + 60 - 12 * (compact?.value ?? 0),
  }));
  const mark = useAnimatedStyle(() => ({
    transform: [
      { rotate: (compact?.value ?? 0) * -42 + "deg" },
      { scale: 1 - 0.18 * (compact?.value ?? 0) },
    ],
  }));
  const brand = useAnimatedStyle(() => ({
    opacity: 1 - (compact?.value ?? 0),
    transform: [{ translateY: -9 * (compact?.value ?? 0) }],
  }));
  const label = useAnimatedStyle(() => ({
    opacity: compact?.value ?? 0,
    transform: [{ translateY: 9 * (1 - (compact?.value ?? 0)) }],
  }));

  return (
    <SafeAreaView edges={["top", "left", "right"]}>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
          },
          backdrop,
        ]}
      >
        <NavigationGradient header />
      </Animated.View>
      <View style={{ width: "100%", maxWidth: 820, alignSelf: "center" }}>
        <Animated.View
          style={[s.between, { paddingLeft: 18, paddingRight: 8 }, height]}
        >
          <View
            style={[s.row, s.grow, { gap: 7 }]}
            accessible
            accessibilityLabel={section ? "UMTennis, " + section : "UMTennis"}
          >
            <Animated.View style={mark}>
              <Image
                source={require("../../assets/ball.png")}
                style={{ width: 29, height: 29 }}
              />
            </Animated.View>
            <View style={[s.grow, { justifyContent: "center" }]}>
              <Animated.View style={brand}>
                <Txt
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  maxFontSizeMultiplier={1.15}
                  style={{
                    fontFamily: font.italic,
                    fontSize: 27,
                    letterSpacing: -0.5,
                    paddingRight: 4,
                  }}
                >
                  UM
                  <Txt
                    style={{
                      fontFamily: font.italic,
                      fontSize: 27,
                      color: c.accent,
                    }}
                  >
                    TENNIS
                  </Txt>
                </Txt>
              </Animated.View>
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    left: 0,
                    right: 0,
                    height: 34,
                    justifyContent: "center",
                  },
                  label,
                ]}
              >
                {sections.map((text, index) => (
                  <SectionLabel
                    key={index}
                    index={index}
                    text={text}
                    position={position}
                    from={from}
                    to={to}
                  />
                ))}
              </Animated.View>
            </View>
          </View>
          <View style={[s.row, { gap: 0 }]}>
            <IconButton
              label={t.saved}
              icon={Bookmark}
              onPress={() => router.push("/saved")}
            />
            <IconButton
              label={t.settings}
              icon={Settings2}
              onPress={() => router.push("/settings")}
            />
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
