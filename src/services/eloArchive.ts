import { z } from "zod";
import { eloSchema } from "../schemas";
import correction from "../data/elo-identity-repair.json";

// Diff of two exports from the same state, before and after the full-name fix.
// Retire this migration when the 2026-11-22 archive has aged out of caches.
const patch = z.object({
  size: z.number(),
  remove: z.array(z.string()),
});
const seasons = z
  .record(
    z.string(),
    patch.extend({
      add: eloSchema.shape.seasons.valueType,
    }),
  )
  .parse(correction.seasons);
const peaks = z
  .record(
    z.string(),
    patch.extend({
      add: eloSchema.shape.peaks.valueType,
    }),
  )
  .parse(correction.peaks);

function restore<T extends [string, ...unknown[]]>(
  rows: T[],
  change: { size: number; remove: string[]; add: T[] },
) {
  if (rows.length !== change.size) return rows;
  const names = new Set(rows.map((r) => r[0]));
  if (
    change.add.some((r) => names.has(r[0])) ||
    change.remove.some((n) => !names.has(n))
  )
    return rows;
  return rows.filter((r) => !change.remove.includes(r[0])).concat(change.add);
}

export const archiveFeed = eloSchema.transform((archive) => {
  if (archive.stateAsOf !== correction.stateAsOf) return archive;
  for (const [year, patch] of Object.entries(seasons)) {
    const rows = archive.seasons[year];
    if (rows) archive.seasons[year] = restore(rows, patch);
  }
  for (const surface of Object.keys(
    archive.peaks,
  ) as (keyof typeof archive.peaks)[]) {
    archive.peaks[surface] = restore(archive.peaks[surface], peaks[surface]);
  }
  return archive;
});
