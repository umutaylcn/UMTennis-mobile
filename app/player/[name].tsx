import { useMemo, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useFeed } from "@/services/feed";
import {
  Frame,
  Page,
  Txt,
  Chips,
  Tag,
  Status,
  Favorite,
  Heading,
} from "@/components/ui";
import { Portrait } from "@/components/duel";
import { Trend } from "@/charts/Trend";
import { useTheme } from "@/theme";
import { normalizeSearchText } from "@/data/search";
import { surfaces, type Surface } from "@/schemas";
import { useT } from "@/i18n";
export default function Player() {
  const { c, s, tint } = useTheme();

  const { name } = useLocalSearchParams<{ name: string }>(),
    t = useT(),
    q = useFeed("elo-archive"),
    a = q.data;
  const [dim, select] = useState<Surface>("Overall");
  const current = a?.current;
  const records = useMemo(() => {
    if (!a || !current) return null;
    const slug = normalizeSearchText(name);
    const find = <T extends [string, ...unknown[]]>(rows: T[]) =>
      rows.find((r) => r[0] === name) ??
      rows.find((r) => normalizeSearchText(r[0]) === slug);
    return {
      current: find(current),
      seasons: Object.entries(a.seasons).map(([x, rows]) => ({
        x,
        values: find(rows)?.slice(1) as (number | null)[] | undefined,
      })),
      peaks: surfaces.map((d) => find(a.peaks[d])),
    };
  }, [a, current, name]);
  const points =
    records?.seasons.flatMap((row) => {
      const y = row.values?.[surfaces.indexOf(dim)];
      return y == null ? [] : [{ x: row.x, y, label: t.num(y) + " Elo" }];
    }) ?? [];
  return (
    <Frame title={t.player} action={<Favorite name={name} />}>
      <Page refresh={() => q.refetch()} refreshing={q.isRefetching}>
        <LinearGradient
          colors={[c.cool, c.panel]}
          style={[
            s.panel,
            { overflow: "hidden", minHeight: 165, justifyContent: "center" },
          ]}
        >
          <View
            style={{
              position: "absolute",
              right: 0,
              width: "46%",
              height: "100%",
              bottom: 0,
            }}
          >
            <Portrait name={name} side="right" />
          </View>
          <Txt style={[s.hero, { width: "65%", fontSize: 36, lineHeight: 39 }]}>
            {name}
          </Txt>
          {!!records?.current && (
            <Tag>
              {t.elo.current} · {Math.round(records.current[1])} Elo
            </Tag>
          )}
        </LinearGradient>
        <Status q={q} />
        {!!records && (
          <>
            <Heading>{t.elo.season} · Elo</Heading>
            <Chips
              value={dim}
              onChange={(v) => select(v as Surface)}
              options={surfaces.map((d) => [d, t.label(d)])}
            />
            {points.length ? (
              <View style={s.panel}>
                <Trend key={dim} points={points} color={tint(dim)} />
                <Txt style={s.sub}>{t.elo.yearEnd}</Txt>
              </View>
            ) : (
              <Txt muted>{t.match.noData}</Txt>
            )}
            <Heading>{t.elo.peaks}</Heading>
            {surfaces.map((d, i) => (
              <View key={d} style={[s.row, s.divider, { paddingBottom: 12 }]}>
                <Txt bold style={{ color: tint(d), flex: 1 }}>
                  {t.label(d)}
                </Txt>
                <Txt muted>{records.peaks[i]?.[2]}</Txt>
                <Txt bold>{t.num(records.peaks[i]?.[1])}</Txt>
              </View>
            ))}
            <Txt style={s.sub}>{t.elo.peakRule}</Txt>
          </>
        )}
      </Page>
    </Frame>
  );
}
