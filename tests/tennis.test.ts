import test from "node:test";
import assert from "node:assert/strict";
import raw from "./previous.json";
import turin from "./turin.json";
import {
  prime,
  upcomingSchema,
  previousSchema,
  eloSchema,
  surfaces,
} from "../src/schemas";
import { visibleUpcomingMatches } from "../src/data/upcoming-filter";
import { nextTournaments } from "../src/data/tournament-calendar";
import { matchesSearch } from "../src/data/search";
import {
  day,
  zones,
  emptyFilter,
  filterMatches,
  stats,
  rank,
  isFavorite,
  dateText,
} from "../src/utils/tennis";
import copy from "../src/data/copy.json";
const results = previousSchema.parse(raw).matches;
const real = upcomingSchema.parse(turin);
test("2026-12-09 snapshot, Laver Cup excluded, retirements scored, DQ void", () => {
  assert.equal(raw.matches.length, 415);
  assert.equal(results.length, 412);
  assert.ok(
    results.some(
      (m) => m.match_id === -2026102401 && m.tournament_name === "Lyon",
    ),
  );
  const summary = stats(results);
  assert.equal(summary.count, 411);
  assert.equal(summary.correct, 267);
  assert.equal(summary.accuracy?.toFixed(2), "64.96");
  const f = filterMatches(results, { ...emptyFilter, result: "void" }, []);
  assert.equal(f.length, 1);
  assert.equal(stats(f).accuracy, null);
  assert.ok(
    results.some(
      (m) => m.match_status === "retirement" && m.prediction_correct != null,
    ),
  );
});
test("filters and typo tolerant search", () => {
  assert.ok(matchesSearch("mensik", ["Jakub Menšík"]));
  assert.ok(matchesSearch("alcarz", ["Carlos Alcaraz"]));
  assert.ok(matchesSearch("yilmaz", ["Yılmaz"]));
  const f = filterMatches(
    results,
    {
      ...emptyFilter,
      query: "Alcaraz",
      rounds: ["F"],
      low: 70,
      high: 75,
      tournaments: ["Finals - Turin"],
      surface: "Hard",
      favorites: true,
      result: "correct",
    },
    ["alexander zverev"],
  );
  assert.equal(f.length, 1);
  assert.equal(stats(f).accuracy, 100);
  assert.equal(
    filterMatches(real.matches, { ...emptyFilter, favorites: true }, [
      "carlos alcaraz",
    ]).length,
    2,
  );
});
test("real fixture links and malformed data", () => {
  assert.equal(real.matches.length, 3);
  assert.equal(
    visibleUpcomingMatches(real.matches, [], Date.parse(turin.generated_at_utc))
      .length,
    3,
  );
  assert.equal(real.predictions[219743].p1_win_probability, 0.9273);
  assert.ok(!upcomingSchema.safeParse({ ...turin, predictions: {} }).success);
  assert.ok(
    !upcomingSchema.safeParse({
      ...turin,
      matches: [{ ...turin.matches[0], p1_name: "?" }],
    }).success,
  );
  assert.ok(!previousSchema.safeParse({ matches: [null] }).success);
});
test("Showroom stays isolated", () => {
  assert.equal(prime.length, 9);
  assert.equal(new Set(prime.map((m) => m.match_id)).size, 9);
  assert.ok(
    prime.every(
      (m) =>
        m.match_id < 0 &&
        m.p1_season &&
        m.p2_season &&
        m.h2h_through_season &&
        Math.abs(m.p1_win_probability + m.p2_win_probability - 1) < 0.0002,
    ),
  );
  assert.ok(
    !upcomingSchema.safeParse({
      ...turin,
      matches: prime,
      predictions: Object.fromEntries(prime.map((m) => [m.match_id, m])),
    }).success,
  );
});
test("expiry and removal rules", () => {
  for (const precision of ["time", "not_before", "date_only", "tba"] as const) {
    const match = { ...real.matches[0], schedule_precision: precision };
    const end =
      Date.parse(match.start_time_utc) +
      (["date_only", "tba"].includes(precision) ? 36 : 3) * 3600000;
    assert.equal(visibleUpcomingMatches([match], [], end).length, 1);
    assert.equal(visibleUpcomingMatches([match], [], end + 1).length, 0);
    assert.equal(visibleUpcomingMatches([match], [match], end).length, 0);
  }
});
test("calendar, language coverage and time zones", () => {
  const now = Date.parse("2027-01-04T22:00:00Z");
  assert.equal(nextTournaments(now, "Europe/London").length, 4);
  assert.equal(nextTournaments(now, "Europe/Istanbul")[0].date, "2027-01-11");
  assert.equal(nextTournaments(Date.parse("2027-12-01"), "UTC").length, 0);
  assert.equal(zones.length, 19);
  assert.equal(Object.keys(copy).length, 6);
  for (const [lang, d] of Object.entries(copy)) {
    for (const group of [
      "history",
      "model",
      "match",
      "labels",
      "show",
    ] as const)
      assert.deepEqual(
        Object.keys(d[group]).sort(),
        Object.keys(copy.en[group]).sort(),
      );
    for (const z of zones)
      assert.ok(dateText(now, lang, z, { hour: "numeric" }));
  }
  assert.equal(
    day(real.matches[2], "Asia/Tokyo"),
    day(real.matches[2], "America/New_York"),
  );
});
test("Rankings mark a favorite by name across podium, search and historical lists", () => {
  const favorites = { "carlos alcaraz": "Carlos Alcaraz" };
  const archive = eloSchema.parse({
    stateAsOf: "2026-10-10",
    current: [
      ["Carlos Alcaráz", 2300, 1700, 2200, 2100],
      ["One", 2200, 2100, 1800, 1700],
      ["Two", 2100, 2000, 1800, 1700],
      ["Three", 2000, 1900, 1800, 1700],
    ],
    seasons: { 2024: [["Carlos Alcaraz", 2200, 2100, 1800, 1700]] },
    peaks: Object.fromEntries(
      surfaces.map((d) => [d, [["Carlos Alcaraz", 2300, 2025, 2400]]]),
    ),
  });
  const marked = (period: string, surface: "Hard" | "Overall", query = "") =>
    rank(archive, period, surface, query)
      .filter((r) => isFavorite(r.name, favorites))
      .map((r) => r.rank);
  assert.deepEqual(marked("current", "Overall"), [1]);
  assert.deepEqual(marked("current", "Hard"), [4]);
  assert.deepEqual(marked("current", "Hard", "alcaraz"), [4]);
  assert.deepEqual(marked("2024", "Hard"), [1]);
  assert.deepEqual(marked("peaks", "Overall"), [1]);
  assert.equal(isFavorite("Carlos Alcaraz", {}), false);
});

test("Elo ranks before search and excludes missing surface ratings", () => {
  const a = eloSchema.parse({
    stateAsOf: "2026-10-10",
    current: [
      ["One", 2100, null, 1800, 1900],
      ["Two", 2000, 1950, 1790, 1700],
    ],
    seasons: { 2012: [["Three", 2200, 2100, 1800, 1700]] },
    peaks: Object.fromEntries(
      surfaces.map((d) => [d, [["One", 2300, 2011, 2400]]]),
    ),
  });
  assert.equal(rank(a, "current", "Overall", "Two")[0].rank, 2);
  assert.equal(rank(a, "current", "Hard", "").length, 1);
  assert.equal(rank(a, "2012", "Clay", "")[0].value, 1800);
  assert.equal(rank(a, "peaks", "Hard", "")[0].year, 2011);
});
