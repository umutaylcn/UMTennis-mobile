import { useMemo, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { GestureDetector } from "react-native-gesture-handler";
import { Scene, useSwipePages } from "@/components/SwipePages";
import { TabSwipe } from "@/components/motion";
import { SeasonSelect } from "@/components/SeasonSelect";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useFeed, useClock, demoSchedule } from "@/services/feed";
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
  Tap,
  Meter,
  Surface,
} from "@/components/ui";
import { PlayerName } from "@/components/PlayerName";
import { nameLines } from "@/utils/playerNames";
import { Portrait, openMatch } from "@/components/duel";
import { ChevronRight } from "@/components/icons";
import { FormStrip, MatchHistory } from "@/components/ProfileHistory";
import { Trend } from "@/charts/Trend";
import { useTheme, font } from "@/theme";
import { useT } from "@/i18n";
import { visibleUpcomingMatches } from "@/data/upcoming-filter";
import historyIndex from "@/data/profile-results.json";
import {
  dimensions,
  playerRatings,
  playerMatches,
  filterHistory,
  matchSeason,
  historySurfaces,
  playerKey,
  performance,
  record,
  type PlayerMatch,
  type Ratings,
} from "@/profile";

function Hero({ name, rating }: { name: string; rating?: Ratings[number] }) {
  const { s, c } = useTheme(),
    t = useT(),
    width = useWidth();
  const height = Math.round(Math.max(195, Math.min(275, width * 0.61)));
  const textWidth = Math.floor(width * 0.5) - 16;
  const { fontScale } = useWindowDimensions();
  const size = width < 325 ? 31 : 37;
  const lines = nameLines(name, size * Math.min(1.6, fontScale), textWidth);
  return (
    <LinearGradient
      colors={[c.panel, c.wash, c.cool]}
      start={{ x: 0, y: 0.35 }}
      end={{ x: 1, y: 0.95 }}
      style={[
        s.panel,
        {
          overflow: "hidden",
          minHeight: height,
          justifyContent: "center",
          gap: 15,
        },
      ]}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: "100%",
          height: "100%",
        }}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 360 220"
          preserveAspectRatio="none"
        >
          <Path
            d="M75 248L275 -10M160 238L328 -20M345 240L378 48M120 189L372 189M220 61L370 61M252 63L174 188"
            fill="none"
            stroke={c.accent}
            strokeOpacity={0.14}
            strokeWidth={1.5}
          />
        </Svg>
      </View>
      <View
        style={{
          position: "absolute",
          right: 0,
          width: "50%",
          height,
          bottom: 0,
        }}
      >
        <Portrait name={name} side="right" portraitHeight={height} />
      </View>
      <View style={{ width: textWidth, gap: 12 }}>
        {rating?.rank != null && (
          <View
            style={{
              alignSelf: "flex-start",
              borderRadius: 7,
              backgroundColor: c.accent,
              paddingVertical: 4,
              paddingHorizontal: 8,
            }}
          >
            <Txt bold style={{ color: c.bg, fontSize: 12 }}>
              #{rating.rank} · Elo
            </Txt>
          </View>
        )}
        <PlayerName
          lines={lines}
          width={textWidth}
          size={size}
          lineHeight={size + 3}
          italic
        />
        {rating?.value != null && (
          <View style={[s.row, { gap: 7, flexWrap: "wrap" }]}>
            <Txt
              style={{ fontFamily: font.title, fontSize: 28, color: c.leader }}
            >
              {t.num(rating.value)}
            </Txt>
            <Txt muted bold style={{ fontSize: 12 }}>
              UMTennis Elo
            </Txt>
          </View>
        )}
      </View>
    </LinearGradient>
  );
}

function EloPanel({ ratings, date }: { ratings: Ratings; date: string }) {
  const t = useT(),
    { s, c, tint } = useTheme();
  const [dim, select] = useState("Overall");
  const points = ratings
    .find((r) => r.surface === dim)!
    .points.map((p) => ({ ...p, label: t.num(p.y) + " Elo" }));
  const peaks = ratings.filter((r) => r.peak);
  const seasons = ratings.filter((r) => !r.peak && r.bestSeason);
  const table = (rows: Ratings, fallback: boolean) =>
    rows.length > 0 && (
      <View style={{ gap: 10 }}>
        <Heading>{fallback ? t.seasonBest : t.elo.peaks}</Heading>
        <View style={[s.panel, { gap: 0, paddingVertical: 6 }]}>
          {rows.map((r) => (
            <View key={r.surface} style={[s.row, s.divider, { minHeight: 46 }]}>
              <Txt
                bold
                style={[s.grow, { fontSize: 14, color: tint(r.surface) }]}
              >
                {t.label(r.surface)}
              </Txt>
              <Txt style={s.sub}>{r.peak?.year ?? r.bestSeason?.x}</Txt>
              <Txt
                bold
                style={{ fontSize: 17, minWidth: 54, textAlign: "right" }}
              >
                {t.num(r.peak?.value ?? r.bestSeason?.y)}
              </Txt>
            </View>
          ))}
        </View>
        <Txt style={s.sub}>{fallback ? t.seasonNote : t.elo.peakRule}</Txt>
      </View>
    );
  return (
    <>
      {ratings.some((r) => r.value != null) && (
        <View style={{ gap: 9 }}>
          <Heading suffix={t.date(date, { year: "numeric" }, true)}>
            {t.elo.current}
          </Heading>
          <View style={[s.panel, { gap: 8 }]}>
            {ratings.map((r) => (
              <View key={r.surface} style={[s.row, { minHeight: 28 }]}>
                <Txt
                  bold
                  style={[s.grow, { fontSize: 14, color: tint(r.surface) }]}
                >
                  {t.label(r.surface)}
                </Txt>
                <Txt style={[s.sub, { color: c.muted }]}>
                  {r.rank ? "#" + r.rank : "—"}
                </Txt>
                <Txt bold style={{ minWidth: 54, textAlign: "right" }}>
                  {t.num(r.value)}
                </Txt>
              </View>
            ))}
          </View>
        </View>
      )}
      {table(peaks, false)}
      {table(seasons, true)}
      <Heading>{t.elo.season} · Elo</Heading>
      <Chips
        value={dim}
        onChange={select}
        options={dimensions.map((d) => [d, t.label(d)])}
      />
      {points.length ? (
        <View style={s.panel}>
          <Trend key={dim} points={points} color={tint(dim)} />
          <Txt style={s.sub}>{t.elo.yearEnd}</Txt>
        </View>
      ) : (
        <Txt muted>{t.match.noData}</Txt>
      )}
    </>
  );
}

function StatsPanel({ matches }: { matches: PlayerMatch[] }) {
  const t = useT(),
    { s, c, tint } = useTheme();
  const [window, change] = useState("all");
  const { stats, rate, wins, losses, breakdown } = useMemo(() => {
    const slice = window === "all" ? matches : matches.slice(0, Number(window));
    return {
      stats: performance(slice),
      ...record(slice),
      breakdown: historySurfaces(slice).map((surface) => ({
        surface,
        rec: record(slice.filter((m) => m.surface === surface)),
      })),
    };
  }, [matches, window]);
  if (!matches.length) return <Txt muted>{t.match.noData}</Txt>;
  return (
    <>
      <Chips
        value={window}
        onChange={change}
        options={[
          ["all", t.all],
          ["10", t.match.last10],
          ["5", t.match.last5],
        ]}
      />
      <View style={s.panel}>
        <View style={s.between}>
          <View style={[s.grow, { gap: 4 }]}>
            <Txt muted>{t.winRate}</Txt>
            <Txt bold>
              {wins} – {losses}
            </Txt>
          </View>
          <Txt
            style={{
              fontSize: 36,
              fontFamily: font.italic,
              paddingRight: 4,
              color: c.leader,
            }}
          >
            {t.pct(rate)}
          </Txt>
        </View>
        {breakdown.map(({ surface: d, rec }) => {
          if (rec.rate == null) return null;
          return (
            <View key={d} style={{ gap: 6 }}>
              <View style={s.row}>
                <View style={s.grow}>
                  <Surface name={d} />
                </View>
                <Txt style={s.sub}>
                  {rec.wins} – {rec.losses}
                </Txt>
                <Txt
                  bold
                  style={{ minWidth: 64, textAlign: "right", fontSize: 14 }}
                >
                  {t.pct(rec.rate)}
                </Txt>
              </View>
              <Meter color={tint(d)} value={rec.rate / 100} height={5} />
            </View>
          );
        })}
      </View>
      <Heading>{t.perMatch}</Heading>
      {stats.some((r) => r.count) ? (
        <View style={s.panel}>
          {stats.map(({ metric, count, average }, i) => (
            <View key={metric} style={[s.between, { minHeight: 32 }]}>
              <Txt style={[s.grow, { fontSize: 14 }]}>
                {t.match[metric]} <Txt style={s.sub}>({count})</Txt>
              </Txt>
              <Txt bold style={{ fontSize: 17 }}>
                {i < 2 ? t.num(average, 2) : t.pct(average)}
              </Txt>
            </View>
          ))}
          <Txt style={s.sub}>{t.sampleNote}</Txt>
        </View>
      ) : (
        <Txt muted>{t.match.noData}</Txt>
      )}
      <Txt style={s.sub}>{t.recordScope}</Txt>
    </>
  );
}

export default function Player() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { s, c } = useTheme(),
    t = useT();
  const elo = useFeed("elo-archive"),
    previous = useFeed("previous"),
    upcoming = useFeed("upcoming"),
    now = useClock();
  const labels = [t.overview, t.match.matches, t.playerStats, "Elo"];
  const [tab, setTab] = useState(0);
  const [width, setWidth] = useState(
    Math.min(useWindowDimensions().width, 820),
  );
  const { pan, position, from, to } = useSwipePages(
    tab,
    labels.length,
    width,
    setTab,
  );
  const [season, setSeason] = useState("all");
  const [surface, setSurface] = useState("Overall");
  const ratings = useMemo(
    () => elo.data && playerRatings(name, elo.data),
    [elo.data, name],
  );
  const matches = useMemo(
    () => playerMatches(name, previous.data?.matches ?? [], historyIndex),
    [name, previous.data],
  );
  const years = useMemo(
    () => [...new Set(matches.map(matchSeason))].sort().reverse(),
    [matches],
  );
  const seasonMatches = useMemo(
    () => filterHistory(matches, season),
    [matches, season],
  );
  const courts = useMemo(() => historySurfaces(seasonMatches), [seasonMatches]);
  const selectedCourt = courts.includes(surface) ? surface : "Overall";
  const filtered = useMemo(
    () => filterHistory(seasonMatches, "all", selectedCourt),
    [seasonMatches, selectedCourt],
  );
  const seasonPicker = years.length > 1 && (
    <SeasonSelect
      history
      years={years}
      period={season}
      choose={(year) => {
        setSeason(year);
        setSurface("Overall");
      }}
    />
  );
  const next = visibleUpcomingMatches(
    upcoming.data?.matches ?? [],
    previous.data?.matches ?? [],
    now,
  )
    .filter((m) =>
      [m.p1_name, m.p2_name].some((n) => playerKey(n) === playerKey(name)),
    )
    .sort(
      (a, b) => Date.parse(a.start_time_utc) - Date.parse(b.start_time_utc),
    )[0];
  const feeds = [elo, previous, upcoming];
  const contents = [
    <>
      {season === "all" && <FormStrip matches={matches} />}
      {season === "all" && (
        <>
          {next && (
            <Tap
              onPress={() =>
                openMatch(upcoming.data!.predictions[next.match_id])
              }
              style={[s.panel, s.row, { paddingVertical: 11 }]}
            >
              <View style={[s.grow, { gap: 5 }]}>
                <Tag>
                  {demoSchedule ? "DEMO · " : ""}
                  {t.next}
                </Tag>
                <Txt bold>
                  vs{" "}
                  {playerKey(next.p1_name) === playerKey(name)
                    ? next.p2_name
                    : next.p1_name}
                </Txt>
                <Txt style={s.sub}>
                  {next.tournament_name} · {t.label(next.round)} ·{" "}
                  {t.start(next)}
                </Txt>
              </View>
              <ChevronRight size={17} color={c.accent} />
            </Tap>
          )}
        </>
      )}
      {seasonPicker}
      <MatchHistory key={season} matches={seasonMatches} name={name} grouped />
    </>,
    <>
      {seasonPicker}
      {courts.length > 0 && (
        <Chips
          wrap
          options={["Overall", ...courts].map((d) => [d, t.label(d)])}
          value={selectedCourt}
          onChange={setSurface}
        />
      )}
      <MatchHistory
        key={season + selectedCourt}
        name={name}
        matches={filtered}
        grouped={false}
      />
    </>,
    <>
      {seasonPicker}
      <StatsPanel matches={seasonMatches} />
    </>,
    ratings && elo.data && (
      <EloPanel ratings={ratings} date={elo.data.stateAsOf} />
    ),
  ];
  return (
    <Frame title={t.player} action={<Favorite name={name} />}>
      <TabSwipe.Provider value={pan}>
        <GestureDetector gesture={pan}>
          <View
            style={{ flex: 1, overflow: "hidden" }}
            onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          >
            {contents.map((content, page) => (
              <Scene
                key={page}
                index={page}
                width={width}
                position={position}
                from={from}
                to={to}
                focused={tab === page}
              >
                <Page
                  resetKey={page === 3 ? name : name + season}
                  stickyHeaderIndices={[1]}
                  refresh={() => feeds.forEach((q) => void q.refetch())}
                  refreshing={feeds.some((q) => q.isRefetching)}
                >
                  <Hero name={name} rating={ratings?.[0]} />
                  <View>
                    <View
                      style={[
                        s.row,
                        s.divider,
                        { backgroundColor: c.bg, gap: 0 },
                      ]}
                    >
                      {labels.map((label, i) => (
                        <Tap
                          key={i}
                          accessibilityRole="tab"
                          accessibilityState={{ selected: page === i }}
                          onPress={() => setTab(i)}
                          feedback
                          style={[
                            s.center,
                            {
                              flex: i === 3 ? 0.6 : 1,
                              minHeight: 45,
                              paddingVertical: 8,
                              borderBottomWidth: 2,
                              borderColor:
                                i === page ? c.accent : "transparent",
                            },
                          ]}
                        >
                          <Txt
                            bold
                            style={{
                              fontSize: 13,
                              textAlign: "center",
                              color: i === page ? c.accent : c.muted,
                            }}
                          >
                            {label}
                          </Txt>
                        </Tap>
                      ))}
                    </View>
                  </View>
                  <View style={{ gap: 16 }}>
                    <Status q={page === 3 ? elo : previous} />
                    {content}
                  </View>
                </Page>
              </Scene>
            ))}
          </View>
        </GestureDetector>
      </TabSwipe.Provider>
    </Frame>
  );
}
