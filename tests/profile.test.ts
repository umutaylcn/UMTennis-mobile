import test from "node:test";
import assert from "node:assert/strict";
import previous from "./previous.json";
import snapshot from "../src/data/profile-results.json";
import { previousSchema, eloSchema, surfaces } from "../src/schemas";
import {
  playerKey,
  playerRatings,
  playerMatches,
  record,
  performance,
  tournaments,
} from "../src/profile";
const results = previousSchema.parse(previous).matches;
const shelton = playerMatches("Ben Shelton", results, snapshot);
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
