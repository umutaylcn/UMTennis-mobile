import { Tabs } from "expo-router/js-tabs";
import { router, usePathname } from "expo-router";
import { useWindowDimensions, Keyboard } from "react-native";
import { useReducedMotion, useSharedValue } from "react-native-reanimated";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { swipeTarget, tabRoutes } from "@/utils/tabSwipe";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Swords,
  Trophy,
  BrainCircuit,
} from "@/components/icons";
import { BarMotion, TabSwipe } from "@/components/motion";
import { TabBar } from "@/components/TabBar";
import { useT } from "@/i18n";
import { useTheme } from "@/theme";

export const unstable_settings = { initialRouteName: "index" };

export default function MainTabs() {
  const { c } = useTheme();
  const t = useT();
  const compact = useSharedValue(0);
  const { width } = useWindowDimensions();
  const path = usePathname();
  const reduced = useReducedMotion();
  const pan = usePanGesture({
    runOnJS: true,
    maxPointers: 1,
    activeOffsetX: [-22, 22],
    failOffsetY: [-14, 14],
    onDeactivate(event) {
      if (event.canceled) return;
      const target = swipeTarget(
        path,
        event.translationX,
        event.translationY,
        event.velocityX,
        width,
      );
      if (target) {
        Keyboard.dismiss();
        router.navigate(target);
      }
    },
  });
  const tabs = {
    "/showroom": [t.labels.showroom, Swords],
    "/results": [t.results, ChartNoAxesCombined],
    "/": [t.match.matches, CalendarDays],
    "/rankings": [t.labels.rankings, Trophy],
    "/model": [t.modelTab, BrainCircuit],
  } as const;
  return (
    <BarMotion.Provider value={compact}>
      <TabSwipe.Provider value={pan}>
        <GestureDetector gesture={pan}>
          <Tabs
            backBehavior="initialRoute"
            tabBar={(props) => <TabBar {...props} />}
            screenOptions={{
              headerShown: false,
              animation: reduced ? "none" : "shift",
              sceneStyle: { backgroundColor: c.bg },
            }}
          >
            {tabRoutes.map((route) => {
              const [title, Icon] = tabs[route];
              const name = route.slice(1) || "index";
              return (
                <Tabs.Screen
                  key={name}
                  name={name}
                  options={{
                    title,
                    tabBarIcon: ({ color, focused, size }) => (
                      <Icon
                        size={size}
                        color={color}
                        strokeWidth={focused ? 2.45 : 1.85}
                      />
                    ),
                  }}
                />
              );
            })}
          </Tabs>
        </GestureDetector>
      </TabSwipe.Provider>
    </BarMotion.Provider>
  );
}
