import { router, useScrollToTop } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FavoriteStar, FavoriteEdge } from "@/components/FavoriteMarkers";
import { useTabMotion } from "@/components/motion";
import { useRef, memo, useMemo, useState, useCallback } from "react";
import {
  View,
  SectionList,
  useWindowDimensions,
  StyleSheet,
} from "react-native";
import { Check, X, ChevronDown, ChevronRight } from "@/components/icons";
import Svg, { Path, Rect } from "react-native-svg";
import { useTheme, font } from "@/theme";
import { useFeed } from "@/services/feed";
import { useSettings } from "@/store";
import { useT } from "@/i18n";
import {
  emptyFilter,
  favoriteSides,
  filterMatches,
  stats,
} from "@/utils/tennis";
import {
  resultSections,
  visibleSections,
  sideStats,
  type TournamentSection,
} from "@/utils/results";
import { Frame, Caps, Txt, Tap, Status } from "@/components/ui";
import { Filters } from "@/components/filters";
import { RoundBadge } from "@/components/round";
import type { Result } from "@/schemas";

type Verdict = ReturnType<typeof sideStats>["verdict"];
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  line: { borderBottomWidth: StyleSheet.hairlineWidth },
  center: { alignItems: "center", justifyContent: "center" },
});
function useColumns() {
  const { width, fontScale } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const paddingHorizontal = 18 + Math.max(0, (width - left - right - 820) / 2);
  const compact = width < 365;
  const stacked = fontScale > 1.16 || width < 310;
  return useMemo(
    () => ({
      compact,
      inset: { paddingHorizontal },
      stacked,
      dateWidth: compact ? 52 : 63,
      // Keep the label and every probability on the same left edge.
      percentage: {
        width: Math.round(
          (compact ? 54 : 64) * Math.min(1.25, Math.max(1, fontScale)),
        ),
        paddingLeft: compact ? 4 : 10,
        textAlign: "left" as const,
      },
      score: compact ? 35 : 39,
      mark: compact ? 24 : 29,
    }),
    [compact, stacked, fontScale, paddingHorizontal],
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
  collapsed,
  toggle,
  columns,
}: {
  section: TournamentSection;
  collapsed: boolean;
  toggle: (key: string) => void;
  columns: Columns;
}) {
  const { c, s, tint } = useTheme(),
    t = useT(),
    { percentage, score, mark } = columns;
  const court = tint(section.surface);
  const Arrow = collapsed ? ChevronRight : ChevronDown;
  return (
    <View>
      <Tap
        feedback
        accessibilityState={{ expanded: !collapsed }}
        accessibilityLabel={
          section.title + ", " + t.label(section.surface) + ", " + section.year
        }
        onPress={() => toggle(section.key)}
        style={[
          columns.inset,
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
        {!collapsed && (
          <>
            <Txt
              muted
              bold
              maxFontSizeMultiplier={1.25}
              style={[percentage, { fontSize: 11 }]}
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
          </>
        )}
        <View style={[styles.center, { width: mark }]}>
          <Arrow size={18} color={c.muted} />
        </View>
      </Tap>
    </View>
  );
}
const Row = memo(function Row({
  m,
  columns,
}: {
  m: Result;

  columns: Columns;
}) {
  const { c, s } = useTheme(),
    t = useT(),
    { compact, stacked, dateWidth, percentage, score, mark } = columns;
  const { verdict, players } = sideStats(m);
  const favorites = useSettings((state) => state.favorites);
  const favorite = favoriteSides(m, favorites);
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
    status === "RET" ? t.retired : status === "DQ" ? t.disqualified : null,
    ...players.map(
      (p, i) =>
        (favorite[i] ? t.favorites + ", " : "") +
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
    m.round_verified_after_match ? t.verified : null,
  ]
    .filter(Boolean)
    .join(". ");
  return (
    <View style={[columns.inset, { backgroundColor: c.panel }]}>
      {(favorite[0] || favorite[1]) && <FavoriteEdge panel />}
      <View style={[styles.line, { borderColor: c.line }]}>
        <Tap
          onPress={() =>
            router.push({
              pathname: "/result/[id]",
              params: { id: String(m.match_id) },
            })
          }
          accessibilityLabel={label}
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
                {status ? (
                  <Txt
                    bold
                    style={{
                      fontSize: 10,
                      color: c.clay,
                      textAlign: "center",
                    }}
                  >
                    {round} · {status}
                  </Txt>
                ) : (
                  <RoundBadge
                    small
                    round={m.round}
                    verified={m.round_verified_after_match}
                  />
                )}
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
                  <View
                    style={[styles.row, s.grow, { gap: 5, paddingRight: 3 }]}
                  >
                    <Txt
                      style={{
                        flexShrink: 1,
                        fontSize: compact ? 13 : 14,
                        fontFamily: p.won ? font.bold : font.medium,
                        color: p.won || verdict === "void" ? c.ink : c.muted,
                      }}
                    >
                      {p.name}
                    </Txt>
                    {favorite[i] && (
                      <View
                        style={
                          compact && !stacked
                            ? { position: "absolute", left: -18 }
                            : undefined
                        }
                      >
                        <FavoriteStar small />
                      </View>
                    )}
                  </View>
                  <Txt
                    maxFontSizeMultiplier={1.25}
                    style={[
                      percentage,
                      {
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
  const ref = useRef<SectionList<Result, TournamentSection>>(null);
  const scrollTarget = useRef({
    scrollToTop: () =>
      ref.current?.getScrollResponder()?.scrollTo({ y: 0, animated: true }),
  });
  useScrollToTop(scrollTarget);
  const onScroll = useTabMotion();
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggle = useCallback(
    (key: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
    [],
  );
  const columns = useColumns();
  const { sections, perf, count } = useMemo(() => {
    const list = filterMatches(q.data?.matches ?? [], f, Object.keys(favs));
    return {
      sections: resultSections(list),
      perf: stats(list),
      count: list.length,
    };
  }, [f, q.data, favs]);
  const visible = useMemo(
    () => visibleSections(sections, collapsed),
    [sections, collapsed],
  );
  return (
    <Frame fullWidth>
      <SectionList<Result, TournamentSection>
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={32}
        sections={visible}
        keyExtractor={(m) => String(m.match_id)}
        extraData={collapsed}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <Tournament
            section={section}
            columns={columns}
            collapsed={collapsed.has(section.key)}
            toggle={toggle}
          />
        )}
        renderItem={({ item }) => <Row m={item} columns={columns} />}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => q.refetch()}
        refreshing={q.isRefetching}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={[columns.inset, { paddingVertical: 12, gap: 12 }]}>
            <Status q={q} />
            {q.data && (
              <>
                <View style={s.between}>
                  <Caps accessibilityRole="header" style={[s.head, s.grow]}>
                    {t.match.previousHeading}
                  </Caps>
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
                    setCollapsed(new Set());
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
            <Txt style={[s.sub, columns.inset, { paddingVertical: 22 }]}>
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
