// Framework-independent profile selectors. The app supplies validated feeds and
// an optional index of archived matches. No React, router or device APIs.
import type { Archive, Result, Surface } from "../schemas";
import { normalizeSearchText } from "../data/search";
import { previousTournamentName } from "../data/tournament-display";
import { sideStats } from "../utils/results";

const aliases: Record<string, string> = {
  "daniel adolfo vallejo": "adolfo daniel vallejo",
  "yunchaokete bu": "bu yunchaokete",
  "coleman chak lam wong": "coleman wong",
};
export function playerKey(name: string) {
  const key = normalizeSearchText(name);
  return Object.hasOwn(aliases, key) ? aliases[key] : key;
}
export const dimensions = [
  "Overall",
  "Hard",
  "Clay",
  "Grass",
] as const satisfies readonly Surface[];
export function playerRatings(name: string, archive: Archive) {
  const key = playerKey(name);
  const find = <T extends [string, ...unknown[]]>(rows: T[]) =>
    rows.find((r) => r[0] === name) ??
    rows.find((r) => playerKey(r[0]) === key);
  const current = find(archive.current);
  const seasons = Object.entries(archive.seasons)
    .map(([year, rows]) => ({ year, values: find(rows) }))
    .sort((a, b) => a.year.localeCompare(b.year));
  return dimensions.map((surface, i) => {
    const value = current?.[i + 1] as number | null | undefined;
    const points = seasons.flatMap(({ year, values }) => {
      const y = values?.[i + 1] as number | null | undefined;
      return y == null ? [] : [{ x: year, y }];
    });
    const row = find(archive.peaks[surface]);
    const peak = row ? { value: row[1], year: row[2] } : null;
    const bestSeason = points.reduce<(typeof points)[number] | null>(
      (best, p) => (!best || p.y > best.y ? p : best),
      null,
    );
    const rank =
      value == null
        ? null
        : 1 +
          archive.current.filter((r) => {
            const n = r[i + 1] as number | null;
            return (
              n != null &&
              (n > value ||
                (n === value && r[0].localeCompare(current![0]) < 0))
            );
          }).length;
    return { surface, value, rank, points, peak, bestSeason };
  });
}
export type Ratings = ReturnType<typeof playerRatings>;
type Pair<T> = [T, T];
type Metric = number | null;
export const metrics = [
  "aces",
  "doubleFaults",
  "serve",
  "return",
  "bpSaved",
] as const;
type Line = [Metric, Metric, Metric, Metric, Metric];
type Stored = [
  string,
  string,
  string,
  string,
  string,
  boolean,
  string,
  Pair<Metric>,
  Pair<number>[],
  Pair<Line>,
];
export type PlayerMatch = {
  date: string;
  event: string;
  surface: string;
  round: string;
  opponent: string;
  won: boolean | null;
  status: string;
  sets: Pair<Metric>;
  games: Pair<number>[];
  lines: Pair<Line> | null;
  model?: {
    probability: number;
    pick: string;
    verdict: "correct" | "wrong" | "void";
  };
};
export type Snapshot = Readonly<Record<string, string>>;
function storedMatches(key: string, index: Snapshot): PlayerMatch[] {
  if (!Object.hasOwn(index, key)) return [];
  const records: Stored[] = JSON.parse(index[key]);
  return records.map(
    ([
      date,
      event,
      surface,
      round,
      opponent,
      won,
      status,
      sets,
      games,
      lines,
    ]) => ({
      date,
      event,
      surface,
      round,
      opponent,
      won: status === "defaulted" ? null : won,
      status,
      sets,
      games,
      lines,
    }),
  );
}
// The September–October 2026 previous feed used abbreviated display names.
const shortNames2026: Record<string, string> = {
  "T. Skatov": "Timofey Skatov",
  "K. Nishikori": "Kei Nishikori",
  "H. Rune": "Holger Rune",
  "U. Humbert": "Ugo Humbert",
  "A. Davidovich Fokina": "Alejandro Davidovich Fokina",
};
function liveMatch(m: Result, key: string): PlayerMatch | null {
  const full = (name: string) =>
    m.start_time_utc.startsWith("2026-") && Object.hasOwn(shortNames2026, name)
      ? shortNames2026[name]
      : name;
  const side =
    playerKey(full(m.p1_name)) === key
      ? 0
      : playerKey(full(m.p2_name)) === key
        ? 1
        : -1;
  if (side < 0) return null;
  const { players, verdict } = sideStats(m),
    player = players[side],
    other = players[1 - side];
  return {
    date: m.actual_played_at_utc ?? m.start_time_utc,
    event: previousTournamentName(m.tournament_name),
    surface: m.surface,
    round: m.round,
    opponent: full(other.name),
    won: player.won ? true : other.won ? false : null,
    status: m.match_status,
    sets: [player.sets, other.sets],
    games: [],
    lines: null,
    model: {
      probability: m.confidence,
      pick: full(m.predicted_winner),
      verdict,
    },
  };
}
function sameMatch(m: PlayerMatch, n: PlayerMatch) {
  return (
    n.event === m.event &&
    n.surface === m.surface &&
    playerKey(n.opponent) === playerKey(m.opponent) &&
    Math.abs(Date.parse(n.date) - Date.parse(m.date)) < 48 * 3600000 &&
    (m.round === n.round || (m.round !== "RR" && n.round !== "RR"))
  );
}
export function playerMatches(
  name: string,
  previous: readonly Result[],
  index: Snapshot = {},
) {
  const key = playerKey(name);
  const matches = storedMatches(key, index);
  const seen = new Set<number>();
  for (const row of previous) {
    if (seen.has(row.match_id) || /\blaver\s+cup\b/i.test(row.tournament_name))
      continue;
    const match = liveMatch(row, key);
    if (!match) continue;
    seen.add(row.match_id);
    const i = matches.findIndex((m) => !m.model && sameMatch(m, match));
    if (i < 0) {
      matches.push(match);
      continue;
    }
    const prior = matches[i];
    // Never attach stats from a conflicting score or reversed winner.
    if (
      match.won !== null &&
      prior.won === match.won &&
      match.sets.every((v, j) => v == null || v === prior.sets[j])
    ) {
      match.lines = prior.lines;
      match.games = prior.games;
      match.sets = [
        match.sets[0] ?? prior.sets[0],
        match.sets[1] ?? prior.sets[1],
      ];
    }
    matches[i] = match;
  }
  return matches.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
export function record(matches: PlayerMatch[]) {
  const counted = matches.filter((m) => m.won !== null);
  const wins = counted.filter((m) => m.won).length;
  return {
    wins,
    losses: counted.length - wins,
    count: counted.length,
    rate: counted.length ? (100 * wins) / counted.length : null,
  };
}
export function performance(matches: PlayerMatch[]) {
  const valid = matches.filter(
    (m) => m.status === "completed" && m.won !== null,
  );
  return metrics.map((metric, i) => {
    const samples = valid.flatMap((m) => m.lines?.[0][i] ?? []);
    return {
      metric,
      count: samples.length,
      average: samples.length
        ? samples.reduce((a, b) => a + b, 0) / samples.length
        : null,
    };
  });
}
export function tournaments(matches: PlayerMatch[]) {
  const groups = new Map<string, PlayerMatch[]>();
  for (const m of matches) {
    const id = JSON.stringify([m.event, m.date.slice(0, 4), m.surface]);
    const group = groups.get(id) ?? [];
    group.push(m);
    groups.set(id, group);
  }
  return [...groups].map(([id, rows]) => {
    const last = rows[0];
    const outcome:
      "unknown" | "champion" | "finalist" | "group" | "latest" | "exit" =
      last.won == null
        ? "unknown"
        : last.round === "F"
          ? last.won
            ? "champion"
            : "finalist"
          : last.round === "RR"
            ? "group"
            : last.won || !last.round
              ? "latest"
              : "exit";
    return { id, last, outcome, rows, ...record(rows) };
  });
}
export type Tournament = ReturnType<typeof tournaments>[number];
