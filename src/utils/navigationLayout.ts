type Insets = { top: number; bottom: number };

// The system owns both insets. Only compress the space inside the app's bars.
export function navigationLayout(height: number, { top, bottom }: Insets) {
  const usable = height - top - bottom;
  const short = usable < 620;
  const header = short || top >= 40 ? 48 : 54;
  const footer = short || bottom >= 30 ? 50 : bottom > 0 ? 54 : 60;
  return {
    header,
    footer,
    compactHeader: 44,
    compactFooter: 48,
    viewport: Math.max(0, usable - header - footer),
  };
}
