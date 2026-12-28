import { useCallback } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion,
  useSharedValue, withRepeat, withTiming,
} from "react-native-reanimated";

// The parent sets the chart coordinate. Only the surrounding light expands.
export function GlowDot({ color }: { color: string }) {
  const phase = useSharedValue(0);
  const reduced = useReducedMotion();
  useFocusEffect(useCallback(() => {
    phase.set(0);
    if (!reduced) {
      phase.set(withRepeat(
        withTiming(1, { duration: 2700, easing: Easing.linear }), -1,
      ));
    }
    return () => cancelAnimation(phase);
  }, [phase, reduced]));
  const light = useAnimatedStyle(() => ({
    opacity: reduced ? 0.8 : Math.sin(Math.PI * phase.value) ** 2,
    transform: [{ scale: reduced ? 1 : 0.55 + phase.value * 0.75 }],
  }));
  return (
    <View pointerEvents="none" aria-hidden style={{ width: 0, height: 0 }}>
      <Animated.View style={[{ position: "absolute", left: -22, top: -22 }, light]}>
        <Svg width={44} height={44}>
          <Defs>
            <RadialGradient id="light" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={color} stopOpacity={0.64} />
              <Stop offset="0.26" stopColor={color} stopOpacity={0.4} />
              <Stop offset="0.6" stopColor={color} stopOpacity={0.12} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={22} cy={22} r={22} fill="url(#light)" />
        </Svg>
      </Animated.View>
      <View style={{
        position: "absolute", left: -5, top: -5, width: 10, height: 10,
        borderRadius: 5, backgroundColor: color,
      }} />
    </View>
  );
}
