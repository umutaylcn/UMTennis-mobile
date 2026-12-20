import type { Archive, Match, Result, Surface } from "../schemas";
import { surfaces } from "../schemas";
import { matchesSearch, normalizeSearchText } from "../data/search";
import { previousTournamentName } from "../data/tournament-display";
export const zones = [
  "local",
  "UTC",
  "Europe/London",
  "Europe/Paris",
  "Europe/Athens",
  "Europe/Istanbul",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Hong_Kong",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
];
// Keep repeated row formatting off the expensive native Intl constructor path.
const formats = new Map<string, Intl.DateTimeFormat>();
export function dateText(
  value: string | number,
  lang: string,
  zone: string,
  options: Intl.DateTimeFormatOptions,
) {
  const key = JSON.stringify([lang, zone, options]);
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, {
      timeZone: zone === "local" ? undefined : zone,
      ...options,
    });
    if (formats.size >= 64) formats.clear();
    formats.set(key, format);
  }
  return format.format(new Date(value));
}
export function day(m: Match, zone: string) {
  return m.schedule_precision === "tba"
    ? "tba"
    : dateText(
        m.start_time_utc,
        "sv-SE",
        m.schedule_precision === "date_only" ? "UTC" : zone,
        { year: "numeric", month: "2-digit", day: "2-digit" },
      );
}
export function rank(a: Archive, period: string, dim: Surface, query: string) {
  const idx = surfaces.indexOf(dim);
  const entries: { name: string; value: number; year?: number }[] =
    period === "peaks"
      ? a.peaks[dim].map(([name, value, year]) => ({ name, value, year }))
      : (period === "current" ? a.current : (a.seasons[period] ?? [])).flatMap(
          ([name, ...ratings]) =>
            ratings[idx] == null ? [] : [{ name, value: ratings[idx] }],
        );
  return entries
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
    .map((r, i) => ({ ...r, rank: i + 1 }))
    .filter((r) => matchesSearch(query, [r.name]));
}
export function stats(matches: Result[]) {
  const correct = matches.filter(
    (m) => m.match_status !== "defaulted" && m.prediction_correct,
  ).length;
  const count = matches.filter((m) => m.match_status !== "defaulted").length;
  return {
    correct,
    count,
    wrong: count - correct,
    void: matches.length - count,
    accuracy: count ? (100 * correct) / count : null,
  };
}
export const emptyFilter = {
  query: "",
  tournaments: [] as string[],
  rounds: [] as string[],
  surface: "",
  result: "",
  low: 50,
  high: 100,
  favorites: false,
};
export type Filter = typeof emptyFilter;
export function toggleOption(values: string[], item: string) {
  if (!item) return [];
  return values.includes(item)
    ? values.filter((v) => v !== item)
    : [...values, item];
}
export function isFavorite(
  name: string,
  favorites: Readonly<Record<string, string>>,
) {
  return Object.hasOwn(favorites, normalizeSearchText(name));
}

export function favoriteSides(
  match: Pick<Match, "p1_name" | "p2_name">,
  favorites: Readonly<Record<string, string>>,
) {
  return [
    isFavorite(match.p1_name, favorites),
    isFavorite(match.p2_name, favorites),
  ] as const;
}

export const identity = (m: Match | Result) =>
  [
    m.match_id,
    m.tournament_name,
    ...[m.p1_name, m.p2_name].map(normalizeSearchText).sort(),
  ].join("|");
export function matchTournament(m: Match | Result) {
  return "match_status" in m
    ? previousTournamentName(m.tournament_name)
    : m.tournament_name;
}
export function matchVerdict(m: Match | Result) {
  if (!("match_status" in m)) return "";
  return m.match_status === "defaulted"
    ? "void"
    : m.prediction_correct
      ? "correct"
      : "wrong";
}
export function filterMatches<T extends Match | Result>(
  matches: T[],
  f: Filter,
  favs: string[],
) {
  return matches.filter((m) => {
    const tour = matchTournament(m);
    return (
      (!f.tournaments.length || f.tournaments.includes(tour)) &&
      (!f.surface || m.surface === f.surface) &&
      (!f.rounds.length || f.rounds.includes(m.round)) &&
      (!f.result || matchVerdict(m) === f.result) &&
      m.confidence * 100 >= f.low &&
      m.confidence * 100 <= f.high &&
      (!f.favorites ||
        [m.p1_name, m.p2_name].some((name) =>
          favs.includes(normalizeSearchText(name)),
        )) &&
      matchesSearch(f.query, [
        m.p1_name,
        m.p2_name,
        tour,
        m.tournament_name,
        m.round,
      ])
    );
  });
}
