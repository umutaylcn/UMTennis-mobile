export const tabRoutes = [
  "/showroom",
  "/results",
  "/",
  "/rankings",
  "/model",
] as const;

export function swipeTarget(
  path: string,
  dx: number,
  dy: number,
  velocity: number,
  width: number,
) {
  "worklet";
  const index = tabRoutes.findIndex((route) => route === path);
  const target = swipeIndex(index, tabRoutes.length, dx, dy, velocity, width);
  return target == null ? undefined : tabRoutes[target];
}

export function swipeIndex(
  index: number,
  count: number,
  dx: number,
  dy: number,
  velocity: number,
  width: number,
) {
  "worklet";
  if (index < 0 || index >= count || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  const flick = Math.abs(dx) >= 36 && Math.sign(dx) * velocity >= 650;
  if (!flick && Math.abs(dx) < Math.min(96, width * 0.2)) return;
  const next = index - Math.sign(dx);
  return next < 0 || next >= count ? undefined : next;
}

// Drag and footer use one continuous page coordinate. Avoid exposing empty
// space beyond the ends, even when the user changes direction mid-gesture.
export function dragPage(
  origin: number,
  start: number,
  dx: number,
  width: number,
  count: number = tabRoutes.length,
) {
  "worklet";
  return Math.max(
    0,
    origin - 1,
    Math.min(count - 1, origin + 1, start - dx / Math.max(1, width)),
  );
}

export function settleMillis(
  distance: number,
  velocity: number,
  width: number,
) {
  "worklet";
  return Math.round(
    Math.max(
      115,
      Math.min(
        275,
        145 +
          Math.abs(distance) * 140 -
          (Math.abs(velocity) / Math.max(1, width)) * 18,
      ),
    ),
  );
}

// A tap across several tabs should only show the departing and arriving pages.
export function pageOffset(
  index: number,
  position: number,
  from: number,
  to: number,
) {
  "worklet";
  const span = Math.abs(to - from);
  if (span <= 1) return index - position;
  if (index === to || index === from) return (index - position) / span;
  return index < to ? -2 : 2;
}

// Fade the two fixed tab highlights in sync with their pages, even on a long jump.
export function tabWeight(
  index: number,
  position: number,
  from: number,
  to: number,
) {
  "worklet";
  return Math.max(0, 1 - Math.abs(pageOffset(index, position, from, to)));
}
