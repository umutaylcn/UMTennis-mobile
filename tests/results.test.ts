import test from "node:test";
import assert from "node:assert/strict";
import previous from "./previous.json";
import { filterOptions } from "../src/utils/filterOptions";
import { previousSchema } from "../src/schemas";
import {
  toggleOption,
  dateText,
  emptyFilter,
  favoriteSides,
  filterMatches,
  stats,
} from "../src/utils/tennis";
import {
  visibleSections,
  resultSections,
  sideStats,
} from "../src/utils/results";
const matches = previousSchema.parse(previous).matches;
test("Favorite markers follow player names on either side, independent of winners and predictions", () => {
  const alcaraz = { "carlos alcaraz": "Carlos Alcaraz" };
  const both = { ...alcaraz, "alexander zverev": "Alexander Zverev" };
  assert.deepEqual(favoriteSides(matches[0], {}), [false, false]);
  assert.deepEqual(favoriteSides(matches[0], alcaraz), [false, true]);
  assert.deepEqual(favoriteSides(matches[1], alcaraz), [true, false]);
  assert.deepEqual(favoriteSides(matches[0], both), [true, true]);
  const marked = matches.filter((m) => favoriteSides(m, both).some(Boolean));
  assert.deepEqual(
    marked,
    filterMatches(
      matches,
      { ...emptyFilter, favorites: true },
      Object.keys(both),
    ),
  );
  assert.deepEqual(
    favoriteSides(
      { p1_name: "João Fonseca", p2_name: "Carlos Alcaraz" },
      { "joao fonseca": "Joao Fonseca" },
    ),
    [true, false],
  );
});
test("Results options share the match filters, unify Turin and match the applied count", () => {
  const all = filterOptions(matches, emptyFilter, []);
  assert.equal(all.count, 412);
  assert.deepEqual(all.rounds, [
    "F",
    "SF",
    "QF",
    "R16",
    "R32",
    "R64",
    "R128",
    "RR",
  ]);
  assert.deepEqual(all.results, ["correct", "wrong", "void"]);
  assert.deepEqual(
    all.tournaments.filter((n) => n.includes("Turin")),
    ["Finals - Turin"],
  );
  const turin = filterOptions(
    matches,
    { ...emptyFilter, tournaments: ["Finals - Turin"] },
    [],
  );
  assert.equal(turin.count, 14);
  assert.deepEqual(turin.surfaces, ["Hard"]);
  assert.deepEqual(turin.rounds, ["F", "SF", "RR"]);
  assert.deepEqual(turin.results, ["correct"]);
  assert.equal(turin.hasFavorites, false);
  const two = {
    ...emptyFilter,
    tournaments: ["Finals - Turin", "Paris"],
    rounds: ["F", "SF"],
    result: "correct",
    low: 55,
  };
  const selected = filterOptions(matches, two, []);
  assert.equal(selected.count, filterMatches(matches, two, []).length);
  assert.ok(selected.tournaments.includes("Finals - Turin"));
  assert.ok(selected.rounds.includes("QF"));
});
test("A void result only offers matching tournaments while the verdict remains editable", () => {
  const draft = { ...emptyFilter, result: "void" };
  const options = filterOptions(matches, draft, []);
  const [voidMatch] = filterMatches(matches, draft, []);
  assert.equal(options.count, 1);
  assert.deepEqual(options.rounds, [voidMatch.round]);
  assert.deepEqual(options.surfaces, [voidMatch.surface]);
  assert.deepEqual(options.tournaments, [voidMatch.tournament_name]);
  assert.deepEqual(options.results, ["correct", "wrong", "void"]);
});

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
