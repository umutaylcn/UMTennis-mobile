import { createContext, useCallback, useContext, useRef } from "react";
import { useFocusEffect } from "expo-router";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import {
  useReducedMotion,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { initialScroll, updateScroll } from "@/utils/scroll";
import type { PanGesture } from "react-native-gesture-handler";

export const TabSwipe = createContext<PanGesture | undefined>(undefined);

export const BarMotion = createContext<SharedValue<number> | null>(null);

// Keep scroll history per screen. Only the focused tab controls the shared bars.
export function useTabMotion() {
  const compact = useContext(BarMotion);
  const reduce = useReducedMotion();
  const state = useRef(initialScroll);
  const active = useRef(false);
  useFocusEffect(
    useCallback(() => {
      active.current = true;
      if (compact)
        compact.set(
          reduce
            ? 0
            : withTiming(Number(state.current.compact), { duration: 180 }),
        );
      return () => {
        active.current = false;
      };
    }, [compact, reduce]),
  );
  const onScroll = useCallback(
    ({ nativeEvent: e }: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!active.current || !compact || reduce) return;
      const prev = state.current;
      const next = updateScroll(
        prev,
        e.contentOffset.y,
        e.contentSize.height - e.layoutMeasurement.height,
      );
      state.current = next;
      if (prev.compact !== next.compact) {
        compact.set(withTiming(Number(next.compact), { duration: 220 }));
      }
    },
    [compact, reduce],
  );
  return compact && !reduce ? onScroll : undefined;
}
