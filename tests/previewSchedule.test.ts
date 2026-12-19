import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { normalizeSearchText } from "../src/data/search";
import { visibleUpcomingMatches } from "../src/data/upcoming-filter";
import { previewSchedule as production } from "../src/services/previewSchedule";
import { day, emptyFilter, filterMatches } from "../src/utils/tennis";
import { previewSchedule } from "./previewSchedule";

const now = Date.parse("2026-12-31T23:59:59Z");
const { matches, predictions } = previewSchedule(now);

test("Only the demo has fixtures, with a complete analysis and local portraits", async () => {
  assert.equal(production, undefined);
  assert.equal(matches.length, 12);
  assert.equal(Object.keys(predictions).length, matches.length);
  const portraits = await readFile("src/data/portraits.ts", "utf8");
  for (const match of matches) {
    const m = predictions[match.match_id];
    assert.equal(m.confidence_label, "DEMO");
    assert.equal(m.p1_season, undefined);
    assert.equal(m.p2_season, undefined);
    assert.ok(
      Math.abs(m.p1_win_probability + m.p2_win_probability - 1) < 1e-10,
    );
    assert.equal(
      m.confidence,
      Math.max(m.p1_win_probability, m.p2_win_probability),
    );
    for (const side of ["p1", "p2"] as const) {
      const name = normalizeSearchText(m[`${side}_name`]);
      assert.ok(portraits.includes(`"${name}": require(`), name);
      const p = m[`${side}_profile`];
      assert.equal(p.atp_rank, m[`${side}_rank`]);
      assert.equal(p.last_5.form.length, 5);
      assert.equal(p.last_10.form.length, 10);
      assert.equal(p.surface_last_10.form.length, 10);
    }
  }
});

test("Mock dates roll across years, survive refresh, and support all timing states", () => {
  assert.equal(visibleUpcomingMatches(matches, [], now).length, 12);
  assert.deepEqual(previewSchedule(now - 60000).matches, matches);
  assert.equal(day(matches[0], "UTC"), "2027-01-01");
  assert.equal(
    day(previewSchedule(now + 60000).matches[0], "UTC"),
    "2027-01-02",
  );
  assert.deepEqual(
    new Set(matches.map((m) => m.schedule_precision)),
    new Set(["time", "date_only", "tba", "not_before"]),
  );
});

test("Upcoming filters cover surfaces, quality extremes, rounds and confidence", () => {
  for (const surface of ["Hard", "Clay", "Grass"]) {
    assert.equal(
      filterMatches(matches, { ...emptyFilter, surface }, []).length,
      4,
    );
  }
  assert.equal(Math.max(...matches.map((m) => m.match_strength)), 5);
  assert.equal(Math.min(...matches.map((m) => m.match_strength)), 0.5);
  assert.equal(
    filterMatches(matches, { ...emptyFilter, rounds: ["F", "QF", "RR"] }, [])
      .length,
    7,
  );
  assert.equal(
    filterMatches(
      matches,
      {
        ...emptyFilter,
        rounds: ["QF"],
        surface: "Clay",
        tournaments: ["Roland Garros", "Wimbledon"],
      },
      [],
    ).length,
    2,
  );
  assert.equal(
    filterMatches(matches, { ...emptyFilter, low: 90 }, [])[0].p2_name,
    "Tommy Paul",
  );
});
