import { useMemo, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useFeed } from "@/services/feed";
import {
  Frame,
  useWidth,
  Page,
  Txt,
  Chips,
  Tag,
  Status,
  Favorite,
  Heading,
} from "@/components/ui";
import { PlayerName } from "@/components/PlayerName";
import { nameLines } from "@/utils/playerNames";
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
  const width = useWidth();
  const portraitHeight = Math.round(Math.max(195, Math.min(275, width * 0.61)));
  const textWidth = Math.floor(width * 0.5) - 16;
  const size = width < 325 ? 31 : 36;
  const { fontScale } = useWindowDimensions();
  const lines = nameLines(name, size * Math.min(1.6, fontScale), textWidth);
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
            {
              overflow: "hidden",
              minHeight: portraitHeight,
              justifyContent: "center",
            },
          ]}
        >
          <View
            style={{
              position: "absolute",
              right: 0,
              width: "50%",
              height: portraitHeight,
              bottom: 0,
            }}
          >
            <Portrait
              name={name}
              side="right"
              portraitHeight={portraitHeight}
            />
          </View>
          <PlayerName
            lines={lines}
            width={textWidth}
            size={size}
            lineHeight={size + 3}
            italic
          />
          {!!records?.current && (
            <View style={{ width: textWidth }}>
              <Tag>
                {t.elo.current} · {Math.round(records.current[1])} Elo
              </Tag>
            </View>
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
