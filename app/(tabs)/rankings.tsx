import { useTabMotion } from "@/components/motion";
import { useMemo, useState, useRef } from "react";
import { View, FlatList } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useScrollToTop } from "expo-router";
import { ChevronRight, Crown } from "@/components/icons";
import { useT } from "@/i18n";
import {
  Frame,
  useWidth,
  Txt,
  Tag,
  SearchBox,
  Chips,
  Tap,
  Status,
} from "@/components/ui";
import { SeasonSelect } from "@/components/SeasonSelect";
import { Portrait } from "@/components/duel";
import { useTheme, font } from "@/theme";
import { useFeed } from "@/services/feed";
import { rank } from "@/utils/tennis";
import { surfaces, type Surface } from "@/schemas";
export default function Rankings() {
  const { c, s, tint } = useTheme();

  const podiumHeight = Math.round(
    Math.max(125, Math.min(175, useWidth() * 0.39)),
  );
  const t = useT(),
    l = t.elo,
    q = useFeed("elo-archive"),
    data = q.data;
  const [query, search] = useState(""),
    [period, choose] = useState("current"),
    [surface, change] = useState<Surface>("Overall");
  const all = useMemo(
    () => (data ? rank(data, period, surface, query) : []),
    [query, period, surface, data],
  );
  const listRef = useRef<FlatList<(typeof all)[number]>>(null);
  useScrollToTop(listRef);
  const onScroll = useTabMotion();
  const podium = !query.trim() && all.length >= 3,
    peaks = period === "peaks";
  const years = Object.keys(data?.seasons ?? {}).sort(
    (a, b) => Number(b) - Number(a),
  );
  const show = (name: string) =>
    router.push({ pathname: "/player/[name]", params: { name } });
  return (
    <Frame section={t.labels.rankings}>
      <FlatList
        ref={listRef}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => q.refetch()}
        refreshing={q.isRefetching}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { gap: 0 }]}
        keyExtractor={(row) => row.rank + "-" + row.name}
        data={podium ? all.slice(3) : all}
        ListHeaderComponent={
          <View style={{ gap: 10, paddingBottom: 8 }}>
            <View style={s.between}>
              <Txt
                accessibilityRole="header"
                style={[s.head, s.grow, { fontSize: 32, lineHeight: 37 }]}
              >
                {l.heading}
              </Txt>
              <Tag color={tint(surface)}>{t.label(surface)}</Tag>
            </View>
            <Status q={q} />
            {!!data && (
              <>
                <SeasonSelect years={years} period={period} choose={choose} />
                <Chips
                  options={surfaces.map((z) => [z, t.label(z)])}
                  value={surface}
                  onChange={(v) => change(v as Surface)}
                />
                <View style={s.row}>
                  <SearchBox
                    value={query}
                    onChange={search}
                    placeholder={l.search}
                  />
                </View>
                {podium && (
                  <View
                    style={[
                      s.row,
                      { gap: 5, alignItems: "flex-end", marginTop: 6 },
                    ]}
                  >
                    {[1, 0, 2].map((i) => {
                      const r = all[i],
                        height = podiumHeight + (i ? 0 : 20),
                        color = [c.gold, c.silver, c.bronze][i];
                      return (
                        <Tap
                          key={i}
                          style={{ flex: 1 }}
                          onPress={() => show(r.name)}
                        >
                          <View
                            style={[s.center, { height, overflow: "hidden" }]}
                          >
                            <Portrait name={r.name} portraitHeight={height} />
                          </View>
                          <LinearGradient
                            colors={[color + "38", c.panel]}
                            style={{
                              borderRadius: 13,
                              borderTopWidth: 2,
                              borderColor: color,
                              paddingVertical: 9,
                              paddingHorizontal: 3,
                              alignItems: "center",
                              gap: 4,
                              minHeight: i ? 106 : 119,
                            }}
                          >
                            <View style={[s.row, { gap: 3 }]}>
                              {!i && <Crown size={13} color={color} />}
                              <Txt bold style={{ color, fontSize: 13 }}>
                                #{i + 1}
                              </Txt>
                            </View>
                            <Txt
                              bold
                              style={{ fontSize: 12, textAlign: "center" }}
                            >
                              {r.name}
                            </Txt>
                            <Txt
                              style={{
                                fontFamily: font.title,
                                fontSize: 24,
                                color,
                              }}
                            >
                              {Math.round(r.value)}
                            </Txt>
                            {peaks && <Txt style={s.sub}>{r.year}</Txt>}
                          </LinearGradient>
                        </Tap>
                      );
                    })}
                  </View>
                )}
                <Txt style={s.sub}>
                  {peaks
                    ? l.peakRule
                    : period === "current"
                      ? l.currentRule
                      : l.yearEnd}{" "}
                  {l.data} · {t.date(data.stateAsOf, { year: "numeric" }, true)}
                </Txt>
                {all.length ? (
                  <View style={[s.between, { paddingVertical: 7 }]}>
                    <Tag color={c.muted}># {l.player}</Tag>
                    <Tag color={c.muted}>
                      {peaks ? l.peakYear + "   /   " : ""}Elo
                    </Tag>
                  </View>
                ) : (
                  <Txt muted>{l.empty}</Txt>
                )}
              </>
            )}
          </View>
        }
        renderItem={({ item: r }) => (
          <Tap
            style={[s.row, s.divider, { minHeight: 54, paddingVertical: 10 }]}
            onPress={() => show(r.name)}
          >
            <Txt
              bold
              style={{
                fontSize: 13,
                width: 37,
                color: r.rank <= 10 ? c.accent : c.muted,
              }}
            >
              {r.rank}
            </Txt>
            <Txt style={[s.grow, { fontFamily: font.medium }]}>{r.name}</Txt>
            {peaks && <Txt style={s.sub}>{r.year}</Txt>}
            <Txt bold>{Math.round(r.value)}</Txt>
            <ChevronRight size={15} color={c.muted} />
          </Tap>
        )}
      />
    </Frame>
  );
}
