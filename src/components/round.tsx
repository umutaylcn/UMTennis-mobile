import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Trophy } from "./icons";
import { Txt } from "./ui";
import { useTheme } from "../theme";
import { useT } from "../i18n";

const metals = {
  F: {
    gradient: ["#F5BB43", "#FFEBA4", "#F8C349"],
    edge: "#E0A124",
    ink: "#422905",
  },
  SF: {
    gradient: ["#AEC1D6", "#ECF4FF", "#B5C9DF"],
    edge: "#8CA6C0",
    ink: "#203449",
  },
  QF: {
    gradient: ["#DC9265", "#FFD6AF", "#EDA274"],
    edge: "#C87D52",
    ink: "#4D210A",
  },
} as const;
function metal(round: string) {
  return round === "F" || round === "SF" || round === "QF"
    ? metals[round]
    : undefined;
}

export function RoundBadge({
  round,
  small = false,
  verified = false,
}: {
  round: string;
  small?: boolean;
  verified?: boolean;
}) {
  const t = useT(),
    tone = metal(round);
  const label = t.label(round) + (verified ? "*" : "");
  if (!tone)
    return (
      <Txt muted bold style={{ fontSize: small ? 10 : 11 }}>
        {small ? label : "· " + label}
      </Txt>
    );
  return (
    <LinearGradient
      colors={tone.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0.65 }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        borderRadius: 5,
        minHeight: small ? 14 : 16,
        paddingHorizontal: small ? 4 : 6,
      }}
    >
      {round === "F" && (
        <Trophy size={small ? 10 : 11} color={tone.ink} strokeWidth={2.2} />
      )}
      <Txt bold style={{ color: tone.ink, fontSize: 10 }}>
        {label}
      </Txt>
    </LinearGradient>
  );
}

// Draw over the card so every round retains the same height and photo crop.
export function RoundEdge({
  round,
  radius,
}: {
  round: string;
  radius: number;
}) {
  const { light } = useTheme();
  const tone = metal(round);
  if (!tone) return null;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderWidth: round === "F" ? 1.5 : 1,
          borderRadius: radius,
          borderColor: tone.edge + (light ? "AF" : "BD"),
        },
      ]}
    />
  );
}
