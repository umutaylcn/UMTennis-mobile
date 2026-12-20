import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Star } from "./icons";
import { useTheme } from "../theme";

export function FavoriteBadge({ small = false }: { small?: boolean }) {
  const { c, s } = useTheme();
  const diameter = small ? 16 : 20;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={[
        s.center,
        {
          borderRadius: diameter / 2,
          width: diameter,
          height: diameter,
          backgroundColor: "#103B2C",
        },
      ]}
    >
      <Star
        size={small ? 11 : 13}
        color={c.favoriteFill}
        fill={c.favoriteFill}
      />
    </View>
  );
}

// Paint only in the gutter. The favorite marker travels with its row and
// stays outside both the round border and the portrait.
export function FavoriteEdge({
  right = false,
  panel = false,
}: {
  right?: boolean;
  panel?: boolean;
}) {
  const { c } = useTheme();
  const background = panel ? c.panel : c.bg;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        width: 13,
        ...(right ? { right: 0, transform: [{ scaleX: -1 }] } : { left: 0 }),
      }}
    >
      <LinearGradient
        style={StyleSheet.absoluteFill}
        colors={[
          c.favoriteEdge + "70",
          c.favoriteEdge + "28",
          c.favoriteEdge + "00",
        ]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
      />
      <LinearGradient
        style={StyleSheet.absoluteFill}
        colors={[background, background + "00", background + "00", background]}
        locations={[0, 0.33, 0.67, 1]}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: "22%",
          bottom: "22%",
          width: 3,
          borderTopRightRadius: 3,
          borderBottomRightRadius: 3,
          backgroundColor: c.favoriteEdge,
        }}
      />
    </View>
  );
}
