import { Tabs } from "expo-router/js-tabs";
import { useSharedValue } from "react-native-reanimated";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Swords,
  Trophy,
  BrainCircuit,
} from "@/components/icons";
import { BarMotion } from "@/components/motion";
import { TabBar } from "@/components/TabBar";
import { useT } from "@/i18n";
import { useTheme } from "@/theme";

export const unstable_settings = { initialRouteName: "index" };

export default function MainTabs() {
  const { c } = useTheme();
  const t = useT();
  const compact = useSharedValue(0);
  const tabs = [
    ["showroom", t.labels.showroom, Swords],
    ["results", t.results, ChartNoAxesCombined],
    ["index", t.match.matches, CalendarDays],
    ["rankings", t.labels.rankings, Trophy],
    ["model", t.modelTab, BrainCircuit],
  ] as const;
  return (
    <BarMotion.Provider value={compact}>
      <Tabs
        backBehavior="initialRoute"
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: c.bg },
        }}
      >
        {tabs.map(([name, title, Icon]) => (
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
        ))}
      </Tabs>
    </BarMotion.Provider>
  );
}
