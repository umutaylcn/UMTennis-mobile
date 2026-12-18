export type ComparisonKind = "rank" | "points" | "percent" | "count" | "faults";
export function compare(
  kind: ComparisonKind,
  a: number | null,
  b: number | null,
) {
  const values = [a, b].map((n) =>
    n == null || !Number.isFinite(n) || (kind === "rank" && n < 1) ? null : n,
  );
  const [left, right] = values;
  const lower = kind === "rank" || kind === "faults";
  const leader =
    left === null || right === null || left === right
      ? null
      : left < right === lower
        ? 0
        : 1;
  // A rank has no meaningful length. A long double-fault bar also reads like a reward.
  const scale = kind === "percent" ? 100 : Math.max(left ?? 0, right ?? 0);
  const bars =
    lower || left === null || right === null || !scale
      ? null
      : [left / scale, right / scale];
  return { values, leader, bars };
}
