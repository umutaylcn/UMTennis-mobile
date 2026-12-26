import { useState } from "react";
import { Modal, ScrollView, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useT } from "../i18n";
import { useTheme } from "../theme";
import { ChevronDown, X } from "./icons";
import { IconButton, Tap, Caps, Txt } from "./ui";

export function SeasonSelect({
  years,
  period,
  choose,
  history = false,
}: {
  history?: boolean;
  years: string[];
  period: string;
  choose: (period: string) => void;
}) {
  const { c, s } = useTheme();
  const t = useT(),
    l = t.elo;
  const [open, setOpen] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const columns = Math.min(
    5,
    Math.max(3, Math.floor((width - 28) / (52 * Math.min(1.6, fontScale)))),
  );
  const season = years.includes(period);
  const close = () => setOpen(false);
  const narrow = width / fontScale < 370;
  const modes = [
    ...(history
      ? [["all", t.allSeasons]]
      : [
          ["current", l.current],
          ["peaks", narrow ? t.allTime : l.peaks],
        ]),
    ["year", season ? period : l.season],
  ];
  return (
    <>
      <View style={[s.row, { gap: 6, flexWrap: "wrap" }]}>
        {modes.map(([key, title]) => {
          const calendar = key === "year";
          if (calendar && !years.length) return null;
          const active = calendar ? season : period === key;
          const color = active ? c.bg : c.muted;
          return (
            <Tap
              key={key}
              feedback
              accessibilityState={{
                selected: active,
                expanded: calendar ? open : undefined,
              }}
              accessibilityLabel={
                calendar && season ? l.season + " " + period : title
              }
              style={[s.center, { minHeight: 44, flexGrow: 1 }]}
              onPress={() => (calendar ? setOpen(true) : choose(key))}
            >
              <View
                style={[
                  s.row,
                  s.center,
                  {
                    backgroundColor: active ? c.accent : c.panel,
                    borderRadius: 18,
                    paddingVertical: 9,
                    paddingHorizontal: narrow ? 7 : 10,
                    gap: 3,
                    alignSelf: "stretch",
                  },
                ]}
              >
                <Txt
                  bold
                  style={{
                    color,
                    fontSize: 12,
                    textAlign: "center",
                    flexShrink: 1,
                  }}
                >
                  {title}
                </Txt>
                {calendar && <ChevronDown size={14} color={color} />}
              </View>
            </Tap>
          );
        })}
      </View>
      <Modal
        transparent
        animationType="slide"
        visible={open}
        onRequestClose={close}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#0009",
            justifyContent: "flex-end",
          }}
        >
          <Tap accessibilityLabel={t.close} onPress={close} style={s.grow} />
          <SafeAreaView
            edges={["left", "right", "bottom"]}
            style={{
              width: "100%",
              maxWidth: 550,
              alignSelf: "center",
              maxHeight: "91%",
              backgroundColor: c.panel,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 14,
              paddingBottom: 12,
            }}
          >
            <View
              style={[
                s.between,
                { paddingTop: 10, paddingBottom: 6, paddingLeft: 5 },
              ]}
            >
              <Caps accessibilityRole="header" style={s.head}>
                {l.season}
              </Caps>
              <IconButton icon={X} label={t.close} onPress={close} />
            </View>
            <ScrollView
              contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap" }}
            >
              {years.map((year) => {
                const active = year === period;
                return (
                  <Tap
                    key={year}
                    feedback
                    accessibilityState={{ selected: active }}
                    style={{
                      width: (100 / columns + "%") as `${number}%`,
                      padding: 3,
                    }}
                    onPress={() => {
                      choose(year);
                      close();
                    }}
                  >
                    <View
                      style={[
                        s.center,
                        {
                          borderRadius: 12,
                          backgroundColor: active ? c.accent : c.bg,
                          minHeight: 40,
                        },
                      ]}
                    >
                      <Txt
                        bold
                        style={{ color: active ? c.bg : c.ink, fontSize: 14 }}
                      >
                        {year}
                      </Txt>
                    </View>
                  </Tap>
                );
              })}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}
