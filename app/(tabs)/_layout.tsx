import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Swords,
  Trophy,
  BrainCircuit,
} from "@/components/icons";
import { View, useWindowDimensions } from "react-native";
import { NavigationGradient } from "@/components/ui";
import { useT } from "@/i18n";
import { useTheme, font } from "@/theme";
export default function MainTabs() {
  const { c } = useTheme();

  const t = useT(),
    { bottom } = useSafeAreaInsets(),
    { width } = useWindowDimensions();
  const tabs = [
    ["index", t.match.matches, CalendarDays],
    ["results", t.results, ChartNoAxesCombined],
    ["showroom", t.labels.showroom, Swords],
    ["rankings", t.labels.rankings, Trophy],
    [
      "model",
      t.lang === "fr"
        ? "Modèle"
        : t.lang === "it"
          ? "Modello"
          : t.lang === "es"
            ? "Modelo"
            : t.lang === "de"
              ? "Modell"
              : "Model",
      BrainCircuit,
    ],
  ] as const;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: "below-icon",
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarBackground: () => <NavigationGradient />,
        tabBarStyle: {
          height: 65 + bottom,
          backgroundColor: "transparent",
          elevation: 0,
          borderTopColor: c.line,
          paddingTop: 5,
          paddingBottom: bottom + 7,
        },
        tabBarLabelStyle: {
          fontFamily: font.medium,
          fontSize: width < 360 ? 9 : 10,
        },
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      {tabs.map(([name, title, Icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <View>
                <Icon
                  size={22}
                  strokeWidth={focused ? 2.3 : 1.8}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
