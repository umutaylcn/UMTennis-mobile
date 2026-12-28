import { useCallback } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion,
  useSharedValue, withDelay, withTiming,
} from "react-native-reanimated";
import { Trophy } from "@/components/icons";
import { Tag, Txt } from "@/components/ui";
import { comparisons, comparisonCopy, position, roundingNote, ticks } from "@/data/benchmarks";
import { useT } from "@/i18n";
import { useTheme } from "@/theme";
import { GlowDot } from "./GlowDot";

function ComparisonLine({ start, span, delay }: {
  start: number;
  span: number;
  delay: number;
}) {
  const { c, s } = useTheme();
  const t = useT();
  const progress = useSharedValue(1);
  const reduced = useReducedMotion();
  useFocusEffect(useCallback(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    progress.set(0);
    progress.set(withDelay(delay, withTiming(1, {
      duration: 640, easing: Easing.out(Easing.cubic),
    })));
    return () => cancelAnimation(progress);
  }, [delay, progress, reduced]));
  const reveal = useAnimatedStyle(() => ({
    width: `${progress.value * span}%` as const,
  }));
  return (
    <View aria-hidden style={{ marginHorizontal: 20, height: 46 }}>
      <View style={{ position: "absolute", top: 9, height: 3, width: "100%", backgroundColor: c.line }} />
      {ticks.map(tick => (
        <View key={tick} style={{
          position: "absolute", left: `${position(tick)}%`, top: 6,
          alignItems: "center", marginLeft: -20, width: 40, gap: 7,
        }}>
          <View style={{ height: 9, width: 1, backgroundColor: c.muted }} />
          <Txt maxFontSizeMultiplier={1.25} style={s.sub}>{t.pct(tick, 0)}</Txt>
        </View>
      ))}
      <Animated.View style={[{ position: "absolute", top: 9, left: `${start}%`, height: 3 }, reveal]}>
        <LinearGradient
          colors={[c.muted, c.accent]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ height: 3 }}
        />
        <View style={{
          position: "absolute", top: -3.5, left: -5, width: 10,
          height: 10, borderRadius: 5, backgroundColor: c.muted,
        }} />
        <View style={{ position: "absolute", left: "100%", top: 1.5 }}>
          <GlowDot color={c.accent} />
        </View>
      </Animated.View>
    </View>
  );
}

export function BenchmarkChart() {
  const { c, s } = useTheme();
  const t = useT();
  const copy = comparisonCopy[t.lang];
  return (
    <View style={[s.panel, { gap: 16 }]}>
      <Tag>{t.test} · 2023–2025</Tag>
      {comparisons.map(({ label, total, low, high, extra, lift, start, span }, i) => (
        <View key={label} style={{ gap: 10, paddingTop: 12, borderTopWidth: 1, borderColor: c.line }}>
          <Txt bold style={{ textAlign: "center", color: c.accent }}>+{t.num(lift, 2)} {copy[3]}</Txt>
          <View style={[s.between, { alignItems: "flex-end" }]}>
            <View style={s.grow}>
              <Txt style={s.sub}>{copy[label]}</Txt>
              <Txt bold maxFontSizeMultiplier={1.3} style={{ fontSize: 21, color: c.muted }}>{t.pct(low, 2)}</Txt>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Txt style={s.sub}>UMTennis</Txt>
              <Txt bold maxFontSizeMultiplier={1.3} style={{ fontSize: 21, color: c.accent }}>{t.pct(high, 2)}</Txt>
            </View>
          </View>
          <ComparisonLine start={start} span={span} delay={140 + i * 120} />
          <View style={[s.between, { flexWrap: "wrap", gap: 6 }]}>
            <View style={[s.row, { gap: 7, maxWidth: "100%" }]} accessible>
              <Trophy size={17} color={c.accent} />
              <Txt bold style={{ fontSize: 19, color: c.accent }}>+{extra}</Txt>
              <Txt bold style={{ flexShrink: 1, fontSize: 13 }}>{copy[5]}</Txt>
            </View>
            <Txt style={s.sub}>{total.toLocaleString(t.lang)} {t.model.matches}</Txt>
          </View>
        </View>
      ))}
      <Txt style={s.sub}>{copy[4]} {roundingNote[t.lang]}</Txt>
    </View>
  );
}
