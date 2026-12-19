import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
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
  Txt,
  Tap,
  Surface,
  Status,
  Chips,
  useWidth,
  fill,
} from "@/components/ui";
import { Duel } from "@/components/duel";
import { Filters } from "@/components/filters";
import { useT } from "@/i18n";
import { client, demoSchedule, useFeed, useClock } from "@/services/feed";
import { useSettings } from "@/store";
import { prime } from "@/schemas";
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
            <Txt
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
            </Txt>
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
                <Txt
                  bold
                  muted
                  style={{ fontSize: 10, textTransform: "uppercase" }}
                >
                  {t.date(e.date, { day: undefined, month: "short" }, true)}
                </Txt>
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
              {perf.correct} / {perf.count} {t.history.correct}
            </Txt>
          </View>
          <Txt style={[s.head, { color: c.accent }]}>
            {t.pct(perf.accuracy, 2)}
          </Txt>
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
  const days = Array.from(new Set(matches.map((m) => day(m, t.zone))));
  const active = days.includes(date) ? date : "";
  const list = filterMatches(matches, f, Object.keys(favorites))
    .filter((m) => !active || day(m, t.zone) === active)
    .sort((a, b) => b.match_strength - a.match_strength);
  return (
    <Frame section={t.match.matches}>
      <Page refresh={refresh} refreshing={pulling}>
        <Status q={q} />
        {q.data &&
          (matches.length ? (
            <>
              <Heading suffix={(demoSchedule ? "DEMO" : "ATP TOUR") + "  /  " + list.length}>
                {t.match.upcoming}
              </Heading>
              <Chips
                options={[
                  ["", t.all],
                  ...days.map((d) => [
                    d,
                    d === "tba"
                      ? t.noTime
                      : t.date(d, { weekday: "short" }, true),
                  ]),
                ]}
                value={active}
                onChange={setDate}
              />
              <Filters
                items={matches}
                value={f}
                set={set}
                dateLabel={
                  active
                    ? active === "tba"
                      ? t.noTime
                      : t.date(active, { weekday: "short" }, true)
                    : undefined
                }
                clearDate={() => setDate("")}
              />
              {!list.length && <Txt muted>{t.history.none}</Txt>}
              {list.map((m) => (
                <Duel key={m.match_id} m={q.data!.predictions[m.match_id]} />
              ))}
            </>
          ) : (
            <Calendar now={now} />
          ))}
        {q.data && !demoSchedule && (
          <Txt style={s.sub}>
            {t.updated} ·{" "}
            {t.date(q.data.generated_at_utc, {
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Txt>
        )}
      </Page>
    </Frame>
  );
}
