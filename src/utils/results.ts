import type { Result } from "../schemas";
import { previousTournamentName } from "../data/tournament-display";
export type TournamentSection = {
  key: string;
  title: string;
  surface: string;
  year: string;
  data: Result[];
};
// The feed is newest first. Keep its order within each tournament and
// place the tournament with the most recent matching fixture first.
export function resultSections(matches: Result[]) {
  const groups = new Map<string, TournamentSection>();
  for (const match of matches) {
    const title = previousTournamentName(match.tournament_name);
    const year = match.start_time_utc.slice(0, 4);
    const key = JSON.stringify([year, title, match.surface]);
    let section = groups.get(key);
    if (!section) {
      section = { key, title, year, surface: match.surface, data: [] };
      groups.set(key, section);
    }
    section.data.push(match);
  }
  return [...groups.values()];
}
export function visibleSections(
  groups: TournamentSection[],
  collapsed: ReadonlySet<string>,
) {
  return groups.map((group) =>
    collapsed.has(group.key) ? { ...group, data: [] } : group,
  );
}
export function sideStats(m: Result) {
  const skip = m.match_status === "defaulted";
  const winner =
    m.actual_side ??
    (m.actual_winner === m.p1_name
      ? "p1"
      : m.actual_winner === m.p2_name
        ? "p2"
        : null);
  const pick =
    m.predicted_side ??
    (m.predicted_winner === m.p1_name
      ? "p1"
      : m.predicted_winner === m.p2_name
        ? "p2"
        : null);
  const verdict = skip ? "void" : m.prediction_correct ? "correct" : "wrong";
  const players = (["p1", "p2"] as const).map((side) => ({
    side,
    name: side === "p1" ? m.p1_name : m.p2_name,
    probability: side === "p1" ? m.p1_win_probability : m.p2_win_probability,
    predicted: side === pick,
    won: side === winner && !skip,
    sets:
      skip || !winner
        ? null
        : ((side === winner ? m.winner_sets : m.loser_sets) ?? null),
  }));
  return { verdict, players } as const;
}
