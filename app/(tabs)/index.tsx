import { useState, useRef } from "react";
import { View, FlatList, useWindowDimensions } from "react-native";
import { router, useScrollToTop } from "expo-router";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import {
  CalendarDays,
  ArrowUpRight,
  ChartNoAxesCombined,
} from "@/components/icons";
import {
  Frame,
  Page,
  Heading,
  Tag,
  Caps,
  Txt,
  Tap,
  Surface,
  Status,
  useWidth,
  fill,
} from "@/components/ui";
import { Duel } from "@/components/duel";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DayRail, Fixture } from "@/components/fixture";
import { useTabMotion } from "@/components/motion";
import { fixtureHeight, matchDays } from "@/utils/schedule";
import { navigationLayout } from "@/utils/navigationLayout";
import { Filters } from "@/components/filters";
import { useT } from "@/i18n";
import { client, demoSchedule, useFeed, useClock } from "@/services/feed";
import { useSettings } from "@/store";
import { prime, type Match } from "@/schemas";
import { stats, day, emptyFilter, filterMatches } from "@/utils/tennis";
import { visibleUpcomingMatches } from "@/data/upcoming-filter";
import { nextTournaments } from "@/data/tournament-calendar";
import { useTheme, font, themes, ThemeContext } from "@/theme";

function Calendar({ now }: { now: number }) {
  const { c, s } = useTheme();

  const t = useT(),
    width = useWidth(),
    q = useFeed("previous");
  const [first, ...events] = nextTournaments(now, t.zone);
  const perf = stats(q.data?.matches ?? []);
  return (
    <>
      <View style={[s.row, { gap: 8, paddingTop: 3 }]}>
        <CalendarDays size={16} color={c.muted} />
        <Txt style={[s.sub, s.grow, { fontFamily: font.medium, fontSize: 13 }]}>
          {t.match.noUpcoming}
        </Txt>
      </View>
      {first && (
        <ThemeContext.Provider value={themes.dark}>
          <View
            style={{
              borderRadius: 20,
              overflow: "hidden",
              minHeight: Math.min(288, width * 0.52),
              justifyContent: "center",
              paddingHorizontal: 18,
              paddingVertical: 19,
              gap: 12,
            }}
          >
            <Image
              source={require("../../assets/court.png")}
              style={fill}
              contentPosition={{ left: "72%", top: "50%" }}
            />
            <LinearGradient
              style={fill}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              colors={["#020919E6", "#02091977", "transparent"]}
              locations={[0, 0.52, 1]}
            />
            <View style={[s.row, { gap: 6 }]}>
              <View
                style={{
                  height: 2,
                  width: 19,
                  backgroundColor: themes.dark.c.accent,
                }}
              />
              <Tag>{first ? t.next + "  /  " + first.tier : "ATP TOUR"}</Tag>
            </View>
            <Caps
              accessibilityRole="header"
              maxFontSizeMultiplier={1.08}
              numberOfLines={2}
              adjustsFontSizeToFit
              style={[
                s.hero,
                {
                  width: "70%",
                  fontSize: Math.min(54, width * (width < 325 ? 0.094 : 0.099)),
                  lineHeight: Math.min(56, width * 0.103),
                },
              ]}
            >
              {first.name}
            </Caps>
            {first && (
              <View style={[s.row, { flexWrap: "wrap" }]}>
                <CalendarDays color={themes.dark.c.ink} size={15} />
                <Txt bold style={{ fontSize: 12 }}>
                  {t.date(first.date, { year: "numeric" }, true)}
                </Txt>
                <Surface name={first.surface} />
              </View>
            )}
          </View>
        </ThemeContext.Provider>
      )}
      {first && (
        <View style={{ gap: 3 }}>
          <Heading suffix={first.date.slice(0, 4)}>{t.calendar}</Heading>
          {events.map((e) => (
            <View
              key={e.name}
              style={[s.row, s.divider, { paddingVertical: 8, gap: 14 }]}
            >
              <View style={[s.center, { width: 40 }]}>
                <Txt style={{ fontFamily: font.title, fontSize: 23 }}>
                  {e.date.slice(-2)}
                </Txt>
                <Caps bold muted style={{ fontSize: 10 }}>
                  {t.date(e.date, { day: undefined, month: "short" }, true)}
                </Caps>
              </View>
              <View style={{ width: 1, backgroundColor: c.line, height: 31 }} />
              <View style={[s.grow, { gap: 4 }]}>
                <Txt bold style={{ fontSize: 15 }}>
                  {e.name}
                </Txt>
                <Txt style={s.sub}>{e.tier}</Txt>
              </View>
              <Surface name={e.surface} />
            </View>
          ))}
        </View>
      )}
      <Heading
        onPress={() => router.navigate("/showroom")}
        suffix={t.labels.showroom}
      >
        {t.collection}
      </Heading>
      <Duel m={prime[0]} />

      <Status q={q} />
      {!!q.data && (
        <Tap
          style={[s.between, s.panel]}
          onPress={() => router.navigate("/results")}
        >
          <ChartNoAxesCombined size={25} color={c.accent} />
          <View style={s.grow}>
            <Txt bold>{t.track}</Txt>
            <Txt style={s.sub}>
              {t.history.correctCount} · {perf.correct} / {perf.count}
            </Txt>
          </View>
          <Caps style={[s.head, { color: c.accent }]}>
            {t.pct(perf.accuracy, 2)}
          </Caps>
          <ArrowUpRight size={17} color={c.muted} />
        </Tap>
      )}
    </>
  );
}
export default function Matches() {
  const { s } = useTheme();

  const t = useT(),
    q = useFeed("upcoming"),
    now = useClock();
  const [f, set] = useState(emptyFilter),
    [date, setDate] = useState("");
  const favorites = useSettings((s) => s.favorites);
  const [pulling, setPulling] = useState(false);
  async function refresh() {
    setPulling(true);
    try {
      await q.refetch();
      if (!matches.length) {
        await client.refetchQueries({ queryKey: ["previous"], type: "active" });
      }
    } finally {
      setPulling(false);
    }
  }
  const matches = visibleUpcomingMatches(q.data?.matches ?? [], [], now);
  const filtered = filterMatches(matches, f, Object.keys(favorites));
  // Keep the selected day reachable even when a new filter has no matches on it.
  const filteredDays = matchDays(filtered, t.zone);
  const days =
    !filteredDays.length || (date && !filteredDays.includes(date))
      ? matchDays(matches, t.zone)
      : filteredDays;
  const ref = useRef<FlatList<Match>>(null);
  useScrollToTop(ref);
  const onScroll = useTabMotion();
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const gutter = Math.max(
    13,
    (width - insets.left - insets.right - 820) / 2 + 13,
  );
  const rowHeight = fixtureHeight(navigationLayout(height, insets).viewport);
  const active = days.includes(date) ? date : "";
  const list = filtered
    .filter((m) => !active || day(m, t.zone) === active)
    .sort((a, b) => b.match_strength - a.match_strength);
  const updated =
    q.data && !demoSchedule ? (
      <Txt style={s.sub}>
        {t.updated} ·{" "}
        {t.date(q.data.generated_at_utc, {
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Txt>
    ) : undefined;
  return (
    <Frame fullWidth={matches.length > 0}>
      {!q.data || !matches.length ? (
        <Page refresh={refresh} refreshing={pulling}>
          <Status q={q} />
          {!!q.data && <Calendar now={now} />}
          {updated}
        </Page>
      ) : (
        <FlatList
          ref={ref}
          data={list}
          onScroll={onScroll}
          scrollEventThrottle={32}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onRefresh={refresh}
          refreshing={pulling}
          initialNumToRender={7}
          windowSize={5}
          keyExtractor={(m) => String(m.match_id)}
          contentContainerStyle={{ paddingBottom: 28 }}
          ListHeaderComponentStyle={{ marginHorizontal: gutter }}
          ListHeaderComponent={
            <View style={{ gap: 4, paddingBottom: 8 }}>
              {(q.isError || q.isPending) && <Status q={q} />}
              <Filters
                items={
                  active
                    ? matches.filter((m) => day(m, t.zone) === active)
                    : matches
                }
                value={f}
                set={set}
                heading={
                  <View style={[s.row, s.grow, { paddingLeft: 4, gap: 7 }]}>
                    <Caps
                      accessibilityRole="header"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[s.head, { fontSize: 23, flexShrink: 1 }]}
                    >
                      {t.match.upcoming}
                    </Caps>
                    <Txt bold muted style={{ fontSize: 11 }}>
                      {demoSchedule ? "DEMO · " : ""}
                      {list.length}
                    </Txt>
                  </View>
                }
                clearDate={() => setDate("")}
              />
              <DayRail days={days} value={active} onChange={setDate} />
            </View>
          }
          ListEmptyComponent={
            <Txt style={{ marginHorizontal: gutter }} muted>
              {t.history.none}
            </Txt>
          }
          renderItem={({ item }) => (
            <Fixture
              m={q.data!.predictions[item.match_id]}
              height={rowHeight}
              gutter={gutter}
            />
          )}
          ItemSeparatorComponent={Gap}
          ListFooterComponent={updated}
          ListFooterComponentStyle={{
            paddingTop: 10,
            marginHorizontal: gutter,
          }}
        />
      )}
    </Frame>
  );
}

function Gap() {
  return <View style={{ height: 7 }} />;
}
