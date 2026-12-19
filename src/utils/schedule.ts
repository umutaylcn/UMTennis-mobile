import type { Match } from "../schemas";
import { day } from "./tennis";

export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? first[0] + ". " + rest.join(" ") : first;
}

// All scheduled dates first, followed by the separate time-pending group.
export function matchDays(matches: Match[], zone: string) {
  return Array.from(new Set(matches.map((m) => day(m, zone)))).sort();
}

// Keep the five-row target within legibility limits on shorter and larger screens.
export function fixtureHeight(available: number) {
  const controls = 60 + 66 + 44 + 60 + 4 + 8;
  const gutters = 4 * 7;
  return Math.max(
    85,
    Math.min(110, Math.floor((available - controls - gutters) / 5)),
  );
}
