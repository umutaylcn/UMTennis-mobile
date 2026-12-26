import test from "node:test";
import assert from "node:assert/strict";
import previous from "./previous.json";
import snapshot from "../src/data/profile-results.json";
import { previousSchema, eloSchema, surfaces } from "../src/schemas";
import {
  playerKey,
  playerRatings,
  playerMatches,
  filterHistory,
  historySurfaces,
  matchSeason,
  resultDetails,
  record,
  performance,
  tournaments,
} from "../src/profile";
const results = previousSchema.parse(previous).matches;
const shelton = playerMatches("Ben Shelton", results, snapshot);
test("Every offline player can retrieve each archived court without dropping a result", () => {
  let total = 0;
  for (const name of Object.keys(snapshot)) {
    assert.equal(playerKey(name), name);
    const rows = playerMatches(name, [], snapshot);
    assert.ok(rows.length, name);
    const bySurface = historySurfaces(rows).flatMap((surface) =>
      filterHistory(rows, "all", surface),
    );
    assert.equal(bySurface.length, rows.length, name);
    assert.equal(
      record(rows).count,
      rows.filter((row) => row.status !== "defaulted").length,
      name,
    );
    total += rows.length;
  }
  assert.equal(total, 212936);
});
test("Nadal's last clay events do not hide earlier courts or seasons", () => {
  const matches = playerMatches("Rafael Nadal", [], snapshot);
  assert.deepEqual(historySurfaces(matches), [
    "Hard",
    "Clay",
    "Grass",
    "Carpet",
  ]);
  assert.equal(matches.length, 1272);
  assert.equal(filterHistory(matches, "all", "Hard").length, 654);
  assert.equal(filterHistory(matches, "all", "Grass").length, 96);
  assert.equal(filterHistory(matches, "all", "Clay").length, 516);
  assert.equal(filterHistory(matches, "all", "Carpet").length, 6);
  for (const [year, surface, event] of [
    ["2008", "Grass", "Wimbledon"],
    ["2010", "Clay", "Roland Garros"],
    ["2022", "Hard", "Australian Open"],
  ]) {
    const rows = filterHistory(matches, year, surface);
    assert.ok(rows.some((m) => m.event === event && m.round === "F" && m.won));
    assert.ok(
      rows.every((m) => matchSeason(m) === year && m.surface === surface),
    );
  }
  assert.equal(filterHistory(matches, "2024", "Grass").length, 0);
});
test("The archive spans active and former players, including seasons starting in December", () => {
  for (const name of [
    "Roger Federer",
    "Jannik Sinner",
    "Ben Shelton",
    "Novak Djokovic",
  ]) {
    const rows = playerMatches(name, results, snapshot);
    assert.ok(new Set(rows.map(matchSeason)).size > 1, name);
    assert.ok(historySurfaces(rows).length >= 3, name);
    assert.ok(
      rows.every((m, i) => i === 0 || m.date <= rows[i - 1].date),
      name,
    );
  }
  assert.equal(
    matchSeason({
      ...shelton[0],
      date: "2023-12-31",
      tournamentId: "2024-123",
    }),
    "2024",
  );
});
test("Results preserve the feed order even when the profile displays the opponent first", () => {
  const { name, match } = resultDetails(results[1], snapshot);
  assert.equal(name, "Carlos Alcaraz");
  assert.equal(match.opponent, "Ben Shelton");
  assert.deepEqual(match.sets, [2, 1]);
  assert.deepEqual(match.games, [
    [3, 6],
    [6, 3],
    [7, 6],
  ]);
  assert.deepEqual(
    match.lines?.map((row) => row[0]),
    [12, 14],
  );
  assert.equal(match.model?.probability, results[1].confidence);
  assert.equal(match.model?.verdict, "correct");
  assert.deepEqual(resultDetails(results[0], snapshot).match.sets, [0, 2]);
});
test("A unique box score exists for every non-defaulted result in the fixture archive", () => {
  for (const row of results) {
    const { match } = resultDetails(row, snapshot);
    if (row.match_status === "defaulted") {
      assert.equal(match.won, null);
      assert.equal(match.lines, null);
      assert.deepEqual(match.sets, [null, null]);
      continue;
    }
    assert.ok(
      match.lines?.some((line) => line.some((v) => v != null)),
      String(row.match_id),
    );
    assert.ok(match.games.length, String(row.match_id));
    assert.equal(match.status, row.match_status);
  }
});
test("A conflicting or absent snapshot never supplies invented stats", () => {
  const row = results[1];
  for (const match of [
    resultDetails(row, {}).match,
    resultDetails({ ...row, winner_sets: 3 }, snapshot).match,
  ]) {
    assert.equal(match.lines, null);
    assert.deepEqual(match.games, []);
    assert.equal(match.model?.pick, row.predicted_winner);
  }
});
test("The Turin play-offs and groups share one event and predictions enrich results once", () => {
  const [turin, paris] = tournaments(shelton);
  assert.equal(turin.outcome, "exit");
  assert.ok(
    turin.rows.every((m) => m.games.length > 0 && m.lines?.[0][0] != null),
  );
  assert.equal(turin.last.round, "SF");
  assert.deepEqual([turin.wins, turin.losses], [2, 2]);
  assert.equal(paris.outcome, "finalist");
  assert.equal(
    shelton.length,
    playerMatches("Ben Shelton", [], snapshot).length,
  );
  assert.equal(shelton.filter((m) => m.model).length, 13);
  assert.deepEqual(shelton[0].sets, [1, 2]);
  assert.deepEqual(shelton[0].games, [
    [6, 3],
    [3, 6],
    [6, 7],
  ]);
  assert.deepEqual(
    shelton[0].lines?.map((r) => r[0]),
    [14, 12],
  );
  assert.equal(shelton[0].model?.pick, "Carlos Alcaraz");
});
test("Tournament status only claims a placement for a final", () => {
  const [alcaraz] = tournaments(
    playerMatches("Carlos Alcaraz", results, snapshot),
  );
  assert.equal(alcaraz.outcome, "champion");
  assert.deepEqual(alcaraz.last.sets, [2, 0]);
  assert.equal(tournaments([shelton[1]])[0].outcome, "group");
  assert.equal(
    tournaments([{ ...shelton[1], round: "R16" }])[0].outcome,
    "latest",
  );
  assert.equal(
    tournaments(playerMatches("Jannik Sinner", results, snapshot))[0].outcome,
    "champion",
  );
  assert.equal(
    playerMatches("Roger Federer", [], snapshot)[0].event,
    "Wimbledon",
  );
  assert.deepEqual(playerMatches("Unknown", results, snapshot), []);
});
test("The live archive does not duplicate any bundled results, including alternate names", () => {
  const keys = new Set(
    results
      .flatMap((m) => [m.p1_name, m.p2_name])
      .filter((n) => !n.includes("."))
      .map(playerKey),
  );
  for (const key of keys) {
    const baseline = playerMatches(key, [], snapshot);
    const merged = playerMatches(key, results, snapshot);
    assert.equal(merged.length, baseline.length, key);
    assert.ok(
      merged.some((m) => m.model),
      key,
    );
  }
});
test("The feed wins on corrections and incomplete matches never invent metrics", () => {
  const updated = { ...results[1], winner_sets: 3 };
  const corrected = playerMatches("Ben Shelton", [updated, updated], snapshot);
  assert.equal(corrected[0].lines, null);
  assert.equal(corrected.length, shelton.length);
  const added = playerMatches(
    "Ben Shelton",
    [
      {
        ...updated,
        match_id: 999991,
        start_time_utc: "2027-01-01T00:00:00Z",
        actual_played_at_utc: null,
      },
    ],
    snapshot,
  );
  assert.equal(added.length, shelton.length + 1);
  const dq = playerMatches("Novak Djokovic", results, snapshot).find(
    (m) => m.status === "defaulted",
  )!;
  assert.equal(record([dq]).count, 0);
  assert.equal(performance([dq])[0].average, null);
  assert.equal(performance([shelton[0], dq, corrected[0]])[0].average, 14);
});
test("Ben never inherits Bryan's peak or a season maximum as a match peak", () => {
  const archive = eloSchema.parse({
    stateAsOf: "2026-11-22",
    current: [["Ben Shelton", 1906.01, 1886.23, 1616.3, 1618.71]],
    seasons: {
      2025: [["Ben Shelton", 1840.41, 1802.98, 1603, 1551.85]],
      2026: [["Ben Shelton", 1906.01, 1886.23, 1616.3, 1618.71]],
    },
    peaks: Object.fromEntries(
      surfaces.map((d) => [d, [["Bryan Shelton", 1699.38, 1993, 1699.38]]]),
    ),
  });
  const ratings = playerRatings("Ben Shelton", archive);
  assert.ok(ratings.every((r) => !r.peak));
  assert.deepEqual(ratings[0].bestSeason, { x: "2026", y: 1906.01 });
  assert.equal(playerRatings("Bryan Shelton", archive)[0].peak?.year, 1993);
  archive.peaks.Overall.push(["Ben Shelton", 1925, 2025, 1925]);
  assert.equal(playerRatings("Ben Shelton", archive)[0].peak?.value, 1925);
});
