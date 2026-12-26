import { useLayoutEffect, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import {
  dragPage,
  pageOffset,
  settleMillis,
  swipeIndex,
} from "@/utils/tabSwipe";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export function Scene({
  children,
  index,
  focused,
  position,
  from,
  to,
  width,
}: {
  children: ReactNode;
  index: number;
  focused: boolean;
  position: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  width: number;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          pageOffset(index, position.value, from.value, to.value) * width,
      },
    ],
  }));
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      pointerEvents={focused ? "auto" : "none"}
      accessibilityElementsHidden={!focused}
      importantForAccessibility={focused ? "auto" : "no-hide-descendants"}
    >
      {children}
    </Animated.View>
  );
}

export function useSwipePages(
  active: number,
  count: number,
  width: number,
  select: (index: number) => void,
) {
  const reduced = useReducedMotion();
  const position = useSharedValue(active);
  const from = useSharedValue(active);
  const to = useSharedValue(active);
  const start = useSharedValue(active);
  const downX = useSharedValue(0);

  // Programmatic navigation, back and taps use the same timeline as a swipe.
  useLayoutEffect(() => {
    if (to.get() === active) return;
    const previous = to.get();
    from.set(previous);
    to.set(active);
    position.set(
      reduced
        ? active
        : withTiming(active, {
            duration: 290,
            easing: Easing.bezier(0.23, 0.72, 0.3, 1),
          }),
    );
  }, [active, position, from, to, reduced]);

  const pan = usePanGesture({
    maxPointers: 1,
    activeOffsetX: [-9, 9],
    failOffsetY: [-10, 10],
    onBegin: (e) => {
      "worklet";
      downX.set(e.absoluteX);
    },
    onActivate: () => {
      "worklet";
      cancelAnimation(position);
      if (Math.abs(to.value - from.value) > 1) position.set(to.value);
      from.set(to.value);
      start.set(position.value);
    },
    onUpdate: (e) => {
      "worklet";
      if (!reduced)
        position.set(
          dragPage(
            from.value,
            start.value,
            e.absoluteX - downX.value,
            width,
            count,
          ),
        );
    },
    onDeactivate: (e) => {
      "worklet";
      const origin = from.value;
      const target = e.canceled
        ? undefined
        : swipeIndex(
            origin,
            count,
            e.absoluteX - downX.value,
            e.translationY,
            e.velocityX,
            width,
          );
      const next = target ?? origin;
      to.set(next);
      position.set(
        reduced
          ? next
          : withTiming(next, {
              duration: settleMillis(next - position.value, e.velocityX, width),
              easing: Easing.bezier(0.22, 0.52, 0.3, 1),
            }),
      );
      if (next !== origin) scheduleOnRN(select, next);
    },
  });
  return { pan, position, from, to };
}
