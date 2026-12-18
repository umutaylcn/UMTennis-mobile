import test from "node:test";
import assert from "node:assert/strict";
import previous from "./previous.json";
import { previousSchema } from "../src/schemas";
import {
  toggleOption,
  dateText,
  emptyFilter,
  filterMatches,
  stats,
} from "../src/utils/tennis";
import {
  visibleSections,
  resultSections,
  sideStats,
} from "../src/utils/results";
const matches = previousSchema.parse(previous).matches;
test("Group Turin aliases without losing scores, changing order inside a group, or mixing years", () => {
  const groups = resultSections(matches);
  assert.equal(groups[0].title, "Finals - Turin");
  assert.deepEqual(groups[0].data, matches.slice(0, 14));
  const grouped = groups.flatMap((g) => g.data);
  assert.equal(grouped.length, 412);
  assert.equal(new Set(grouped.map((m) => m.match_id)).size, 412);
  assert.deepEqual(stats(grouped), stats(matches));
  const first = matches[0];
  assert.equal(
    resultSections([
      first,
      {
        ...first,
        start_time_utc: first.start_time_utc.replace("2026", "2025"),
      },
      { ...first, surface: "Grass" },
    ]).length,
    3,
  );
  assert.deepEqual(resultSections([]), []);
});
test("Sets follow the actual winner, model choices follow the recorded prediction", () => {
  const final = sideStats(matches[0]);
  assert.deepEqual(
    final.players.map((p) => [p.won, p.predicted, p.sets]),
    [
      [false, false, 0],
      [true, true, 2],
    ],
  );
  const upset = matches.find(
    (m) => m.prediction_correct === false && m.match_status === "completed",
  )!;
  const { players, verdict } = sideStats(upset);
  assert.equal(verdict, "wrong");
  assert.equal(players.find((p) => p.won)?.name, upset.actual_winner);
  assert.equal(players.find((p) => p.predicted)?.name, upset.predicted_winner);
  assert.deepEqual(
    sideStats({ ...upset, predicted_side: undefined, actual_side: undefined })
      .players,
    players,
  );
  assert.ok(
    sideStats({
      ...upset,
      winner_sets: null,
      loser_sets: undefined,
    }).players.every((p) => p.sets === null),
  );
});
test("Retirement with tied sets keeps the declared winner, DQ has no scored result", () => {
  const retired = matches.find(
    (m) => m.match_status === "retirement" && m.winner_sets === m.loser_sets,
  )!;
  assert.equal(
    sideStats(retired).players.find((p) => p.won)?.name,
    retired.actual_winner,
  );
  const [dq] = filterMatches(matches, { ...emptyFilter, result: "void" }, []);
  assert.equal(sideStats(dq).verdict, "void");
  assert.ok(sideStats(dq).players.every((p) => p.sets === null && !p.won));
  assert.equal(stats(resultSections([dq])[0].data).accuracy, null);
});
test("Filtered results preserve confidence, prediction timestamps, and time zone", () => {
  const filtered = filterMatches(
    matches,
    { ...emptyFilter, tournaments: ["Finals - Turin"], rounds: ["F"], low: 70 },
    [],
  );
  assert.equal(filtered.length, 1);
  const [final] = resultSections(filtered)[0].data;
  assert.equal(final.confidence, 0.7328);
  assert.equal(final.captured_at_utc, previous.matches[0].captured_at_utc);
  assert.equal(final.state_as_of_utc, previous.matches[0].state_as_of_utc);
  assert.equal(
    final.scheduled_start_time_utc,
    previous.matches[0].scheduled_start_time_utc,
  );
  assert.equal(
    final.actual_played_at_utc,
    previous.matches[0].actual_played_at_utc,
  );
  assert.equal(
    dateText(final.start_time_utc, "tr", "Europe/Istanbul", {
      day: undefined,
      month: undefined,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    "20:15",
  );
});

test("Choices combine within one category, intersect across categories and reset independently", () => {
  const tournaments = toggleOption(toggleOption([], "Paris"), "Stockholm");
  const rounds = toggleOption(["F"], "SF");
  const chosen = filterMatches(
    matches,
    { ...emptyFilter, tournaments, rounds },
    [],
  );
  assert.deepEqual(
    chosen,
    matches.filter(
      (m) =>
        ["Paris", "Stockholm"].includes(m.tournament_name) &&
        ["F", "SF"].includes(m.round),
    ),
  );
  assert.equal(new Set(chosen.map((m) => m.round)).size, 2);
  assert.equal(new Set(chosen.map((m) => m.tournament_name)).size, 2);
  assert.deepEqual(toggleOption(tournaments, "Paris"), ["Stockholm"]);
  assert.deepEqual(toggleOption(rounds, ""), []);
  assert.deepEqual(rounds, ["F", "SF"]);
});
test("Tournament visibility leaves the filtered sample unchanged", () => {
  const groups = resultSections(matches),
    closed = new Set([groups[0].key, groups[2].key]);
  const shown = visibleSections(groups, closed);
  assert.equal(shown.length, groups.length);
  assert.equal(shown[0].data.length, 0);
  assert.equal(shown[2].data.length, 0);
  assert.deepEqual(shown[1], groups[1]);
  assert.equal(groups[0].data.length, 14);
  assert.deepEqual(visibleSections(groups, new Set()), groups);
  assert.equal(stats(groups.flatMap((g) => g.data)).correct, 267);
});
