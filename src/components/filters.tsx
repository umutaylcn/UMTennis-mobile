import { useState } from "react";
import { Modal, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Slider from "@react-native-community/slider";
import { SlidersHorizontal, X, Star, Search } from "@/components/icons";
import type { Match, Result } from "../schemas";
import { toggleOption, emptyFilter, type Filter } from "../utils/tennis";
import { useSettings } from "../store";
import { upcomingOptions } from "../utils/upcomingOptions";
import { previousTournamentName } from "../data/tournament-display";
import { useT } from "../i18n";
import { useTheme } from "../theme";
import { Txt, Tag, Tap, SearchBox, Chips, IconButton } from "./ui";
export function Filters({
  items,
  heading,
  clearDate,
  result = false,
  value,
  set,
}: {
  items: (Match | Result)[];
  heading?: React.ReactNode;
  clearDate?: () => void;
  result?: boolean;
  value: Filter;
  set: (v: Filter) => void;
}) {
  const { c, s } = useTheme();

  const t = useT(),
    h = t.history;
  const [search, showSearch] = useState(false),
    [open, show] = useState(false),
    [draft, change] = useState(value);
  const favorites = useSettings((s) => s.favorites);
  const options =
    open && !result
      ? upcomingOptions(items, draft, Object.keys(favorites))
      : undefined;
  const tags: { id: string; label: string; remove: () => void }[] = [];
  const add = (id: string, label: string, patch: Partial<Filter>) =>
    tags.push({ id, label, remove: () => set({ ...value, ...patch }) });
  for (const tournament of value.tournaments)
    add("t:" + tournament, tournament, {
      tournaments: toggleOption(value.tournaments, tournament),
    });
  for (const round of value.rounds)
    add("r:" + round, t.label(round), {
      rounds: toggleOption(value.rounds, round),
    });
  if (value.surface) add("surface", t.label(value.surface), { surface: "" });
  if (value.result)
    add("result", h[value.result as "correct" | "wrong" | "void"], {
      result: "",
    });
  if (value.favorites) add("favorites", t.favorites, { favorites: false });
  if (value.low !== 50 || value.high !== 100)
    add("range", value.low + "–" + value.high + "%", { low: 50, high: 100 });
  const active = tags.length > 0;
  const clear = () => {
    set(emptyFilter);
    showSearch(false);
    clearDate?.();
  };
  const group = (
    key: "tournaments" | "rounds" | "result" | "surface",
    title: string,
    values: string[],
  ) => {
    const unique = Array.from(new Set(values));
    if (!unique.length && !draft[key].length) return null;
    return (
      <View style={{ gap: 4 }}>
        <Tag color={c.muted}>{title}</Tag>
        <Chips
          wrap={!result}
          value={draft[key]}
          onChange={(v) =>
            change((prev) => ({
              ...prev,
              [key]:
                key === "tournaments" || key === "rounds"
                  ? toggleOption(prev[key], v)
                  : v,
            }))
          }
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
      <View style={[s.row, !!heading && { gap: 2 }]}>
        {heading && !search && !value.query ? (
          <>
            {heading}
            <IconButton
              label={h.search}
              icon={Search}
              onPress={() => showSearch(true)}
            />
          </>
        ) : (
          <SearchBox
            autoFocus={!!heading && search}
            onClose={
              heading
                ? () => {
                    showSearch(false);
                    set({ ...value, query: "" });
                  }
                : undefined
            }
            placeholder={h.search}
            value={value.query}
            onChange={(query) => set({ ...value, query })}
          />
        )}
        <Tap
          feedback
          accessibilityLabel={t.filters}
          onPress={() => {
            change(value);
            show(true);
          }}
          style={[
            s.icon,
            {
              borderRadius: 12,
              backgroundColor: active
                ? c.accent
                : heading
                  ? "transparent"
                  : c.panel,
            },
          ]}
        >
          <SlidersHorizontal color={active ? c.bg : c.ink} size={19} />
        </Tap>
      </View>
      {(active || value.query.trim().length > 0) && (
        <View style={[s.row, { flexWrap: "wrap", columnGap: 7, rowGap: 4 }]}>
          {tags.map((tag) => (
            <Tap
              key={tag.id}
              feedback
              accessibilityLabel={tag.label + ", " + t.remove}
              onPress={tag.remove}
              style={[
                s.row,
                {
                  maxWidth: "100%",
                  backgroundColor: c.wash,
                  borderRadius: 14,
                  minHeight: 34,
                  paddingHorizontal: 10,
                  gap: 5,
                },
              ]}
            >
              <Txt
                bold
                style={{ fontSize: 12, color: c.accent, flexShrink: 1 }}
              >
                {tag.label}
              </Txt>
              <X color={c.accent} size={14} />
            </Tap>
          ))}
          <Tap
            style={[s.center, { minHeight: 36, paddingHorizontal: 3 }]}
            onPress={clear}
          >
            <Txt bold style={{ color: c.accent, fontSize: 12 }}>
              {h.clear}
            </Txt>
          </Tap>
        </View>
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
              {options && (
                <>
                  {group("rounds", h.round, options.rounds)}
                  {group("surface", t.elo.surface, options.surfaces)}
                  {group("tournaments", h.tournament, options.tournaments)}
                </>
              )}
              {result && (
                <>
                  {group(
                    "tournaments",
                    h.tournament,
                    items
                      .map((m) => previousTournamentName(m.tournament_name))
                      .sort(),
                  )}
                  {group(
                    "surface",
                    t.elo.surface,
                    items.map((m) => m.surface),
                  )}
                  {group(
                    "rounds",
                    h.round,
                    items.map((m) => m.round),
                  )}
                  {group("result", h.result, ["correct", "wrong", "void"])}
                </>
              )}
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
              {(result || options?.hasFavorites || draft.favorites) && (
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
              )}
              {options?.count === 0 && <Txt muted>{h.none}</Txt>}
            </ScrollView>
            <View
              style={[
                s.between,
                {
                  paddingHorizontal: 18,
                  paddingTop: 8,
                  paddingBottom: 12,
                  borderTopWidth: 1,
                  borderTopColor: c.line,
                },
              ]}
            >
              <Tap
                onPress={() => {
                  clear();
                  show(false);
                }}
                style={[s.center, s.grow, { minHeight: 48 }]}
              >
                <Txt>{h.clear}</Txt>
              </Tap>
              <Tap
                feedback
                disabled={options?.count === 0}
                style={[
                  s.center,
                  s.grow,
                  {
                    backgroundColor: options?.count === 0 ? c.muted : c.accent,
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
                  {options ? t.apply + " · " + options.count : t.apply}
                </Txt>
              </Tap>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
