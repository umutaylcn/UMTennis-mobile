import { View } from "react-native";
import { Meter, Txt } from "./ui";
import { font, useTheme } from "../theme";
import { useT } from "../i18n";
import { compare, type ComparisonKind } from "../utils/comparison";
export function Compare({
  title,
  a,
  b,
  kind = "count",
  decimals = 0,
  suffix = "",
}: {
  title: string;
  a: number | null;
  b: number | null;
  kind?: ComparisonKind;
  decimals?: number;
  suffix?: string;
}) {
  const { c, s } = useTheme(),
    t = useT();
  const { leader, values, bars } = compare(kind, a, b);
  const rank = kind === "rank";
  const formatted = values.map((value) =>
    value == null ? "—"
      : suffix === "%" ? t.pct(value, decimals)
      : (rank ? "#" : "") + t.num(value, decimals) + suffix,
  );
  const valueAt = (i: number) => (
    <Txt
      maxFontSizeMultiplier={1.35}
      style={{
        color: leader === i ? c.leader : c.ink,
        fontFamily: leader === i ? font.bold : font.medium,
        fontSize: (rank ? 16 : 15) + (leader === i ? 2 : 0),
        minWidth: kind === "percent" ? "27%" : "23%",
        textAlign: i ? "right" : "left",
      }}
    >
      {formatted[i]}
    </Txt>
  );
  return (
    <View
      accessible
      accessibilityLabel={
        title +
        ". " +
        formatted
          .map((v, i) => v + (leader === i ? ", " + t.advantage : ""))
          .join(", ")
      }
      style={{ gap: 8 }}
    >
      <View style={[s.between, { minHeight: rank ? 29 : 22 }]}>
        {valueAt(0)}
        <View style={{ flex: 1, alignItems: "center" }}>
          <Txt style={{ textAlign: "center", fontSize: 13, color: c.muted }}>
            {title}
          </Txt>
        </View>
        {valueAt(1)}
      </View>
      {bars && (
        <View style={[s.row, { gap: 6 }]}>
          {bars.map((fraction, i) => (
            <View
              key={i}
              style={{ flex: 1, transform: [{ scaleX: i ? 1 : -1 }] }}
            >
              <Meter
                value={fraction}
                color={leader === i ? c.leader : c.otherBar}
                height={5}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
