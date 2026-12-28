import { useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { Frame, Page, Tag, Txt, Heading, Chips, Meter } from "@/components/ui";
import { Trend } from "@/charts/Trend";
import { BenchmarkChart } from "@/charts/BenchmarkChart";
import { comparisonCopy, fullTest } from "@/data/benchmarks";
import { useT } from "@/i18n";
import { useTheme, font } from "@/theme";
function SectionTitle({ index, title }: { index: number; title: string }) {
  const { c, s } = useTheme();
  return (
    <View style={s.row}>
      <Txt style={{ fontFamily: font.italic, color: c.accent, fontSize: 24, paddingRight: 3 }}>
        {String(index).padStart(2, "0")}
      </Txt>
      <View style={{ height: 24, width: 1, backgroundColor: c.line }} />
      <View style={s.grow}><Heading>{title}</Heading></View>
    </View>
  );
}

export default function Model() {
  const { c, s } = useTheme();

  const t = useT(),
    m = t.model;
  const [threshold, set] = useState("70");
  const levels: Record<string, [number, number]> = {
    "60": [71.9, 67.8],
    "70": [78, 39.7],
    "80": [84.5, 18],
    "90": [94.4, 4.8],
  };
  const [accuracy, coverage] = levels[threshold];
  const features = [
    [m.featureGeneral, 22.1],
    [m.featureSurface, 13.3],
    [m.featurePoints, 4.9],
    [m.featureRank, 2.6],
    [m.featureTournament, 1.5],
  ] as const;
  return (
    <Frame>
      <Page>
        <LinearGradient
          style={[s.panel, { overflow: "hidden", gap: 10 }]}
          start={{ x: 0, y: 0.8 }}
          end={{ x: 1, y: 0 }}
          colors={[c.panel, c.wash]}
        >
          <Tag>{m.accuracy}</Tag>
          <Txt
            style={{ fontFamily: font.italic, fontSize: 61, lineHeight: 69 }}
          >
            {t.pct(fullTest.high, 2)}
          </Txt>
          <Txt bold>
            {t.test} · 2023–2025 · {fullTest.total.toLocaleString(t.lang)} {m.matches}
          </Txt>
          <View style={[s.between, { alignItems: "flex-end", gap: 6 }]}>
            {[
              ["ROC–AUC", 0.726],
              [m.logLoss, 0.608],
              ["Brier", 0.211],
            ].map(([label, v]) => (
              <View key={label} style={{ gap: 3, flexShrink: 1, minWidth: 55 }}>
                <Txt style={s.sub}>{label}</Txt>
                <Txt bold>{t.num(Number(v), 3)}</Txt>
              </View>
            ))}
          </View>
        </LinearGradient>
        <Txt style={{ lineHeight: 22 }}>{m.heroIntro}</Txt>
        <SectionTitle index={1} title={comparisonCopy[t.lang][0]} />
        <BenchmarkChart />
        <SectionTitle index={2} title={m.architecture} />
        <View style={s.panel}>
          <View style={[s.row, { gap: 3 }]}>
            <View
              style={{
                flex: 6,
                backgroundColor: c.accent,
                borderRadius: 6,
                height: 9,
              }}
            />
            <View
              style={{
                flex: 4,
                backgroundColor: c.blue,
                borderRadius: 6,
                height: 9,
              }}
            />
          </View>
          {[
            [60, "XGBoost", m.xgb],
            [40, m.regression, m.logistic],
          ].map(([v, name, description]) => (
            <View key={v} style={{ gap: 5 }}>
              <View style={s.row}>
                <Txt
                  bold
                  style={{ color: v === 60 ? c.accent : c.blue, fontSize: 20 }}
                >
                  {t.pct(Number(v), 0)}
                </Txt>
                <Txt bold style={s.grow}>{name}</Txt>
              </View>
              <Txt style={s.sub}>{description}</Txt>
            </View>
          ))}
          <Txt>{m.final}</Txt>
        </View>
        <SectionTitle index={3} title={m.neverFuture} />
        {[
          [148669, m.raw],
          [120917, m.clean],
          [119, t.features],
          [5, m.folds + " · 1990–2022"],
          [fullTest.total, m.untouched],
        ].map(([n, label]) => (
          <View key={label} style={[s.row, s.divider, { paddingBottom: 10 }]}>
            <Txt bold style={{ width: 78, color: c.blue }}>
              {Number(n).toLocaleString(t.lang)}
            </Txt>
            <Txt style={[s.sub, s.grow]}>{label}</Txt>
          </View>
        ))}
        <Txt style={{ lineHeight: 22 }}>
          {m.leakage} {m.leakageDetail}
        </Txt>
        <SectionTitle index={4} title={m.accuracyYear} />
        <View style={s.panel}>
          <Trend
            percentTicks={[65.8, 66, 66.2, 66.4, 66.6]}
            points={[66.01, 66.48, 66.09, 65.96].map((y, i) => ({
              x: String(2023 + i) + (i === 3 ? "*" : ""),
              y,
              label: t.pct(y, 2),
            }))}
          />
          <Txt style={s.sub}>
            2026* · ROC–AUC {t.num(0.733, 3)} · {m.partial}
          </Txt>
        </View>
        <SectionTitle index={5} title={m.drives} />
        {features.map(([name, v]) => (
          <View key={name} style={{ gap: 8 }}>
            <View style={s.between}>
              <Txt style={s.grow}>{name}</Txt>
              <Txt bold>{t.pct(v)}</Txt>
            </View>
            <Meter value={v / 22.1} color={c.blue} />
          </View>
        ))}
        <Txt style={s.sub}>{m.importanceNote}</Txt>
        <SectionTitle index={6} title={m.confidenceAnalysis} />
        <View style={s.panel}>
          <Txt muted>{m.minimum}</Txt>
          <Chips
            value={threshold}
            options={Object.keys(levels).map((k) => [k, "≥" + t.pct(Number(k), 0)])}
            onChange={set}
          />
          {(
            [
              [m.accuracy, accuracy, c.accent],
              [m.coverage, coverage, c.blue],
            ] as const
          ).map(([label, v, color]) => (
            <View key={label} style={{ gap: 9 }}>
              <View style={s.between}>
                <Txt style={s.grow}>{label}</Txt>
                <Txt bold style={{ color }}>
                  {t.pct(v)}
                </Txt>
              </View>
              <Meter value={v / 100} color={color} />
            </View>
          ))}
          <Txt style={s.sub}>{m.coverageNote}</Txt>
          <Txt style={s.sub}>
            {m.error} · {t.num(0.0052, 4)}
          </Txt>
          <Txt style={s.sub}>{m.calibration}</Txt>
        </View>
        <Txt style={{ lineHeight: 22 }}>
          {m.guarantee}
          {m.disclaimer}
        </Txt>
      </Page>
    </Frame>
  );
}
