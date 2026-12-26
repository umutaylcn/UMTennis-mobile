import { useCallback, useEffect } from "react";
import { useTabsWithTriggers } from "expo-router/ui";
import { useWindowDimensions, Keyboard, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { GestureDetector } from "react-native-gesture-handler";
import { tabRoutes } from "@/utils/tabSwipe";
import { Scene, useSwipePages } from "@/components/SwipePages";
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

export default function MainTabs() {
  const { c } = useTheme();
  const t = useT();
  const { width } = useWindowDimensions();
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
  useEffect(() => {
    for (const i of [active - 1, active + 1]) {
      const name = triggers[i]?.name;
      if (name && !state.routes.some((route) => route.name === name))
        navigation.preload(name);
    }
  }, [active, navigation, state.routes]);

  const select = useCallback(
    (index: number) => {
      Keyboard.dismiss();
      navigation.jumpTo(triggers[index].name);
    },
    [navigation],
  );
  const { pan, position, from, to } = useSwipePages(
    active,
    triggers.length,
    width,
    select,
  );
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
