import { normalizeSearchText } from "../data/search";

// Each bundled photo is measured with contain fit on a 100 × 100 square.
// The three coordinates mark horizontal focus, crown and head height.
export function fixtureCrop(
  [focus, crown, head]: number[],
  rowHeight: number,
  mirrored: boolean,
  headPercent = 25,
) {
  const size = (rowHeight * headPercent) / head;
  const x = mirrored ? 100 - focus : focus;
  return {
    width: size,
    height: size,
    top: rowHeight * 0.08 - (size * crown) / 100,
    left: "50%" as const,
    marginLeft: -(size * x) / 100,
  };
}

export function portraitKeys(
  name: string,
  season: number | undefined,
  archive: string[],
) {
  const slug = normalizeSearchText(name);
  // These two tour portraits were selected for 2026. Showroom seasons still
  // win, and a failed load can fall back to the original tour cutout.
  const preferred =
    season ??
    (slug === "jannik sinner" || slug === "carlos alcaraz" ? 2026 : undefined);
  const seasonKey =
    preferred &&
    archive.find((k) => {
      const [player, year] = k.split("|");
      return Number(year) === preferred && normalizeSearchText(player) === slug;
    });
  const other = archive.find(
    (k) => normalizeSearchText(k.split("|")[0]) === slug,
  );
  return [
    ...new Set(
      [seasonKey, slug, other].filter(
        (key): key is string => typeof key === "string" && key.length > 0,
      ),
    ),
  ];
}

export function portraitSources(
  keys: string[],
  assets: Record<string, number>,
  remote: Record<string, string>,
  origin: string,
  id?: number | null,
) {
  const local = keys
    .map((k) => assets[k])
    .filter((v): v is number => typeof v === "number");
  const paths = keys
    .map((k) => remote[k])
    .filter(Boolean)
    .map((file) => origin + "/players/cutouts/" + file);
  if (id && Number.isSafeInteger(id) && id > 0) {
    paths.push(origin + "/players/cutouts/" + id + ".png");
    if (id !== 19) paths.push(origin + "/players/" + id + ".jpg");
  }
  return [...new Set<number | string>([...local, ...paths])];
}
