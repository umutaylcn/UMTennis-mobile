// Direction changes must exceed the space gained by shrinking both bars.
// This avoids flicker on short lists and when iOS bounces at the ends.
export type ScrollState = { compact: boolean; anchor: number };
export const initialScroll: ScrollState = { compact: false, anchor: 0 };
export function updateScroll(
  state: ScrollState,
  offset: number,
  maxOffset: number,
): ScrollState {
  const y = Math.max(0, Math.min(offset, maxOffset));
  if (y <= 24) return initialScroll;
  if (state.compact) {
    if (state.anchor - y >= 42) return { compact: false, anchor: y };
    return { compact: true, anchor: Math.max(state.anchor, y) };
  }
  if (y >= 76 && y - state.anchor >= 44) return { compact: true, anchor: y };
  return { compact: false, anchor: Math.min(state.anchor, y) };
}
