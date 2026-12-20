// Uppercase advance widths from the bundled Barlow Condensed 800 (1000 units/em).
// Measure before first paint so text never jumps while the fixture list scrolls.
const advances = [
  508, 477, 470, 480, 441, 427, 473, 483, 235, 462, 505, 437, 558, 522, 479,
  474, 467, 481, 454, 485, 480, 506, 707, 490, 492, 419,
];
export function nameWidth(text: string, size: number) {
  let units = 0;
  for (const char of text
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")) {
    units +=
      advances[char.charCodeAt(0) - 65] ??
      (char === "." ? 235 : char === "-" ? 337 : char === " " ? 200 : 800);
  }
  return Math.ceil((units * size) / 1000) + 3;
}

// Keep the initial attached. The only legal breaks are spaces and existing hyphens.
export function nameLines(name: string, size: number, limit: number) {
  const lines: string[] = [];
  let line = "";
  for (const part of name.match(/[^\s-]+-?\s*/g) ?? [name]) {
    if (line && nameWidth((line + part).trim(), size) > limit) {
      lines.push(line.trim());
      line = "";
    }
    line += part;
  }
  return [...lines, line.trim()];
}

export function fixtureColumns(
  labels: string[],
  size: number,
  available: number,
) {
  const half = available / 2;
  const lines = labels.map((label) => nameLines(label, size, half));
  const widths = lines.map((group) =>
    Math.max(...group.map((line) => nameWidth(line, size))),
  );
  // Borrow the unused part of the opposite column, keeping a clear gap and
  // enough room for both percentages even when the names differ in length.
  const spare = (i: number) =>
    Math.max(0, half - Math.max(half * 0.62, widths[i]));
  const left =
    half +
    Math.min(spare(1), Math.max(0, widths[0] - half)) -
    Math.min(spare(0), Math.max(0, widths[1] - half));
  return lines.map((group, i) => ({
    lines: group,
    width: i ? available - left : left,
  }));
}
