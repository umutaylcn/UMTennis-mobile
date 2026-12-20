import type { Match } from "../schemas";
import { day } from "./tennis";

// Keep compound surnames intact. Feed entries can omit the hyphen in Jan-Lennard.
export function fixtureNames(first: string, second: string) {
  const full = [first, second].map((name) => name.trim().replace(/\s+/g, " "));
  const names = full.map((name) => {
    const words = name.replace(/^Jan Lennard /i, "Jan-Lennard ").split(" ");
    if (words.length === 1) return words[0];
    const initial = Array.from(words[0])[0].toUpperCase();
    return initial + "." + words.slice(1).join(" ");
  });
  return names[0].toLowerCase() === names[1].toLowerCase() ? full : names;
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
