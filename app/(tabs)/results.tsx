import { useMemo, useState } from "react";
import { View, FlatList } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CheckCircle2, XCircle, MinusCircle } from "@/components/icons";
import { useTheme, font } from "@/theme";
import { useFeed } from "@/services/feed";
import { useSettings } from "@/store";
import { useT } from "@/i18n";
import { previousTournamentName } from "@/data/tournament-display";
import { emptyFilter, filterMatches, stats } from "@/utils/tennis";
import { Frame, Txt, Tag, Surface, Status } from "@/components/ui";
import { Filters } from "@/components/filters";
import type { Result } from "@/schemas";
function Row({ m }: { m: Result }) {
  const { c, s } = useTheme();

  const t = useT(),
    skip = m.match_status === "defaulted",
    ok = m.prediction_correct,
    color = skip ? c.muted : ok ? c.positive : c.red,
    Icon = skip ? MinusCircle : ok ? CheckCircle2 : XCircle;
  const winner =
    m.actual_side ??
    (m.actual_winner === m.p1_name
      ? "p1"
      : m.actual_winner === m.p2_name
        ? "p2"
        : undefined);
  const choice =
    m.predicted_side ??
    (m.p1_win_probability >= m.p2_win_probability ? "p1" : "p2");
  return (
    <View style={[s.divider, { paddingBottom: 15, gap: 10 }]}>
      <View style={s.between}>
        <Txt bold style={{ fontSize: 12, flex: 1 }}>
          {previousTournamentName(m.tournament_name)} · {t.label(m.round)}
          {m.round_verified_after_match ? "*" : ""}
        </Txt>
        <Surface name={m.surface} />
      </View>
      <Txt style={s.sub}>
        {t.start(m)}
        {m.match_status === "retirement"
          ? "   ·   RET"
          : skip
            ? "   ·   DQ"
            : ""}
      </Txt>
      {(["p1", "p2"] as const).map((side) => (
        <View key={side} style={s.row}>
          <Txt
            bold={winner === side && !skip}
            muted={winner !== side}
            style={[s.grow, { fontSize: 15 }]}
          >
            {m[side === "p1" ? "p1_name" : "p2_name"]}
          </Txt>
          <Txt
            style={{ color: choice === side ? c.ink : c.muted, fontSize: 13 }}
          >
            {t.pct(
              100 *
                (side === "p1" ? m.p1_win_probability : m.p2_win_probability),
            )}
          </Txt>
          <Txt bold style={{ width: 26, textAlign: "center" }}>
            {!winner || skip
              ? "—"
              : ((winner === side ? m.winner_sets : m.loser_sets) ?? "—")}
          </Txt>
        </View>
      ))}
      <View style={s.between}>
        <Txt style={[s.sub, s.grow]}>
          {t.match.ourPick} · {m.predicted_winner}
        </Txt>
        <View style={[s.row, { gap: 5 }]}>
          <Icon size={15} color={color} />
          <Txt bold style={{ fontSize: 12, color }}>
            {skip ? t.history.void : ok ? t.history.correct : t.history.wrong}
          </Txt>
        </View>
      </View>
      {m.round_verified_after_match && <Txt style={s.sub}>* {t.verified}</Txt>}
    </View>
  );
}
export default function Results() {
  const { c, s } = useTheme();

  const q = useFeed("previous"),
    t = useT(),
    [f, set] = useState(emptyFilter),
    favs = useSettings((s) => s.favorites);
  const list = useMemo(
    () => filterMatches(q.data?.matches ?? [], f, Object.keys(favs)),
    [f, q.data, favs],
  );
  const perf = stats(list);
  const metrics = [
    ["correct", c.positive],
    ["wrong", c.red],
    ["void", c.muted],
  ] as const;
  return (
    <Frame>
      <FlatList
        data={list}
        keyExtractor={(m) => String(m.match_id)}
        renderItem={({ item }) => <Row m={item} />}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => q.refetch()}
        refreshing={q.isRefetching}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ gap: 16 }}>
            <Status q={q} />
            {q.data && (
              <>
                <LinearGradient
                  colors={[c.wash, c.panel]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={s.panel}
                >
                  <Tag>
                    {t.track} / {t.history.accuracy}
                  </Tag>
                  <View style={s.between}>
                    <Txt
                      maxFontSizeMultiplier={1.15}
                      style={{
                        fontFamily: font.italic,
                        fontSize: 56,
                        lineHeight: 62,
                        paddingRight: 5,
                      }}
                    >
                      {t.pct(perf.accuracy, 2)}
                    </Txt>
                    <Txt bold muted style={{ flexShrink: 1 }}>
                      {perf.correct} / {perf.count}
                    </Txt>
                  </View>
                  <View
                    style={[
                      s.row,
                      { gap: 3, borderRadius: 6, overflow: "hidden" },
                    ]}
                  >
                    {metrics.map(([key, color]) =>
                      perf[key] > 0 ? (
                        <View
                          key={key}
                          style={{
                            height: 7,
                            flex: perf[key],
                            backgroundColor: color,
                            minWidth: 3,
                          }}
                        />
                      ) : null,
                    )}
                  </View>
                  <View style={s.between}>
                    {metrics.map(([key, color]) => (
                      <View key={key} style={{ flexShrink: 1, gap: 3 }}>
                        <Txt bold style={{ color, fontSize: 17 }}>
                          {perf[key]}
                        </Txt>
                        <Txt style={s.sub}>{t.history[key]}</Txt>
                      </View>
                    ))}
                  </View>
                </LinearGradient>
                <Filters result items={q.data.matches} value={f} set={set} />
                <View style={s.between}>
                  <Txt style={[s.head, s.grow]}>{t.match.previousHeading}</Txt>
                  <Txt bold muted>
                    {list.length} / {q.data.matches.length}
                  </Txt>
                </View>
                {!list.length && <Txt muted>{t.history.none}</Txt>}
              </>
            )}
          </View>
        }
        ListFooterComponent={
          q.data ? (
            <Txt style={s.sub}>
              {t.updated} ·{" "}
              {t.date(q.data.generated_at_utc, { year: "numeric" })}
            </Txt>
          ) : undefined
        }
      />
    </Frame>
  );
}
