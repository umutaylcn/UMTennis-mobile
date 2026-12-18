import { eloSchema, previousSchema, upcomingSchema } from "../src/schemas";
import { stats } from "../src/utils/tennis";
async function fetchJSON(key: string) {
  const response = await fetch(
    "https://prediction.umtennis.workers.dev/data/" + key + ".json",
    { signal: AbortSignal.timeout(20000) },
  );
  if (!response.ok) throw Error(key + " " + response.status);
  return response.json();
}
Promise.all(["upcoming", "previous", "elo-archive"].map(fetchJSON))
  .then(([u, p, e]) => {
    const fixtures = upcomingSchema.parse(u),
      history = previousSchema.parse(p),
      archive = eloSchema.parse(e);
    console.log({
      generated: fixtures.generated_at_utc,
      upcoming: fixtures.matches.length,
      previous: history.matches.length,
      ...stats(history.matches),
      current: archive.current.length,
      seasons: Object.keys(archive.seasons).length,
    });
  })
  .catch((error) => {
    console.error(String(error).slice(0, 1000));
    process.exitCode = 1;
  });
