import type { ExpoConfig } from "expo/config";
const config: ExpoConfig = {
  name: "UMTennis",
  slug: "umtennis",
  scheme: "umtennis",
  version: "1.3.1",
  userInterfaceStyle: "automatic",
  backgroundColor: "#080D14",
  icon: "./assets/icon.png",
  android: {
    package: "com.umtennis.mobile",
    versionCode: 6,
    adaptiveIcon: {
      foregroundImage: "./assets/mark.png",
      backgroundColor: "#080D14",
    },
    blockedPermissions: [
      "android.permission.RECORD_AUDIO",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.SYSTEM_ALERT_WINDOW",
    ],
  },
  ios: { bundleIdentifier: "com.umtennis.mobile", supportsTablet: true },
  plugins: [
    "expo-router",
    "expo-localization",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#080D14",
        image: "./assets/mark.png",
        imageWidth: 148,
      },
    ],
  ],
  experiments: { typedRoutes: false },
};
export default config;
