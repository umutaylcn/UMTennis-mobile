import { useMemo } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Frame,
  Page,
  Txt,
  Tap,
  Tag,
  Surface,
  Status,
  useWidth,
} from "@/components/ui";
import { Portrait, openPlayer } from "@/components/duel";
import { BoxScore } from "@/components/ProfileHistory";
import { RoundBadge } from "@/components/round";
import { useFeed } from "@/services/feed";
import { font, useTheme } from "@/theme";
import { useT } from "@/i18n";
import { resultDetails } from "@/profile";
import historyIndex from "@/data/profile-results.json";
import type { Result } from "@/schemas";

function Scorecard({ row }: { row: Result }) {
  const { c, s, tint } = useTheme();
  const t = useT();
  const width = useWidth();
  const height = Math.round(Math.min(192, width * 0.45));
  const { name, match: m } = useMemo(
    () => resultDetails(row, historyIndex),
    [row],
  );
  const players = [name, m.opponent];
  const verdict = m.model.verdict;
  const color =
    verdict === "correct" ? c.positive : verdict === "wrong" ? c.red : c.muted;
  const status =
    m.status === "retirement"
      ? t.retired
      : verdict === "void"
        ? t.disqualified
        : null;
  return (
    <>
      <View style={[s.between, { flexWrap: "wrap" }]}>
        <View style={[s.row, s.grow]}>
          <Txt accessibilityRole="header" style={[s.head, { flexShrink: 1 }]}>
            {m.event}
          </Txt>
          <RoundBadge
            round={m.round}
            verified={row.round_verified_after_match}
          />
        </View>
        <Surface name={m.surface} />
      </View>
      <LinearGradient
        colors={[tint(m.surface) + "26", c.panel, c.panel]}
        locations={[0, 0.6, 1]}
        style={{
          borderRadius: 18,
          overflow: "hidden",
          backgroundColor: c.panel,
          paddingTop: 12,
          paddingBottom: 16,
          gap: 10,
        }}
      >
        <Txt style={[s.sub, { textAlign: "center" }]}>
          {t.date(m.date, {
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Txt>
        <View style={[s.between, { alignItems: "flex-start", gap: 0 }]}>
          {players.map((player, i) => {
            const won = m.won !== null && m.won === (i === 0);
            return (
              <Tap
                key={i}
                style={{ width: "42%", gap: 8, alignItems: "center" }}
                accessibilityLabel={
                  t.player + ", " + player + (won ? ", " + t.win : "")
                }
                onPress={() => openPlayer(player)}
              >
                <View style={{ width: "100%", height, overflow: "hidden" }}>
                  <Portrait
                    name={player}
                    portraitHeight={height}
                    side={i ? "right" : "left"}
                  />
                </View>
                <Txt
                  bold
                  style={{
                    textAlign: "center",
                    fontSize: width < 310 ? 13 : 15,
                    color: won ? c.leader : c.ink,
                    paddingHorizontal: 5,
                  }}
                >
                  {player}
                </Txt>
              </Tap>
            );
          })}
          <View
            pointerEvents="none"
            style={[
              s.center,
              { position: "absolute", left: "32%", right: "32%", height },
            ]}
          >
            <View
              accessible
              accessibilityLabel={
                t.sets + " " + m.sets.map((n) => n ?? "—").join(" ")
              }
              style={[
                s.row,
                {
                  gap: 6,
                  backgroundColor: c.panel,
                  borderRadius: 12,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                },
              ]}
            >
              {m.sets[0] == null || m.sets[1] == null ? (
                <Txt bold>{verdict === "void" ? "DQ" : "—"}</Txt>
              ) : (
                m.sets.map((sets, i) => (
                  <View key={i} style={[s.row, { gap: 6 }]}>
                    {i === 1 && <Txt muted>–</Txt>}
                    <Txt
                      maxFontSizeMultiplier={1.15}
                      style={{
                        fontFamily: font.title,
                        fontSize: width < 310 ? 31 : 38,
                        color: m.won === (i === 0) ? c.leader : c.ink,
                      }}
                    >
                      {sets}
                    </Txt>
                  </View>
                ))
              )}
            </View>
          </View>
        </View>
        {m.games.length > 0 && (
          <View
            style={[
              s.row,
              {
                justifyContent: "center",
                flexWrap: "wrap",
                paddingHorizontal: 6,
                gap: 6,
              },
            ]}
          >
            {m.games.map(([a, b], i) => (
              <View
                key={i}
                style={[
                  s.row,
                  {
                    gap: 2,
                    paddingVertical: 5,
                    paddingHorizontal: 7,
                    borderRadius: 7,
                    backgroundColor: c.raised,
                  },
                ]}
              >
                <Txt bold={a > b} muted={a < b} style={{ fontSize: 13 }}>
                  {a}
                </Txt>
                <Txt muted style={{ fontSize: 12 }}>
                  –
                </Txt>
                <Txt bold={b > a} muted={a > b} style={{ fontSize: 13 }}>
                  {b}
                </Txt>
              </View>
            ))}
          </View>
        )}
        {status && (
          <Txt bold style={{ textAlign: "center", color: c.red, fontSize: 13 }}>
            {status}
          </Txt>
        )}
        <View
          style={{
            marginHorizontal: 15,
            paddingTop: 12,
            borderTopWidth: 1,
            borderColor: c.line,
            gap: 6,
          }}
        >
          <View style={[s.between, { flexWrap: "wrap" }]}>
            <Tag>{t.match.ourPick}</Tag>
            <Txt bold style={{ fontSize: 12, color }}>
              {t.history[verdict]}
            </Txt>
          </View>
          <View style={s.between}>
            <Txt bold style={s.grow}>
              {m.model.pick}
            </Txt>
            <Txt bold style={{ color: c.accent }}>
              {t.pct(row.confidence * 100)}
            </Txt>
          </View>
        </View>
      </LinearGradient>
      <View style={s.panel}>
        <BoxScore name={name} m={m} empty />
      </View>
      {row.round_verified_after_match && (
        <Txt style={s.sub}>* {t.verified}</Txt>
      )}
    </>
  );
}

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT(),
    q = useFeed("previous");
  const row = q.data?.matches.find((m) => String(m.match_id) === id);
  return (
    <Frame title={t.resultStats}>
      <Page>
        <Status q={q} />
        {row ? (
          <Scorecard row={row} />
        ) : (
          !q.isPending && <Txt muted>{t.match.noData}</Txt>
        )}
      </Page>
    </Frame>
  );
}
