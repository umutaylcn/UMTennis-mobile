export const nameHeight = 44;

// The header travels only as far as the pinned name. Ignore bounce at either end.
export function profileTravel(offset: number, distance: number) {
  "worklet";
  return Math.max(0, Math.min(offset, distance));
}

// Align the revealed part of the card, not the lists below it. A tab with
// a deeper reading position can keep that position while the name is pinned.
export function profileScrollTarget(
  offset: number,
  travel: number,
  distance: number,
) {
  "worklet";
  return travel >= distance - 0.5 && offset >= distance ? offset : travel;
}
