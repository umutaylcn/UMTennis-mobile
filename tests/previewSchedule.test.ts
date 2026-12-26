import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { normalizeSearchText } from "../src/data/search";
import { navigationLayout } from "../src/utils/navigationLayout";
import { visibleUpcomingMatches } from "../src/data/upcoming-filter";
import { previewSchedule as production } from "../src/services/previewSchedule";
import {
  matchDays,
  fixtureNames,
  fixtureHeight,
  dayOffset,
} from "../src/utils/schedule";
import { day, emptyFilter, filterMatches } from "../src/utils/tennis";
import { filterOptions } from "../src/utils/filterOptions";
import { fixtureColumns, nameLines, nameWidth } from "../src/utils/playerNames";
import { previewSchedule } from "./previewSchedule";

const now = Date.parse("2026-12-31T23:59:59Z");
const { matches, predictions } = previewSchedule(now);

test("A shorter filtered calendar resets the scroll offset to show all dates", () => {
  assert.equal(dayOffset(8, 6, 7), 2);
  assert.equal(dayOffset(4, 6, 3), 0);
  assert.equal(dayOffset(8, 6, -1), 0);
  assert.equal(dayOffset(10, 5, 6), 4);
});

test("Fixture names retain compound surnames, distinguish namesakes and preserve player order", () => {
  assert.deepEqual(fixtureNames("Felix Auger-Aliassime", "Karen Khachanov"), [
    "F.Auger-Aliassime",
    "K.Khachanov",
  ]);
  assert.deepEqual(
    fixtureNames("Botic van de Zandschulp", "Jan Lennard Struff"),
    ["B.van de Zandschulp", "J.Struff"],
  );
  assert.deepEqual(fixtureNames("Juan Cerundolo", "Francisco Cerundolo"), [
    "J.Cerundolo",
    "F.Cerundolo",
  ]);
  assert.deepEqual(fixtureNames("Sinner", "Alex de Minaur"), [
    "Sinner",
    "A.de Minaur",
  ]);
});

test("Initials appear once and ambiguous labels fall back to full names", () => {
  assert.deepEqual(fixtureNames(" Carlos   Alcaraz ", "J. Sinner"), [
    "C.Alcaraz",
    "J.Sinner",
  ]);
  assert.deepEqual(fixtureNames("Alex Smith", "Adam Smith"), [
    "Alex Smith",
    "Adam Smith",
  ]);
  assert.deepEqual(fixtureNames("Édouard Roger-Vasselin", "Fritz"), [
    "É.Roger-Vasselin",
    "Fritz",
  ]);
});
test("Unbroken surnames borrow space on either side while the gap remains clear", () => {
  for (const names of [
    ["A.Rinderknech", "R.Opelka"],
    ["R.Opelka", "A.Rinderknech"],
  ]) {
    const cols = fixtureColumns(names, 19, 204);
    assert.equal(cols[0].width + cols[1].width, 204);
    cols.forEach((col, i) => {
      assert.deepEqual(col.lines, [names[i]]);
      assert.ok(col.width >= nameWidth(names[i], 19));
    });
  }
});

test("The demo never breaks a word or drops a letter on small screens or with enlarged type", () => {
  for (const { p1_name, p2_name } of matches) {
    const names = fixtureNames(p1_name, p2_name);
    for (const scale of [1, 1.6]) {
      const cols = fixtureColumns(names, 17 * scale, 182);
      cols.forEach(({ lines }, i) => {
        assert.equal(lines.join(" ").replace(/- /g, "-"), names[i]);
        assert.ok(lines.every((line) => line.length > 1));
      });
    }
  }
  assert.deepEqual(nameLines("F.Auger-Aliassime", 19, 95), [
    "F.Auger-",
    "Aliassime",
  ]);
  assert.deepEqual(nameLines("B.van de Zandschulp", 19, 95), [
    "B.van de",
    "Zandschulp",
  ]);
  assert.equal(nameWidth("Cerúndolo", 19), nameWidth("Cerundolo", 19));
});

test("Upcoming choices depend on actual fixtures, the selected day and the other groups", () => {
  const full = filterOptions(matches, emptyFilter, []);
  assert.deepEqual(full.rounds, ["F", "SF", "QF", "R16", "R32", "RR"]);
  const dayOne = matches.filter(
    (m) => day(m, "Europe/Istanbul") === "2027-01-01",
  );
  const clay = filterOptions(dayOne, { ...emptyFilter, surface: "Clay" }, []);
  assert.deepEqual(clay.tournaments, ["Madrid", "Roland Garros"]);
  assert.deepEqual(clay.rounds, ["QF", "R16"]);
  assert.ok(!clay.hasFavorites);
  const grass = filterOptions(
    dayOne,
    { ...emptyFilter, tournaments: ["Wimbledon"], rounds: ["QF"] },
    [],
  );
  assert.deepEqual(grass.surfaces, ["Grass"]);
  assert.deepEqual(grass.rounds, ["QF"]);
  assert.deepEqual(grass.tournaments, ["Roland Garros", "Wimbledon"]);
  assert.equal(grass.count, 1);
  assert.deepEqual(
    filterOptions(
      dayOne,
      { ...emptyFilter, tournaments: ["Wimbledon", "Roland Garros"] },
      [],
    ).surfaces.sort(),
    ["Clay", "Grass"],
  );
});

test("Search, favorites and confidence narrow upcoming choices without inventing rounds", () => {
  const keys = ["jannik sinner"];
  const fav = filterOptions(matches, { ...emptyFilter, favorites: true }, keys);
  assert.equal(fav.hasFavorites, true);
  assert.deepEqual(fav.tournaments, ["Australian Open"]);
  assert.deepEqual(fav.rounds, ["F"]);
  const filtered = filterOptions(
    matches,
    { ...emptyFilter, query: "Rotterdam" },
    keys,
  );
  assert.deepEqual(filtered.tournaments, ["Rotterdam"]);
  assert.equal(filtered.hasFavorites, false);
  const none = filterOptions(matches, { ...emptyFilter, low: 100 }, keys);
  assert.equal(none.count, 0);
  assert.deepEqual(none.tournaments, []);
  assert.deepEqual(none.rounds, []);
  assert.deepEqual(none.surfaces, []);
});

test("A tournament filter can reduce the rail to a single date or an unscheduled group", () => {
  const days = (tournament: string) =>
    matchDays(
      filterMatches(matches, { ...emptyFilter, tournaments: [tournament] }, []),
      "Europe/Istanbul",
    );
  assert.deepEqual(days("Rotterdam"), ["2027-01-01"]);
  assert.deepEqual(days("Basel"), ["tba"]);
  assert.equal(days("Roland Garros").length, 2);
});

test("Only the demo has fixtures, with a complete analysis and local portraits", async () => {
  assert.equal(production, undefined);
  assert.equal(matches.length, 28);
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
  assert.equal(visibleUpcomingMatches(matches, [], now).length, 28);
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
  for (const [surface, count] of Object.entries({
    Hard: 11,
    Clay: 9,
    Grass: 8,
  })) {
    assert.equal(
      filterMatches(matches, { ...emptyFilter, surface }, []).length,
      count,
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

test("The rail orders days, keeps unknown times separate and shows a busy day", () => {
  const keys = matchDays([...matches].reverse(), "Europe/Istanbul");
  assert.deepEqual(keys, [
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
    "2027-01-04",
    "2027-01-05",
    "2027-01-06",
    "2027-01-07",
    "tba",
  ]);
  assert.equal(
    matches.filter((m) => day(m, "Europe/Istanbul") === keys[0]).length,
    20,
  );
  const row = (height: number, top: number, bottom: number) =>
    fixtureHeight(navigationLayout(height, { top, bottom }).viewport);
  assert.equal(row(844, 47, 34), 104);
  assert.equal(row(800, 50, 48), 92);
  assert.ok(row(568, 24, 48) >= 85);
});
