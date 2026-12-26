import { useMemo, useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useT } from "../i18n";
import { useTheme, font } from "../theme";
import {
  metrics,
  record,
  tournaments,
  type PlayerMatch,
  type Tournament,
} from "../profile";
import { Tag, Txt, Tap, Heading, Surface } from "./ui";
import { ChevronDown, ChevronUp, Trophy, ArrowUpRight } from "./icons";
import { Compare } from "./Compare";
import { RoundBadge } from "./round";
import { openPlayer } from "./duel";

function matchDate(t: ReturnType<typeof useT>, match: PlayerMatch) {
  return match.date.length === 10
    ? t.date(match.date, { day: undefined, year: "numeric" }, true)
    : t.date(match.date, { year: "numeric" });
}

export function FormStrip({ matches }: { matches: PlayerMatch[] }) {
  const { s, c } = useTheme(),
    t = useT();
  const recent = matches
    .filter((m) => m.won !== null)
    .slice(0, 5)
    .reverse();
  const { wins, losses } = record(recent);
  if (!recent.length) return null;
  return (
    <View style={[s.between, { flexWrap: "wrap", paddingVertical: 3 }]}>
      <View style={s.row}>
        <Txt bold style={{ fontSize: 13 }}>
          {t.form}
        </Txt>
        <Txt muted style={{ fontSize: 13 }}>
          {wins} – {losses}
        </Txt>
      </View>
      <View style={[s.row, { gap: 5 }]}>
        {recent.map((m, i) => (
          <View
            key={i}
            accessible
            accessibilityLabel={m.opponent + ", " + (m.won ? t.win : t.loss)}
            style={[
              s.center,
              {
                width: 25,
                height: 25,
                borderRadius: 8,
                backgroundColor: (m.won ? c.positive : c.red) + "20",
              },
            ]}
          >
            <Txt
              bold
              style={{ fontSize: 12, color: m.won ? c.positive : c.red }}
            >
              {(m.won ? t.win : t.loss).slice(0, 1).toLocaleUpperCase(t.lang)}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

export function BoxScore({
  name,
  m,
  empty = false,
}: {
  name: string;
  m: PlayerMatch;
  empty?: boolean;
}) {
  const t = useT(),
    { s } = useTheme();
  const lines = m.lines;
  if (!lines || !lines.some((row) => row.some((v) => v != null)))
    return empty ? <Txt muted>{t.match.noData}</Txt> : null;
  return (
    <>
      <View style={s.between}>
        {[name, m.opponent].map((p, i) => (
          <Txt
            key={p}
            bold
            style={[s.grow, { fontSize: 12, textAlign: i ? "right" : "left" }]}
          >
            {p}
          </Txt>
        ))}
      </View>
      {metrics.map((metric, i) =>
        lines[0][i] == null && lines[1][i] == null ? null : (
          <Compare
            key={metric}
            title={
              i === 0 ? t.acesTotal : i === 1 ? t.faultsTotal : t.match[metric]
            }
            a={lines[0][i]}
            b={lines[1][i]}
            kind={i === 1 ? "faults" : i > 1 ? "percent" : "count"}
            decimals={i > 1 ? 1 : 0}
            suffix={i > 1 ? "%" : ""}
          />
        ),
      )}
    </>
  );
}

function MatchInfo({ name, m }: { name: string; m: PlayerMatch }) {
  const t = useT(),
    { c, s } = useTheme();
  const status =
    m.status === "retirement"
      ? t.retired
      : m.status === "defaulted"
        ? t.disqualified
        : null;
  const verdict = m.model?.verdict;
  return (
    <View style={{ gap: 14, paddingVertical: 14 }}>
      <View style={[s.between, { flexWrap: "wrap" }]}>
        <Surface name={m.surface} />
        <Txt style={s.sub}>{matchDate(t, m)}</Txt>
        {status && (
          <Txt bold style={{ color: c.red, fontSize: 12 }}>
            {status}
          </Txt>
        )}
      </View>
      <View style={{ gap: 8 }}>
        {[name, m.opponent].map((player, side) => {
          const won = m.won !== null && m.won === (side === 0);
          const label = (
            <Txt
              bold={won}
              style={[s.grow, { fontSize: 14, color: won ? c.ink : c.muted }]}
            >
              {player}
            </Txt>
          );
          return (
            <View style={[s.row, { gap: 5 }]} key={side}>
              {side === 0 ? (
                label
              ) : (
                <Tap
                  style={[s.row, s.grow, { gap: 3, minHeight: 38 }]}
                  accessibilityLabel={t.player + ", " + player}
                  onPress={() => openPlayer(player)}
                >
                  {label}
                  <ArrowUpRight size={14} color={c.accent} />
                </Tap>
              )}
              {m.games.map((pair, j) => (
                <Txt
                  key={j}
                  bold={pair[side] > pair[1 - side]}
                  style={{
                    minWidth: 18,
                    textAlign: "center",
                    fontSize: 13,
                    color: pair[side] > pair[1 - side] ? c.ink : c.muted,
                  }}
                >
                  {pair[side]}
                </Txt>
              ))}
              <Txt
                bold
                style={{
                  minWidth: 22,
                  textAlign: "right",
                  fontSize: 16,
                  color: won ? c.leader : c.muted,
                }}
              >
                {m.sets[side] ?? "—"}
              </Txt>
            </View>
          );
        })}
      </View>
      {m.model && verdict && (
        <View style={[s.divider, { paddingBottom: 12, gap: 5 }]}>
          <View style={s.between}>
            <Tag>{t.match.ourPick}</Tag>
            <Txt
              bold
              style={{
                color:
                  verdict === "correct"
                    ? c.positive
                    : verdict === "wrong"
                      ? c.red
                      : c.muted,
                fontSize: 12,
              }}
            >
              {t.history[verdict]}
            </Txt>
          </View>
          <Txt style={{ fontSize: 14 }}>
            {m.model.pick} · {t.pct(m.model.probability * 100)}
          </Txt>
        </View>
      )}
      <BoxScore name={name} m={m} />
    </View>
  );
}

function ResultRow({
  name,
  match: m,
  showEvent,
}: {
  name: string;
  match: PlayerMatch;
  showEvent: boolean;
}) {
  const [open, setOpen] = useState(false),
    t = useT(),
    { s, c } = useTheme();
  const color = m.won === null ? c.muted : m.won ? c.positive : c.red;
  const Icon = open ? ChevronUp : ChevronDown;
  const score =
    m.status === "defaulted"
      ? "DQ"
      : m.sets.includes(null)
        ? "—"
        : m.sets.join("–");
  return (
    <View style={s.divider}>
      <Tap
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{
          gap: 6,
          paddingVertical: 11,
          minHeight: 48,
          justifyContent: "center",
        }}
      >
        {showEvent && (
          <View style={s.between}>
            <Txt bold style={[s.sub, s.grow]}>
              {m.event}
            </Txt>
            <Txt style={s.sub}>{matchDate(t, m)}</Txt>
          </View>
        )}
        <View style={[s.row, { gap: 6 }]}>
          <View style={{ minWidth: 30, alignItems: "flex-start" }}>
            <RoundBadge round={m.round || "—"} small />
          </View>
          <Txt style={[s.grow, { fontSize: 14, fontFamily: font.medium }]}>
            {m.opponent}
          </Txt>
          {m.status === "retirement" && <Txt style={s.sub}>RET</Txt>}
          <Txt bold style={{ color, fontSize: 15 }}>
            {score}
          </Txt>
          <Txt
            accessibilityLabel={
              m.won == null ? t.disqualified : m.won ? t.win : t.loss
            }
            bold
            style={{ color, fontSize: 12 }}
          >
            {m.won == null
              ? "–"
              : (m.won ? t.win : t.loss)[0].toLocaleUpperCase(t.lang)}
          </Txt>
          <Icon size={15} color={c.muted} />
        </View>
      </Tap>
      {open && <MatchInfo name={name} m={m} />}
    </View>
  );
}

function EventPanel({
  name,
  event,
  first,
}: {
  name: string;
  event: Tournament;
  first: boolean;
}) {
  const { s, c, tint } = useTheme(),
    t = useT();
  const [open, expand] = useState(first);
  const { last: m, outcome } = event;
  const Icon = open ? ChevronUp : ChevronDown;
  const round =
    m.round === "SF"
      ? t.semi
      : m.round === "QF"
        ? t.quarter
        : m.round === "R16"
          ? t.last16
          : t.label(m.round);
  const medal =
    outcome === "champion" ? c.gold : outcome === "finalist" ? c.silver : null;
  const text =
    outcome === "exit"
      ? round + " · " + t.exit
      : outcome === "unknown"
        ? t.disqualified
        : outcome === "latest"
          ? [t.latest, round].filter(Boolean).join(" · ")
          : t[outcome];
  return (
    <LinearGradient
      colors={[tint(m.surface) + (first ? "1C" : "0A"), c.panel]}
      style={{
        borderRadius: 18,
        paddingHorizontal: 15,
        backgroundColor: c.panel,
      }}
    >
      <Tap
        feedback
        accessibilityState={{ expanded: open }}
        onPress={() => expand(!open)}
        style={{ paddingVertical: 15, gap: 9 }}
      >
        <View style={s.between}>
          <View style={[s.row, s.grow, { flexWrap: "wrap" }]}>
            <Surface name={m.surface} />
            <Txt style={s.sub}>{matchDate(t, m)}</Txt>
          </View>
          <Icon size={17} color={c.muted} />
        </View>
        <View style={[s.between, { alignItems: "flex-end" }]}>
          <View style={[s.grow, { gap: 4 }]}>
            <Txt
              style={{
                fontFamily: font.title,
                fontSize: first ? 27 : 23,
                lineHeight: first ? 30 : 26,
              }}
            >
              {m.event}
            </Txt>
            <View style={[s.row, { gap: 5 }]}>
              {!!medal && <Trophy size={15} color={medal} />}
              <Txt
                bold
                style={{
                  color: medal ?? c.accent,
                  fontSize: 13,
                  flexShrink: 1,
                }}
              >
                {text}
              </Txt>
            </View>
          </View>
          <View style={{ alignItems: "flex-end", gap: 3 }}>
            <Txt bold style={{ fontSize: 18 }}>
              {event.wins} – {event.losses}
            </Txt>
            <Txt style={s.sub}>
              {t.win[0]} / {t.loss[0]}
            </Txt>
          </View>
        </View>
      </Tap>
      {open && (
        <View style={{ borderTopWidth: 1, borderColor: c.line }}>
          {event.rows.map((m) => (
            <ResultRow
              key={m.date + m.opponent + m.round}
              name={name}
              match={m}
              showEvent={false}
            />
          ))}
        </View>
      )}
    </LinearGradient>
  );
}

export function MatchHistory({
  matches,
  name,
  grouped,
}: {
  matches: PlayerMatch[];
  name: string;
  grouped: boolean;
}) {
  const t = useT(),
    { s, c } = useTheme(),
    [limit, more] = useState(grouped ? 4 : 10);
  const events = useMemo(
    () => (grouped ? tournaments(matches) : []),
    [grouped, matches],
  );
  const count = grouped ? events.length : matches.length;
  if (!count) return <Txt muted>{t.match.noData}</Txt>;
  return (
    <>
      <Heading suffix={String(count)}>
        {grouped ? t.events : t.recorded}
      </Heading>
      {grouped ? (
        <View style={{ gap: 10 }}>
          {events.slice(0, limit).map((event, i) => (
            <EventPanel key={event.id} name={name} first={!i} event={event} />
          ))}
        </View>
      ) : (
        <View style={[s.panel, { gap: 0, paddingVertical: 0 }]}>
          {matches.slice(0, limit).map((m) => (
            <ResultRow
              key={m.event + m.date + m.opponent + m.round}
              name={name}
              match={m}
              showEvent
            />
          ))}
        </View>
      )}
      {count > limit && (
        <Tap
          onPress={() => more(limit + (grouped ? 5 : 12))}
          style={[s.center, { minHeight: 45 }]}
        >
          <Txt bold style={{ color: c.accent }}>
            {t.elo.more} · {limit} / {count}
          </Txt>
        </Tap>
      )}
      <Txt style={s.sub}>{t.recordScope}</Txt>
    </>
  );
}
