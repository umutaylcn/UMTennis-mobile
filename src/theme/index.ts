import { StyleSheet as S } from "react-native";
import { createContext, useContext } from "react";
import { darkColors, lightColors } from "./colors";
export const font = {
  title: "Barlow",
  italic: "BarlowItalic",
  body: "Inter",
  medium: "InterMedium",
  bold: "InterBold",
};

function createTheme(c: typeof darkColors) {
  const tint = (zone: string) =>
    ({ Hard: c.blue, Clay: c.clay, Grass: c.grass })[zone] ?? c.accent;
  const s = S.create({
    page: { flex: 1, backgroundColor: c.bg },
    content: {
      paddingHorizontal: 18,
      paddingTop: 6,
      paddingBottom: 36,
      gap: 16,
    },
    row: { flexDirection: "row", alignItems: "center", gap: 9 },
    between: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    divider: { borderBottomWidth: S.hairlineWidth, borderColor: c.line },
    panel: { backgroundColor: c.panel, borderRadius: 18, padding: 16, gap: 12 },
    center: { justifyContent: "center", alignItems: "center" },
    grow: { flex: 1 },
    head: {
      fontFamily: font.title,
      textTransform: "uppercase",
      fontSize: 26,
      lineHeight: 31,
      letterSpacing: 0.1,
    },
    hero: {
      fontFamily: font.italic,
      textTransform: "uppercase",
      fontSize: 44,
      lineHeight: 46,
      paddingRight: 4,
    },
    tag: {
      fontFamily: font.bold,
      fontSize: 10,
      letterSpacing: 1.55,
      textTransform: "uppercase",
    },
    sub: { color: c.muted, fontSize: 12, lineHeight: 18 },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
  });

  return { c, s, tint, light: c === lightColors };
}
export const themes = {
  dark: createTheme(darkColors),
  light: createTheme(lightColors),
};
export const ThemeContext = createContext(themes.dark);
export function useTheme() {
  return useContext(ThemeContext);
}
