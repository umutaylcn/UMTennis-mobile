import { useState } from "react";
import { Modal, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Slider from "@react-native-community/slider";
import { SlidersHorizontal, X, Star } from "@/components/icons";
import type { Match, Result } from "../schemas";
import { emptyFilter, type Filter } from "../utils/tennis";
import { previousTournamentName } from "../data/tournament-display";
import { useT } from "../i18n";
import { useTheme } from "../theme";
import { Txt, Tag, Tap, SearchBox, Chips, IconButton } from "./ui";
export function Filters({
  items,
  result = false,
  value,
  set,
}: {
  items: (Match | Result)[];
  result?: boolean;
  value: Filter;
  set: (v: Filter) => void;
}) {
  const { c, s } = useTheme();

  const t = useT(),
    h = t.history;
  const [open, show] = useState(false),
    [draft, change] = useState(value);
  const active =
    JSON.stringify({ ...value, query: "" }) !== JSON.stringify(emptyFilter);
  const group = (
    key: "tournament" | "round" | "result" | "surface",
    title: string,
    values: string[],
  ) => {
    const unique = Array.from(new Set(values));
    return (
      <View style={{ gap: 4 }}>
        <Tag color={c.muted}>{title}</Tag>
        <Chips
          value={draft[key]}
          onChange={(v) => change({ ...draft, [key]: v })}
          options={[
            ["", t.all],
            ...unique.map((v) => [
              v,
              key === "result"
                ? h[v as "correct" | "wrong" | "void"]
                : t.label(v),
            ]),
          ]}
        />
      </View>
    );
  };
  return (
    <View style={{ gap: 8 }}>
      <View style={s.row}>
        <SearchBox
          placeholder={h.search}
          value={value.query}
          onChange={(query) => set({ ...value, query })}
        />
        <Tap
          feedback
          accessibilityLabel={t.filters}
          onPress={() => {
            change(value);
            show(true);
          }}
          style={[
            s.icon,
            { borderRadius: 12, backgroundColor: active ? c.accent : c.panel },
          ]}
        >
          <SlidersHorizontal color={active ? c.bg : c.ink} size={19} />
        </Tap>
      </View>
      {active && (
        <Tap onPress={() => set(emptyFilter)}>
          <Txt bold style={{ color: c.accent, fontSize: 12 }}>
            {h.clear} ×
          </Txt>
        </Tap>
      )}
      <Modal
        transparent
        animationType="slide"
        visible={open}
        onRequestClose={() => show(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#0009",
            justifyContent: "flex-end",
          }}
        >
          <Tap
            style={{ flex: 1 }}
            accessibilityLabel={t.close}
            onPress={() => show(false)}
          />
          <SafeAreaView
            edges={["bottom", "left", "right"]}
            style={{
              backgroundColor: c.panel,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: "90%",
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[s.content, { paddingTop: 14 }]}
            >
              <View style={s.between}>
                <Txt style={s.head}>{t.filters}</Txt>
                <IconButton
                  label={t.close}
                  icon={X}
                  onPress={() => show(false)}
                />
              </View>
              {group(
                "tournament",
                h.tournament,
                items
                  .map((m) =>
                    result
                      ? previousTournamentName(m.tournament_name)
                      : m.tournament_name,
                  )
                  .sort(),
              )}
              {group(
                "surface",
                t.elo.surface,
                items.map((m) => m.surface),
              )}
              {result &&
                group(
                  "round",
                  h.round,
                  items.map((m) => m.round),
                )}
              {result &&
                group("result", h.result, ["correct", "wrong", "void"])}
              <Tag color={c.muted}>{h.confidence}</Tag>
              {(["low", "high"] as const).map((key) => (
                <View key={key} style={s.row}>
                  <Txt style={{ width: 85, fontSize: 12 }}>
                    {key === "low" ? t.min : t.max}
                  </Txt>
                  <Slider
                    style={{ flex: 1, height: 40 }}
                    minimumValue={50}
                    maximumValue={100}
                    step={1}
                    value={draft[key]}
                    minimumTrackTintColor={c.accent}
                    thumbTintColor={c.accent}
                    maximumTrackTintColor={c.line}
                    accessibilityLabel={key === "low" ? t.min : t.max}
                    onValueChange={(v) =>
                      change((current) => ({
                        ...current,
                        [key]:
                          key === "low"
                            ? Math.min(current.high, v)
                            : Math.max(current.low, v),
                      }))
                    }
                  />
                  <Txt bold>{draft[key]}%</Txt>
                </View>
              ))}
              <Tap
                feedback
                style={[s.row, { minHeight: 44 }]}
                onPress={() =>
                  change({ ...draft, favorites: !draft.favorites })
                }
              >
                <Star
                  size={20}
                  color={c.accent}
                  fill={draft.favorites ? c.favoriteFill : "transparent"}
                />
                <Txt bold>{t.favorites}</Txt>
              </Tap>
              <View style={s.between}>
                <Tap
                  onPress={() => {
                    set(emptyFilter);
                    show(false);
                  }}
                  style={[s.center, s.grow, { minHeight: 48 }]}
                >
                  <Txt>{h.clear}</Txt>
                </Tap>
                <Tap
                  feedback
                  style={[
                    s.center,
                    s.grow,
                    {
                      backgroundColor: c.accent,
                      minHeight: 48,
                      borderRadius: 14,
                    },
                  ]}
                  onPress={() => {
                    set(draft);
                    show(false);
                  }}
                >
                  <Txt bold style={{ color: c.bg }}>
                    {t.apply}
                  </Txt>
                </Tap>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
