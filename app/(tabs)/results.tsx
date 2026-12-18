import { memo, useMemo, useState, useCallback } from "react";
import {
  View,
  SectionList,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { Check, X } from "@/components/icons";
import Svg, { Path, Rect } from "react-native-svg";
import { useTheme, font } from "@/theme";
import { useFeed } from "@/services/feed";
import { useSettings } from "@/store";
import { useT } from "@/i18n";
import { emptyFilter, filterMatches, stats } from "@/utils/tennis";
import {
  resultSections,
  sideStats,
  type TournamentSection,
} from "@/utils/results";
import { Frame, Txt, Tap, Status } from "@/components/ui";
import { Filters } from "@/components/filters";
import type { Result } from "@/schemas";

type Verdict = ReturnType<typeof sideStats>["verdict"];
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  inset: { paddingHorizontal: 18 },
  line: { borderBottomWidth: StyleSheet.hairlineWidth },
  center: { alignItems: "center", justifyContent: "center" },
  tabular: { textAlign: "right", fontVariant: ["tabular-nums"] },
});
function useColumns() {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 365;
  const stacked = fontScale > 1.16 || width < 310;
  return useMemo(
    () => ({
      compact,
      stacked,
      dateWidth: compact ? 52 : 63,
      percentage: Math.round(
        (compact ? 54 : 64) * Math.min(1.25, Math.max(1, fontScale)),
      ),
      score: compact ? 32 : 38,
      mark: compact ? 24 : 29,
    }),
    [compact, stacked, fontScale],
  );
}
function VerdictMark({
  value,
  small = false,
}: {
  value: Verdict;
  small?: boolean;
}) {
  const { c } = useTheme();
  const size = small ? 15 : 22;
  const color =
    value === "void" ? c.muted : value === "correct" ? c.positive : c.red;
  const Icon = value === "correct" ? Check : X;
  return (
    <View
      style={[
        styles.center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
    >
      {value === "void" ? (
        <View
          style={{ width: size * 0.46, height: 2, backgroundColor: c.panel }}
        />
      ) : (
        <Icon size={size * 0.7} strokeWidth={3} color={c.panel} />
      )}
    </View>
  );
}
type Columns = ReturnType<typeof useColumns>;
function Tournament({
  section,
  columns,
}: {
  section: TournamentSection;
  columns: Columns;
}) {
  const { c, s, tint } = useTheme(),
    t = useT(),
    { percentage, score, mark } = columns;
  const court = tint(section.surface);
  return (
    <View>
      <View
        style={[
          styles.inset,
          styles.row,
          styles.line,
          {
            borderColor: c.line,
            backgroundColor: c.raised,
            paddingVertical: 10,
          },
        ]}
      >
        <Svg width={30} height={22} viewBox="0 0 32 22" fill="none">
          <Rect x="1" y="1" width="30" height="20" rx="3" fill={court} />
          <Path
            d="M1 5H31M1 17H31M8 5V17M24 5V17M8 11H24M16 1V21"
            stroke={c.raised}
            strokeWidth={1.35}
          />
        </Svg>
        <View style={[s.grow, { marginLeft: 10, gap: 2 }]}>
          <Txt accessibilityRole="header" bold style={{ fontSize: 15 }}>
            {section.title}
          </Txt>
          <Txt muted style={{ fontSize: 11 }}>
            {t.label(section.surface)} · {section.year}
          </Txt>
        </View>
        <Txt
          muted
          bold
          maxFontSizeMultiplier={1.25}
          style={{ width: percentage, textAlign: "right", fontSize: 11 }}
        >
          {t.forecast}
        </Txt>
        <Txt
          muted
          bold
          maxFontSizeMultiplier={1.2}
          style={{ width: score, textAlign: "center", fontSize: 11 }}
        >
          {t.sets}
        </Txt>
        <View style={{ width: mark }} />
      </View>
    </View>
  );
}
function Detail({ m }: { m: Result }) {
  const t = useT(),
    { c, s } = useTheme();
  const { verdict } = sideStats(m);
  const when = (v: string) =>
    t.date(v, { year: "numeric", hour: "2-digit", minute: "2-digit" });
  const status =
    m.match_status === "retirement"
      ? t.retired
      : verdict === "void"
        ? t.disqualified
        : null;
  const prior = m.round_at_prediction;
  const sentence = (text: string) =>
    text[0].toLocaleUpperCase(t.lang) + text.slice(1).toLocaleLowerCase(t.lang);
  const fields = [
    [t.match.ourPick, m.predicted_winner],
    [sentence(t.history.confidence), t.pct(100 * m.confidence, 2)],
    [t.match.actualResult, m.actual_winner],
    [sentence(t.history.result), status],
    [sentence(t.history.round), t.label(m.round)],
    [
      t.initialRound,
      prior && prior !== m.round && !/^(nan|unknown|n\/a)$/i.test(prior)
        ? t.label(prior)
        : null,
    ],
    [t.played, when(m.actual_played_at_utc ?? m.start_time_utc)],
    [
      t.scheduled,
      m.scheduled_start_time_utc ? when(m.scheduled_start_time_utc) : null,
    ],
    [t.recorded, m.captured_at_utc ? when(m.captured_at_utc) : null],
    [t.show.data, m.state_as_of_utc ? when(m.state_as_of_utc) : null],
  ] as const;
  return (
    <View
      style={{
        backgroundColor: c.bg,
        borderRadius: 12,
        padding: 14,
        gap: 9,
        marginBottom: 12,
      }}
    >
      <View style={s.row}>
        <VerdictMark value={verdict} small />
        <Txt bold style={{ fontSize: 13 }}>
          {verdict === "void"
            ? t.history.void
            : verdict === "correct"
              ? t.match.correct
              : t.match.wrong}
        </Txt>
      </View>
      {fields.map(([label, value]) =>
        value ? (
          <View key={label} style={[s.between, { alignItems: "flex-start" }]}>
            <Txt muted style={{ flex: 0.9, fontSize: 12 }}>
              {label}
            </Txt>
            <Txt
              style={{
                flex: 1.1,
                textAlign: "right",
                fontFamily: font.medium,
                fontSize: 12,
              }}
            >
              {value}
            </Txt>
          </View>
        ) : null,
      )}
      {m.round_verified_after_match && <Txt style={s.sub}>* {t.verified}</Txt>}
    </View>
  );
}
const Row = memo(function Row({
  m,
  columns,
  expanded,
  toggle,
}: {
  m: Result;
  expanded: boolean;
  columns: Columns;
  toggle: (id: number) => void;
}) {
  const { c, s } = useTheme(),
    t = useT(),
    { compact, stacked, dateWidth, percentage, score, mark } = columns;
  const { verdict, players } = sideStats(m);
  const date = t.date(m.start_time_utc);
  const time = t.date(m.start_time_utc, {
    day: undefined,
    month: undefined,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const round = t.label(m.round) + (m.round_verified_after_match ? "*" : "");
  const status =
    m.match_status === "retirement" ? "RET" : verdict === "void" ? "DQ" : null;
  const probabilities = players.map((p) => t.pct(100 * p.probability));
  const label = [
    date + " " + time,
    round,
    status,
    ...players.map(
      (p, i) =>
        p.name +
        ", " +
        probabilities[i] +
        ", " +
        t.sets +
        " " +
        (p.sets ?? "—"),
    ),
    t.match.ourPick + " " + m.predicted_winner,
    t.match.actualResult + " " + m.actual_winner,
    t.history[verdict],
  ]
    .filter(Boolean)
    .join(". ");
  return (
    <View style={[styles.inset, { backgroundColor: c.panel }]}>
      <View style={[styles.line, { borderColor: c.line }]}>
        <Tap
          onPress={() => toggle(m.match_id)}
          accessibilityState={{ expanded }}
          accessibilityLabel={label}
          accessibilityHint={t.viewResult}
          style={{ paddingVertical: 12, gap: 9 }}
        >
          {stacked && (
            <Txt muted style={{ fontSize: 12 }}>
              {date} · {time} · {round}
              {status ? " · " + status : ""}
            </Txt>
          )}
          <View style={styles.row}>
            {!stacked && (
              <View
                style={{
                  width: dateWidth,
                  alignItems: "center",
                  gap: 2,
                  paddingRight: compact ? 7 : 10,
                }}
              >
                <Txt
                  muted
                  style={{
                    fontSize: compact ? 10 : 11,
                    fontFamily: font.medium,
                    textAlign: "center",
                  }}
                >
                  {date}
                </Txt>
                <Txt muted style={{ fontSize: 11 }}>
                  {time}
                </Txt>
                <Txt
                  bold
                  style={{
                    fontSize: 10,
                    color: status ? c.clay : c.muted,
                    textAlign: "center",
                  }}
                >
                  {round}
                  {status ? " · " + status : ""}
                </Txt>
              </View>
            )}
            <View
              style={[
                s.grow,
                {
                  borderLeftWidth: stacked ? 0 : StyleSheet.hairlineWidth,
                  borderColor: c.line,
                  paddingLeft: stacked ? 0 : compact ? 9 : 13,
                  gap: 6,
                },
              ]}
            >
              {players.map((p, i) => (
                <View key={p.side} style={[styles.row, { minHeight: 20 }]}>
                  <Txt
                    style={{
                      flex: 1,
                      fontSize: compact ? 13 : 14,
                      fontFamily: p.won ? font.bold : font.medium,
                      color: p.won || verdict === "void" ? c.ink : c.muted,
                      paddingRight: 3,
                    }}
                  >
                    {p.name}
                  </Txt>
                  <Txt
                    maxFontSizeMultiplier={1.25}
                    style={[
                      styles.tabular,
                      {
                        width: percentage,
                        fontFamily: p.predicted ? font.bold : font.body,
                        fontSize: compact ? 12 : 13,
                        color: p.predicted ? c.accent : c.muted,
                      },
                    ]}
                  >
                    {probabilities[i]}
                  </Txt>
                  <Txt
                    style={{
                      width: score,
                      fontFamily: p.won ? font.bold : font.medium,
                      fontSize: 16,
                      textAlign: "center",
                      color: p.won ? c.ink : c.muted,
                    }}
                  >
                    {p.sets ?? "—"}
                  </Txt>
                </View>
              ))}
            </View>
            <View style={[styles.center, { width: mark }]}>
              <VerdictMark value={verdict} />
            </View>
          </View>
        </Tap>
        {expanded && <Detail m={m} />}
      </View>
    </View>
  );
});
function Accuracy({ perf }: { perf: ReturnType<typeof stats> }) {
  const { c, s } = useTheme(),
    t = useT();
  const metrics = [
    ["correct", c.positive],
    ["wrong", c.red],
    ["void", c.muted],
  ] as const;
  return (
    <View style={[s.panel, { gap: 10, paddingVertical: 13 }]}>
      <View style={[s.between, { flexWrap: "wrap" }]}>
        <View style={{ gap: 2 }}>
          <Txt muted style={{ fontFamily: font.medium, fontSize: 12 }}>
            {t.track}
          </Txt>
          <Txt bold style={{ fontSize: 18 }}>
            {perf.correct} / {perf.count}
          </Txt>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Txt
            maxFontSizeMultiplier={1.15}
            style={{
              fontFamily: font.italic,
              fontSize: 39,
              lineHeight: 43,
              paddingRight: 5,
              color: c.accent,
            }}
          >
            {t.pct(perf.accuracy, 2)}
          </Txt>
          <Txt muted style={{ fontSize: 11 }}>
            {t.history.accuracy}
          </Txt>
        </View>
      </View>
      <View
        style={[
          s.row,
          {
            gap: 3,
            borderRadius: 6,
            overflow: "hidden",
            height: 5,
            backgroundColor: c.line,
          },
        ]}
      >
        {metrics.map(([key, color]) =>
          perf[key] > 0 ? (
            <View
              key={key}
              style={{
                height: 5,
                flex: perf[key],
                backgroundColor: color,
                minWidth: 3,
              }}
            />
          ) : null,
        )}
      </View>
      <View style={[s.between, { flexWrap: "wrap", rowGap: 8 }]}>
        {metrics.map(([key]) => (
          <View key={key} style={[styles.row, { gap: 4 }]}>
            <VerdictMark small value={key} />
            <Txt muted style={{ fontSize: 11 }}>
              {t.history[key]}
            </Txt>
            <Txt bold style={{ fontSize: 12 }}>
              {perf[key]}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}
export default function Results() {
  const { c, s } = useTheme(),
    q = useFeed("previous"),
    t = useT(),
    [f, set] = useState(emptyFilter),
    favs = useSettings((s) => s.favorites);
  const [expanded, expand] = useState<number | null>(null);
  const columns = useColumns();
  const toggle = useCallback(
    (id: number) => expand((old) => (old === id ? null : id)),
    [],
  );
  const { sections, perf, count } = useMemo(() => {
    const list = filterMatches(q.data?.matches ?? [], f, Object.keys(favs));
    return {
      sections: resultSections(list),
      perf: stats(list),
      count: list.length,
    };
  }, [f, q.data, favs]);
  return (
    <Frame>
      <SectionList<Result, TournamentSection>
        sections={sections}
        keyExtractor={(m) => String(m.match_id)}
        extraData={expanded}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <Tournament section={section} columns={columns} />
        )}
        renderItem={({ item }) => (
          <Row
            m={item}
            expanded={expanded === item.match_id}
            columns={columns}
            toggle={toggle}
          />
        )}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => q.refetch()}
        refreshing={q.isRefetching}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={[styles.inset, { paddingVertical: 12, gap: 12 }]}>
            <Status q={q} />
            {q.data && (
              <>
                <View style={s.between}>
                  <Txt accessibilityRole="header" style={[s.head, s.grow]}>
                    {t.match.previousHeading}
                  </Txt>
                  <Txt muted style={{ fontFamily: font.medium, fontSize: 13 }}>
                    {count} / {q.data.matches.length}
                  </Txt>
                </View>
                <Accuracy perf={perf} />
                <Filters
                  result
                  items={q.data.matches}
                  value={f}
                  set={(value) => {
                    expand(null);
                    set(value);
                  }}
                />
                {!count && <Txt muted>{t.history.none}</Txt>}
              </>
            )}
          </View>
        }
        ListFooterComponent={
          q.data ? (
            <Txt style={[s.sub, styles.inset, { paddingVertical: 22 }]}>
              {t.updated} ·{" "}
              {t.date(q.data.generated_at_utc, { year: "numeric" })}
            </Txt>
          ) : undefined
        }
        style={{ backgroundColor: c.bg }}
      />
    </Frame>
  );
}
