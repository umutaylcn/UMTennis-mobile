import type { Match, Result } from "../schemas";
import {
  emptyFilter,
  filterMatches,
  matchTournament,
  matchVerdict,
  type Filter,
} from "./tennis";

const order = [
  "F",
  "SF",
  "QF",
  "R16",
  "R32",
  "R64",
  "R128",
  "R256",
  "RR",
  "Q3",
  "Q2",
  "Q1",
];
function stage(round: string) {
  const index = order.indexOf(round.toUpperCase());
  return index < 0 ? order.length : index;
}

// The day is already applied. Ignore just the category being edited so a second
// tournament or round remains selectable while other groups follow the draft.
export function filterOptions(
  items: (Match | Result)[],
  draft: Filter,
  favorites: string[],
) {
  // Evaluate the fuzzy search once, even for large result archives.
  const pool = filterMatches(
    items,
    { ...emptyFilter, query: draft.query, low: draft.low, high: draft.high },
    favorites,
  );
  const matching = (patch: Partial<Filter>) =>
    filterMatches(pool, { ...draft, ...patch, query: "" }, favorites);
  const unique = (values: string[]) =>
    Array.from(new Set(values.filter(Boolean)));
  const tournaments = unique(
    matching({ tournaments: [] }).map(matchTournament),
  ).sort();
  const rounds = unique(matching({ rounds: [] }).map((m) => m.round)).sort(
    (a, b) => stage(a) - stage(b) || a.localeCompare(b),
  );
  const surfaces = unique(matching({ surface: "" }).map((m) => m.surface));
  const verdicts = new Set(matching({ result: "" }).map(matchVerdict));
  const results = (["correct", "wrong", "void"] as const).filter((key) =>
    verdicts.has(key),
  );
  const hasFavorites =
    favorites.length > 0 && matching({ favorites: true }).length > 0;
  return {
    tournaments,
    rounds,
    surfaces,
    results,
    hasFavorites,
    count: matching({}).length,
  };
}
