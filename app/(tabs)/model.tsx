import { useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { Frame, Page, Tag, Txt, Heading, Chips, Meter } from "@/components/ui";
import { Trend } from "@/charts/Trend";
import { benchmarks, comparisonCopy, position, ticks } from "@/data/benchmarks";
import { useT } from "@/i18n";
import { useTheme, font } from "@/theme";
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
          <Tag>{t.about}</Tag>
          <Txt
            style={{ fontFamily: font.italic, fontSize: 61, lineHeight: 69 }}
          >
            {t.pct(66.19, 2)}
          </Txt>
          <Txt bold>
            {t.test} · 2023–2025 · {t.num(7892)} {m.matches}
          </Txt>
          <View style={s.between}>
            {[
              ["ROC–AUC", 0.726],
              ["Log loss", 0.608],
              ["Brier", 0.211],
            ].map(([label, v]) => (
              <View key={label} style={{ gap: 3 }}>
                <Txt style={s.sub}>{label}</Txt>
                <Txt bold>{t.num(Number(v), 3)}</Txt>
              </View>
            ))}
          </View>
        </LinearGradient>
        <Txt style={{ lineHeight: 22 }}>{m.heroIntro}</Txt>
        <Benchmarks />
        <Heading>{m.architecture}</Heading>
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
            [40, "Logistic Regression", m.logistic],
          ].map(([v, name, description]) => (
            <View key={v} style={{ gap: 5 }}>
              <View style={s.row}>
                <Txt
                  bold
                  style={{ color: v === 60 ? c.accent : c.blue, fontSize: 20 }}
                >
                  {v}%
                </Txt>
                <Txt bold>{name}</Txt>
              </View>
              <Txt style={s.sub}>{description}</Txt>
            </View>
          ))}
          <Txt>{m.final}</Txt>
        </View>
        <Heading>{m.neverFuture}</Heading>
        {[
          [148669, m.raw],
          [120917, m.clean],
          [119, t.features],
          [5, "Time-series CV · 1990–2022"],
          [7892, m.untouched],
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
        <Heading>{m.accuracyYear}</Heading>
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
        <Heading>{m.drives}</Heading>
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
        <Heading>{m.confidenceAnalysis}</Heading>
        <View style={s.panel}>
          <Txt muted>{m.minimum}</Txt>
          <Chips
            value={threshold}
            options={Object.keys(levels).map((k) => [k, "≥" + k + "%"])}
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
                <Txt>{label}</Txt>
                <Txt bold style={{ color }}>
                  {t.pct(v)}
                </Txt>
              </View>
              <Meter value={v / 100} color={color} />
            </View>
          ))}
          <Txt style={s.sub}>
            Expected Calibration Error · {t.num(0.0052, 4)}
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

function Benchmarks() {
  const { c, s } = useTheme();
  const t = useT();
  const copy = comparisonCopy[t.lang];
  return (
    <>
      <Heading>{copy[0]}</Heading>
      <View style={[s.panel, { gap: 16 }]}>
        <Tag>2023–2025</Tag>
        {benchmarks.map(({ label, total, baseline, model }) => {
          const low = baseline * 100 / total;
          const high = model * 100 / total;
          return (
            <View key={label} style={{ gap: 10, paddingTop: 12, borderTopWidth: 1, borderColor: c.line }}>
              <View style={[s.between, { flexWrap: "wrap", gap: 4 }]}>
                <Txt bold style={{ color: c.accent }}>+{t.num(high - low, 2)} {copy[3]}</Txt>
                <Txt style={s.sub}>{t.num(total)} {t.model.matches}</Txt>
              </View>
              <View style={s.between}>
                <View style={{ flex: 1 }}>
                  <Txt style={s.sub}>{copy[label]}</Txt>
                  <Txt bold style={{ fontSize: 21 }}>{t.pct(low, 2)}</Txt>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Txt style={s.sub}>UMTennis</Txt>
                  <Txt bold style={{ fontSize: 21, color: c.accent }}>{t.pct(high, 2)}</Txt>
                </View>
              </View>
              <View aria-hidden>
                <View style={{ marginVertical: 8, height: 3, backgroundColor: c.line }}>
                  <LinearGradient
                    colors={[c.muted, c.accent]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ position: "absolute", left: position(low), right: position(ticks[0] + ticks[3] - high), height: 3 }}
                  />
                  {[low, high].map((rate, index) => (
                    <View key={rate} style={{
                      position: "absolute", left: position(rate), marginLeft: -6, top: -4.5,
                      width: 12, height: 12, borderRadius: 6, backgroundColor: index ? c.accent : c.muted,
                    }} />
                  ))}
                </View>
                <View style={s.between}>
                  {ticks.map(tick => <Txt key={tick} style={s.sub}>{tick}%</Txt>)}
                </View>
              </View>
              <Txt bold>+{model - baseline} {copy[5]}</Txt>
            </View>
          );
        })}
        <Txt style={s.sub}>{copy[4]}</Txt>
      </View>
    </>
  );
}
