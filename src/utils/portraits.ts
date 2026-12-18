import { normalizeSearchText } from "../data/search";

export function portraitKeys(
  name: string,
  season: number | undefined,
  archive: string[],
) {
  const slug = normalizeSearchText(name);
  const seasonKey =
    season &&
    archive.find((k) => {
      const [player, year] = k.split("|");
      return Number(year) === season && normalizeSearchText(player) === slug;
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
