import { useCallback, useEffect, useLayoutEffect, type ReactNode } from "react";
import { useTabsWithTriggers } from "expo-router/ui";
import { useWindowDimensions, Keyboard, View, StyleSheet } from "react-native";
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
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import {
  dragPage,
  pageOffset,
  settleMillis,
  swipeTarget,
  tabRoutes,
} from "@/utils/tabSwipe";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Swords,
  Trophy,
  BrainCircuit,
} from "@/components/icons";
import { BarMotion, TabSwipe } from "@/components/motion";
import { TabHeader } from "@/components/TabHeader";
import { demoSchedule } from "@/services/feed";
import { TabBar } from "@/components/TabBar";
import { useT } from "@/i18n";
import { useTheme } from "@/theme";

export const unstable_settings = { initialRouteName: "index" };
const triggers = tabRoutes.map((href) => ({
  type: "internal" as const,
  href,
  name: href.slice(1) || "index",
  activityEnabled: false,
}));

function Scene({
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

export default function MainTabs() {
  const { c } = useTheme();
  const t = useT();
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const { state, navigation, descriptors, NavigationContent } =
    useTabsWithTriggers({
      triggers,
      activityEnabled: false,
      backBehavior: "initialRoute",
    });
  // Router state can be sparse and its order can reflect visits. Always use
  // the visual order for page coordinates and the actual route key for events.
  const active = triggers.findIndex(
    (t) => t.name === state.routes[state.index].name,
  );
  const routes = triggers.map((t) =>
    state.routes.find((r) => r.name === t.name),
  );
  const compact = useSharedValue(0);
  const position = useSharedValue(active);
  const from = useSharedValue(active);
  const to = useSharedValue(active);
  const start = useSharedValue(active);
  const downX = useSharedValue(0);

  useEffect(() => {
    for (const i of [active - 1, active + 1]) {
      const name = triggers[i]?.name;
      if (name && !state.routes.some((route) => route.name === name))
        navigation.preload(name);
    }
  }, [active, navigation, state.routes]);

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

  const select = useCallback(
    (index: number) => {
      Keyboard.dismiss();
      navigation.jumpTo(triggers[index].name);
    },
    [navigation],
  );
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
          dragPage(from.value, start.value, e.absoluteX - downX.value, width),
        );
    },
    onDeactivate: (e) => {
      "worklet";
      const origin = from.value;
      const path = e.canceled
        ? undefined
        : swipeTarget(
            tabRoutes[origin],
            e.absoluteX - downX.value,
            e.translationY,
            e.velocityX,
            width,
          );
      const next = path === undefined ? origin : tabRoutes.indexOf(path);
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
  const tabs = [
    { title: t.labels.showroom, Icon: Swords },
    { title: t.results, Icon: ChartNoAxesCombined },
    { title: t.match.matches, Icon: CalendarDays },
    { title: t.labels.rankings, Icon: Trophy },
    { title: t.modelTab, Icon: BrainCircuit },
  ];
  const sections = tabs.map((tab) => tab.title);
  if (demoSchedule) sections[2] = "DEMO · " + t.match.matches;
  return (
    <NavigationContent>
      <BarMotion.Provider value={compact}>
        <TabSwipe.Provider value={pan}>
          <GestureDetector gesture={pan}>
            <View style={{ flex: 1, backgroundColor: c.bg }}>
              <TabHeader
                sections={sections}
                active={active}
                position={position}
                from={from}
                to={to}
              />
              <View style={{ flex: 1, overflow: "hidden" }}>
                {routes.map(
                  (route, i) =>
                    route && (
                      <Scene
                        key={route.key}
                        index={i}
                        position={position}
                        from={from}
                        to={to}
                        focused={active === i}
                        width={width}
                      >
                        {descriptors[route.key].render()}
                      </Scene>
                    ),
                )}
              </View>
              <TabBar
                from={from}
                to={to}
                tabs={tabs}
                selected={position}
                active={active}
                onLongPress={(i) =>
                  navigation.emit({
                    type: "tabLongPress",
                    target: routes[i]?.key,
                  })
                }
                onPress={(i) => {
                  // A missing target would broadcast to every scroll-to-top listener.
                  const key = routes[i]?.key;
                  if (
                    key &&
                    navigation.emit({
                      type: "tabPress",
                      target: key,
                      canPreventDefault: true,
                    }).defaultPrevented
                  )
                    return;
                  if (i !== active) select(i);
                }}
              />
            </View>
          </GestureDetector>
        </TabSwipe.Provider>
      </BarMotion.Provider>
    </NavigationContent>
  );
}
