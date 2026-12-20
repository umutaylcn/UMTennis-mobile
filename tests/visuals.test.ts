import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import sharp from "sharp";
import { uppercase } from "../src/utils/uppercase";
import { compare } from "../src/utils/comparison";
import {
  fixtureCrop,
  portraitKeys,
  portraitSources,
} from "../src/utils/portraits";
import focus from "../src/data/fixture-focus.json";
import { lightColors, darkColors, resolveMode } from "../src/theme/colors";
import insets from "../src/data/portrait-insets.json";
import historical from "../src/data/showroom-portraits.json";
import { prime } from "../src/schemas";

test("Headings follow app language independently of the phone's casing rules", () => {
  assert.equal(uppercase("Filters", "en"), "FILTERS");
  assert.equal(uppercase("Confidence", "en"), "CONFIDENCE");
  assert.equal(uppercase("Filtreler", "tr"), "FİLTRELER");
  assert.equal(uppercase("Sıralama", "tr"), "SIRALAMA");
  assert.equal(uppercase("Präzision", "de"), "PRÄZISION");
  assert.equal(uppercase("Éliminés", "fr"), "ÉLIMINÉS");
  assert.equal(uppercase("Predicción", "es"), "PREDICCIÓN");
  assert.equal(uppercase("Filtri", "it"), "FILTRI");
});
test("Rank and fault advantages favor lower values. Only faults have bars", () => {
  for (const kind of ["rank", "faults"] as const) {
    assert.equal(compare(kind, 1, 25).leader, 0);
    assert.equal(compare(kind, 8, 1).leader, 1);
  }
  assert.equal(compare("rank", 1, 25).bars, null);
  assert.deepEqual(compare("faults", 2.5, 1.5).bars, [1, 0.6]);
  assert.deepEqual(compare("faults", 0, 1).bars, [0, 1]);
  assert.equal(compare("faults", 0, 1).leader, 0);
  assert.deepEqual(compare("rank", 0, 1), {
    values: [null, 1],
    leader: null,
    bars: null,
  });
});
test("Higher points lead, percentages retain a 100% scale, ties and gaps are neutral", () => {
  const score = compare("points", 2186, 2343);
  assert.equal(score.leader, 1);
  assert.deepEqual(score.bars, [2186 / 2343, 1]);
  assert.deepEqual(compare("percent", 60, 40).bars, [0.6, 0.4]);
  for (const kind of [
    "rank",
    "faults",
    "points",
    "percent",
    "count",
  ] as const) {
    assert.equal(compare(kind, 5, 5).leader, null);
    assert.equal(compare(kind, null, 2).leader, null);
    assert.equal(compare(kind, 2, NaN).bars, null);
  }
});
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
test("Appearance follows the device unless explicitly overridden and text stays legible", () => {
  assert.equal(resolveMode("system", "light"), "light");
  assert.equal(resolveMode("system", "dark"), "dark");
  assert.equal(resolveMode("dark", "light"), "dark");
  assert.equal(resolveMode("light", "dark"), "light");
  for (const c of [darkColors, lightColors]) {
    for (const bg of [c.bg, c.panel, c.card, c.raised, ...c.nav]) {
      for (const color of [
        c.ink,
        c.muted,
        c.leader,
        c.accent,
        c.red,
        c.blue,
        c.positive,
      ]) {
        const a = luminance(bg),
          b = luminance(color);
        assert.ok(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
          color + " on " + bg,
        );
      }
    }
  }
});
test("Sinner and Alcaraz use the selected tour portraits without overriding archive seasons", () => {
  const keys = Object.keys(historical);
  for (const name of ["Jannik Sinner", "Carlos Alcaraz"]) {
    const special = name + "|2026";
    const standard = name.toLowerCase();
    assert.deepEqual(portraitKeys(name, undefined, keys), [special, standard]);
    assert.deepEqual(portraitKeys(name, 2026, keys), [special, standard]);
    assert.equal(
      portraitKeys(name, 2024, [...keys, name + "|2024"])[0],
      name + "|2024",
    );
    assert.equal(portraitKeys(name, undefined, [])[0], standard);
  }
  assert.equal(portraitKeys("Casper Ruud", undefined, keys)[0], "casper ruud");
  assert.equal(portraitKeys("Casper Ruud", 2026, keys)[0], "Casper Ruud|2026");
});
test("Navigation gradients use the same green at both screen edges", () => {
  for (const palette of [lightColors, darkColors]) {
    assert.equal(palette.nav[0], palette.nav[2]);
    assert.notEqual(palette.nav[0], palette.nav[1]);
  }
});

test("Season portraits precede general portraits, remote fallback paths are unique", () => {
  const keys = portraitKeys("Ráfael Nadal", 2010, Object.keys(historical));
  assert.deepEqual(keys, ["Rafael Nadal|2010", "rafael nadal"]);
  const origin = "https://example.org";
  assert.deepEqual(
    portraitSources(
      keys,
      { [keys[0]]: 4, [keys[1]]: 5 },
      { [keys[1]]: "11.png" },
      origin,
      11,
    ),
    [4, 5, origin + "/players/cutouts/11.png", origin + "/players/11.jpg"],
  );
  assert.deepEqual(portraitSources(["unknown"], {}, {}, origin, null), []);
});
test("All bundled portraits decode to nonempty images and all nine duels have both portraits", async () => {
  const folder = "assets/players";
  const [source, files] = await Promise.all([
    readFile("src/data/portraits.ts", "utf8"),
    readdir(folder),
  ]);
  const entries = Array.from(
    source.matchAll(
      /"([^"]+)":\s*require\("\.\.\/\.\.\/assets\/players\/([^"]+)"\)/g,
    ),
  );
  const map = new Map(entries.map(([, key, file]) => [key, file]));
  assert.ok(map.size >= 209);
  assert.deepEqual(new Set(map.values()), new Set(files));
  assert.deepEqual(
    new Set(Object.keys(focus).map((k) => map.get(k))),
    new Set(files),
  );
  for (const m of prime) {
    for (const [name, season] of [
      [m.p1_name, m.p1_season],
      [m.p2_name, m.p2_season],
    ] as const) {
      const key = (name + "|" + season) as keyof typeof historical;
      const meta = historical[key];
      const keys = portraitKeys(name, season, Object.keys(historical));
      const selected = keys.find((candidate) => map.has(candidate));
      assert.ok(selected, name);
      if ("file" in meta) assert.equal(map.get(selected), meta.file);
      else {
        assert.equal(meta.source, "match");
        assert.equal(
          map.get(selected),
          name.toLowerCase().replaceAll(" ", "-") + ".webp",
        );
      }
    }
  }
  const top = new Map<string, number>();
  for (let i = 0; i < files.length; i += 4) {
    await Promise.all(
      files.slice(i, i + 4).map(async (file) => {
        const { data: pixels, info } = await sharp(folder + "/" + file)
          .ensureAlpha()
          .extractChannel(3)
          .raw()
          .toBuffer({ resolveWithObject: true });
        const row = Math.floor(pixels.findIndex((v) => v > 110) / info.width);
        top.set(file, Math.round((100 * row) / info.height));
        assert.ok(
          pixels.some((v) => v > 128),
          file,
        );
      }),
    );
  }
  // A low subject placed at the top of a tall image would be clipped.
  const expected = Object.fromEntries(
    [...map]
      .filter(([, file]) => (top.get(file) ?? 0) > 8)
      .map(([key, file]) => [key, top.get(file)]),
  );
  assert.deepEqual(insets, expected);
});

test("Fixture, podium and profile framing keep the head inside both edges for every local portrait", () => {
  for (const [key, anchor] of Object.entries(focus)) {
    const [center, crown, head] = anchor;
    assert.ok(
      center > 0 &&
        center < 100 &&
        crown >= 0 &&
        head > 0 &&
        crown + head <= 100,
      key,
    );
    for (const height of [85, 100, 110, 125, 155, 195, 220, 275]) {
      const percent = height > 110 ? 30 : 25;
      for (const flipped of [true, false]) {
        const crop = fixtureCrop(anchor, height, flipped, percent);
        const x =
          crop.marginLeft +
          (crop.width * (flipped ? 100 - center : center)) / 100;
        const top = crop.top + (crop.height * crown) / 100;
        const bottom = top + (crop.height * head) / 100;
        assert.ok(Math.abs(x) < 0.01, key);
        assert.ok(top >= height * 0.07 && bottom <= height * 0.39, key);
        assert.ok(
          Math.abs((bottom - top) / height - percent / 100) < 0.001,
          key,
        );
      }
    }
  }
});

test("Stars keep their bright fill in both themes without lightening text", () => {
  assert.equal(lightColors.favoriteFill, darkColors.favoriteFill);
  assert.ok(luminance(lightColors.ratingBg) > 0.7);
  assert.ok(luminance(darkColors.ratingBg) < 0.1);
  assert.ok(
    luminance(lightColors.favoriteFill) > luminance(lightColors.accent),
  );
  assert.ok(luminance(lightColors.ratingFill) > luminance(lightColors.gold));
});
