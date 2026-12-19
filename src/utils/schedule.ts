import type { Match } from "../schemas";
import { day } from "./tennis";

export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? first[0] + ". " + rest.join(" ") : first;
}

// Uppercase advance widths in the bundled Barlow Condensed 800 (1000 units/em).
// Estimate the pair, not two equal columns. Text can still wrap with font scaling.
const advances = "ABCDEFGHIJKLMNOPQRSTUVWXYZ .-’";
const widths = [
  508, 477, 470, 480, 441, 427, 473, 483, 235, 462, 505, 437, 558, 522, 479,
  474, 467, 481, 454, 485, 480, 506, 707, 490, 492, 419, 200, 235, 337, 211,
];
export function stackNames(labels: string[], fontSize: number, space: number) {
  const letters = labels
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  let total = 0;
  for (const ch of letters) total += widths[advances.indexOf(ch)] ?? 1000;
  return (total * fontSize) / 1000 + 14 > space;
}

// All scheduled dates first, followed by the separate time-pending group.
export function matchDays(matches: Match[], zone: string) {
  return Array.from(new Set(matches.map((m) => day(m, zone)))).sort();
}

export function dayOffset(count: number, slots: number, index: number) {
  return Math.max(0, Math.min(count - slots, index - Math.floor(slots / 2)));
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
