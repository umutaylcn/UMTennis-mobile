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
  const index = tabRoutes.findIndex((route) => route === path);
  if (index < 0 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  const flick = Math.abs(dx) >= 36 && Math.sign(dx) * velocity >= 650;
  if (!flick && Math.abs(dx) < Math.min(96, width * 0.2)) return;
  return tabRoutes[index - Math.sign(dx)];
}
