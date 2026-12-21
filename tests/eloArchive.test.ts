import test from "node:test";
import assert from "node:assert/strict";
import { archiveFeed } from "../src/services/eloArchive";
import repair from "../src/data/elo-identity-repair.json";
import { playerRatings } from "../src/profile";

test("Only the pre-fix archive receives the identity correction, once", () => {
  const peaks = Object.fromEntries(
    Object.entries(repair.peaks).map(([key, { size, remove }]) => [
      key,
      Array.from({ length: size }, (_, i) => [
        remove[i] ?? "Player " + i,
        1550,
        2004,
        1550,
      ]),
    ]),
  );
  const old = { stateAsOf: repair.stateAsOf, current: [], seasons: {}, peaks };
  const fixed = archiveFeed.parse(old);
  const ratings = playerRatings("Ben Shelton", fixed);
  assert.deepEqual(
    ratings.map((r) => r.peak?.value),
    [1924.75, 1929.28, 1681.78, 1651.19],
  );
  assert.equal(playerRatings("Casper Ruud", fixed)[0].peak?.value, 1970.02);
  assert.deepEqual(archiveFeed.parse(fixed), fixed);
  const next = { ...old, stateAsOf: "2027-01-03T00:00:00Z" };
  assert.deepEqual(archiveFeed.parse(next), next);
});
