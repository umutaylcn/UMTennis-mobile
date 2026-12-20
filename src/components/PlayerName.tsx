import { View, useWindowDimensions } from "react-native";
import { font } from "../theme";
import { nameWidth } from "../utils/playerNames";
import { Txt } from "./ui";

// An unusually long single surname can exceed both columns' spare space.
// Compress just that line horizontally, retaining the type size and baseline.
export function PlayerName({
  lines,
  width,
  size,
  lineHeight,
  right = false,
  italic = false,
}: {
  lines: string[];
  width: number;
  size: number;
  lineHeight: number;
  right?: boolean;
  italic?: boolean;
}) {
  const { fontScale } = useWindowDimensions();
  const scale = Math.min(1.6, fontScale);
  return (
    <View style={{ width, alignItems: right ? "flex-end" : "flex-start" }}>
      {lines.map((line, index) => {
        const natural = nameWidth(line, size * scale);
        return (
          <Txt
            key={index}
            numberOfLines={1}
            style={{
              width: Math.max(width, natural) + 8,
              textAlign: right ? "right" : "left",
              fontFamily: italic ? font.italic : font.title,
              fontSize: size,
              lineHeight,
              transformOrigin: right ? "right center" : "left center",
              transform: [{ scaleX: Math.min(1, width / natural) }],
            }}
          >
            {line.toUpperCase()}
          </Txt>
        );
      })}
    </View>
  );
}
