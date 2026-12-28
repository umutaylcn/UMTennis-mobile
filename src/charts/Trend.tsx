import { View } from "react-native";
import Svg, {
  Line,
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { useState } from "react";
import { GlowDot } from "./GlowDot";
import { Txt, Tap } from "../components/ui";
import { useT } from "../i18n";
import { useTheme } from "../theme";
export function Trend({
  points,
  color: stroke,
  percentTicks,
}: {
  points: { x: string; y: number; label: string }[];
  color?: string;
  percentTicks?: number[];
}) {
  const { c, s } = useTheme();
  const t = useT();
  const color = stroke ?? c.accent;

  const [index, select] = useState<number | null>(null);
  if (!points.length) return null;
  const n = points.length,
    chosen = Math.min(n - 1, index ?? n - 1),
    ys = points.map((p) => p.y);
  const ticks = percentTicks ?? [];
  const min = Math.min(...ys, ...ticks),
    max = Math.max(...ys, ...ticks);
  const axisWidth = ticks.length ? 52 : 0;
  const x = (i: number) => (n === 1 ? 150 : 8 + (284 * i) / (n - 1)),
    y = (v: number) =>
      max === min ? 60 : 108 - ((v - min) * 92) / (max - min);
  const line = points
    .map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p.y))
    .join(" ");
  return (
    <View style={{ gap: 7 }}>
      <View style={s.between}>
        <Txt bold>{points[chosen].x}</Txt>
        <Txt bold style={{ fontSize: 21, color }}>
          {points[chosen].label}
        </Txt>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={points[chosen].x + " " + points[chosen].label}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          select(
            Math.max(
              0,
              Math.min(
                n - 1,
                chosen + (e.nativeEvent.actionName === "increment" ? 1 : -1),
              ),
            ),
          )
        }
        style={{ height: 150, marginLeft: axisWidth }}
      >
        {ticks.map((v) => (
          <Txt
            key={v}
            muted
            maxFontSizeMultiplier={1.3}
            style={{
              position: "absolute",
              width: axisWidth - 6,
              left: -axisWidth,
              top: (y(v) * 150) / 125 - 9,
              lineHeight: 18,
              textAlign: "right",
              fontSize: 11,
            }}
          >
            {t.pct(v, 1)}
          </Txt>
        ))}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 300 125"
          preserveAspectRatio="none"
        >
          <Defs>
            <LinearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity=".25" />
              <Stop offset="1" stopColor={color} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {(ticks.length ? ticks.map(y) : [16, 62, 108]).map((v) => (
            <Line
              key={v}
              x1={0}
              x2={300}
              y1={v}
              y2={v}
              stroke={c.line}
              strokeDasharray="3,4"
            />
          ))}
          <Path
            d={line + " L" + x(n - 1) + " 125 L" + x(0) + " 125 Z"}
            fill="url(#shade)"
          />
          <Path
            d={line}
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeLinejoin="round"
          />
          {points.map((p, i) => i !== chosen && (
            <Circle
              key={p.x}
              cx={x(i)}
              cy={y(p.y)}
              r={2.7}
              stroke={color}
              strokeWidth={2}
              fill={c.panel}
            />
          ))}
        </Svg>
        {/* Keep the focus point circular even when the SVG scales non-uniformly. */}
        <View style={{
          position: "absolute", left: `${x(chosen) / 3}%`, top: y(ys[chosen]) * 150 / 125,
        }}>
          <GlowDot color={color} />
        </View>
        <View style={{ position: "absolute", inset: 0, flexDirection: "row" }}>
          {points.map((p, i) => (
            <Tap
              key={p.x}
              accessibilityLabel={p.x + " " + p.label}
              style={{ flex: i === 0 || i === n - 1 ? 0.6 : 1 }}
              onPress={() => select(i)}
            />
          ))}
        </View>
      </View>
      <View style={[s.between, { marginLeft: axisWidth }]}>
        {points.map((p, i) =>
          n <= 6 ||
          i === 0 ||
          i === n - 1 ||
          (i % Math.ceil(n / 4) === 0 && i < n - 2) ? (
            <Txt key={p.x} style={s.sub}>
              {p.x}
            </Txt>
          ) : null,
        )}
      </View>
    </View>
  );
}
