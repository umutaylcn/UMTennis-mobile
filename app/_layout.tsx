import { Stack } from "expo-router";
import { useState, useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { Appearance, useColorScheme } from "react-native";
import { resolveMode } from "@/theme/colors";
import { preferencesReady, useSettings } from "@/store";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { client } from "@/services/feed";
import { ThemeContext, themes } from "@/theme";
import { useReducedMotion } from "react-native-reanimated";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
export default function Root() {
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const finish = () => setRestored(true);
    void preferencesReady.then(finish, finish);
  }, []);
  const [loaded, error] = useFonts({
    Barlow: require("../assets/barlow-condensed-800.ttf"),
    BarlowItalic: require("../assets/barlow-condensed-800-italic.ttf"),
    Inter: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterBold: Inter_700Bold,
  });
  const reduce = useReducedMotion();
  const mode = useSettings((state) => state.mode);
  const scheme = useColorScheme();
  const theme = themes[resolveMode(mode, scheme)];
  const { c, s, light } = theme;
  useEffect(() => {
    if (restored)
      Appearance.setColorScheme(mode === "system" ? "unspecified" : mode);
  }, [mode, restored]);
  const ready = restored && (loaded || !!error);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return null;
  return (
    <ThemeContext.Provider value={theme}>
      <GestureHandlerRootView style={s.page}>
        <SafeAreaProvider>
          <QueryClientProvider client={client}>
            <StatusBar style={light ? "dark" : "light"} />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: c.bg },
                animation: reduce ? "none" : "default",
                gestureEnabled: true,
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="settings"
                options={{ presentation: "modal" }}
              />
              <Stack.Screen name="saved" options={{ presentation: "card" }} />
            </Stack>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ThemeContext.Provider>
  );
}
