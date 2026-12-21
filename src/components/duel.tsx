import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { ArrowUpRight, Star } from "@/components/icons";
import type { Prediction } from "../schemas";
import { normalizeSearchText } from "../data/search";
import { sides, remote, bundled } from "../data/portraits";
import insets from "../data/portrait-insets.json";
import focus from "../data/fixture-focus.json";
import historical from "../data/showroom-portraits.json";
import { demoSchedule, origin } from "../services/feed";
import { fixtureCrop, portraitKeys, portraitSources } from "../utils/portraits";
import { useTheme, font, ThemeContext, themes } from "../theme";
import { useT } from "../i18n";
import { Tap, Txt, fill, Tag, Surface, useWidth } from "./ui";
import { identity } from "../utils/tennis";
import { RoundBadge, RoundEdge } from "./round";
const courts: Record<string, number> = {
  Hard: require("../../assets/hard.webp"),
  Clay: require("../../assets/clay.webp"),
  Grass: require("../../assets/grass.webp"),
};
const archive = Object.keys(historical);
// Transparent space above the subject as a percentage of the original photo.
// Use the resolved asset so aliases and fallback sources share the right framing.
const topInsets = new Map(
  Object.entries(insets).map(([key, percent]) => [bundled[key], percent / 100]),
);
const fixtureFocus = new Map(
  Object.entries(focus).map(([key, coords]) => [bundled[key], coords]),
);

export function Portrait({
  name,
  season,
  id,
  side = "left",
  zoom = 1.55,
  fixtureHeight,
  portraitHeight,
}: {
  name: string;
  season?: number;
  id?: number | null;
  side?: string;
  zoom?: number;
  fixtureHeight?: number;
  portraitHeight?: number;
}) {
  const slug = normalizeSearchText(name);
  const keys = portraitKeys(name, season, archive);
  const sources = portraitSources(keys, bundled, remote, origin, id);
  const meta = historical[keys[0] as keyof typeof historical];
  const home = meta && "homeSide" in meta ? meta.homeSide : sides[slug];
  const [failed, fail] = useState<ReadonlySet<string | number>>(new Set());
  const source = sources.find((key) => !failed.has(key));
  const { c } = useTheme();
  const initials = name
    .trim()
    .split(/\s+/)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase();
  if (source == null)
    return (
      <View
        accessible
        accessibilityLabel={name}
        style={[fill, { alignItems: "center", paddingTop: 9 }]}
      >
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: c.raised,
            borderRadius: 50,
            width: fixtureHeight ? 42 : 65,
            height: fixtureHeight ? 42 : 65,
            borderWidth: 1,
            borderColor: c.line,
          }}
        >
          <Txt
            bold
            style={{ color: c.muted, fontSize: fixtureHeight ? 15 : 21 }}
          >
            {initials}
          </Txt>
        </View>
      </View>
    );
  // The serve photographs have a large area above the player's face.
  // Match by resolved asset, so these crops never apply to a fallback image.
  const serve =
    source === bundled["Jannik Sinner|2026"]
      ? { top: -27, left: -10, height: 186 }
      : source === bundled["Taylor Fritz|2026"]
        ? { top: -54, left: -27, height: 188 }
        : undefined;
  const inset = typeof source === "number" ? topInsets.get(source) : undefined;
  const mirrored = !!home && side !== home;
  const target =
    typeof source === "number" ? fixtureFocus.get(source) : undefined;
  const frame = portraitHeight ?? fixtureHeight;
  // Anchor wide action shots to the baseline. Limit visible height to 94%
  // so even photographs with more than half of the frame empty fit the card.
  const height = serve
    ? serve.height / 100
    : inset
      ? 0.94 / (1 - inset)
      : slug === "lleyton hewitt"
        ? 1.26
        : zoom;
  return (
    <Image
      key={source}
      source={typeof source === "string" ? { uri: source } : source}
      recyclingKey={String(source)}
      accessibilityLabel={name}
      accessible={false}
      contentFit="contain"
      contentPosition={
        frame && target ? "center" : inset ? "bottom center" : "top center"
      }
      cachePolicy="memory-disk"
      onError={() => fail((old) => new Set([...old, source]))}
      style={{
        position: "absolute",
        ...(frame && target
          ? fixtureCrop(target, frame, mirrored, portraitHeight ? 30 : 25)
          : {
              top: serve
                ? ((serve.top + "%") as `${number}%`)
                : inset
                  ? undefined
                  : season && slug === "rafael nadal"
                    ? "-5%"
                    : "1%",
              bottom: inset ? 0 : undefined,
              left: serve
                ? ((serve.left + "%") as `${number}%`)
                : inset
                  ? "-4%"
                  : "-10%",
              width: serve ? "138%" : inset ? "108%" : "120%",
              height: (height * 100 + "%") as `${number}%`,
            }),
        transform: [{ scaleX: mirrored ? -1 : 1 }],
      }}
    />
  );
}
export function openPlayer(name: string) {
  router.push({ pathname: "/player/[name]", params: { name } });
}
export function openMatch(m: Prediction) {
  router.push({
    pathname: "/match/[id]",
    params: { id: m.match_id, key: identity(m) },
  });
}
export function Duel({
  m,
  detail = false,
}: {
  m: Prediction;
  detail?: boolean;
}) {
  const { c, s, tint } = useTheme();

  const t = useT(),
    color = tint(m.surface),
    width = useWidth(),
    height = Math.min(325, width * 0.59);
  const names = [m.p1_name, m.p2_name],
    seasons = [m.p1_season, m.p2_season],
    ranks = [m.p1_rank, m.p2_rank];
  const NameTarget = detail ? Tap : View;
  const profileLink = (name: string) => ({
    accessibilityLabel: t.player + ", " + name,
    onPress: () => openPlayer(name),
  });
  const body = (
    <View
      style={{ borderRadius: 20, overflow: "hidden", backgroundColor: c.panel }}
    >
      <ThemeContext.Provider value={themes.dark}>
        <View style={{ height: height + 25, overflow: "hidden" }}>
          <Image source={courts[m.surface] ?? courts.Hard} style={fill} />
          <LinearGradient
            style={fill}
            colors={["#040A11EE", "#060D1533", "#060D1511"]}
          />
          <Animated.View
            entering={FadeInDown.duration(350)}
            style={[
              s.row,
              {
                gap: 0,
                position: "absolute",
                top: 39,
                left: 0,
                right: 0,
                bottom: 0,
              },
            ]}
          >
            {names.map((name, i) => (
              <View key={name} style={{ flex: 1, height: "100%" }}>
                <Portrait
                  name={name}
                  id={i ? m.p2_id : m.p1_id}
                  season={seasons[i]}
                  side={i ? "right" : "left"}
                  zoom={1.58}
                />
              </View>
            ))}
          </Animated.View>
          <LinearGradient
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 56,
            }}
            colors={["#050E1AE6", "#050E1A88", "#050E1A00"]}
          />
          <View style={[s.between, { paddingHorizontal: 14, paddingTop: 13 }]}>
            <View style={[s.row, s.grow, { gap: 6 }]}>
              <Txt
                bold
                numberOfLines={1}
                style={{ flexShrink: 1, fontSize: 12 }}
              >
                {m.tournament_name}
              </Txt>
              <RoundBadge round={m.round} />
            </View>
            <Surface name={m.surface} />
          </View>

          <LinearGradient
            style={fill}
            locations={[0, 0.66, 1]}
            colors={[c.card + "00", c.card + "00", c.card]}
          />
          <View style={[fill, s.center]}>
            <Txt
              style={{
                fontFamily: font.italic,
                fontSize: 32,
                color: themes.dark.c.ink,
                paddingRight: 5,
                textShadowColor: "#000",
                textShadowRadius: 10,
              }}
            >
              VS
            </Txt>
          </View>
          {detail && (
            <View style={[fill, { top: 39, flexDirection: "row" }]}>
              {names.map((name) => (
                <Tap key={name} style={s.grow} {...profileLink(name)} />
              ))}
            </View>
          )}
        </View>
      </ThemeContext.Provider>
      <View
        style={{
          backgroundColor: c.card,
          paddingHorizontal: 14,
          paddingBottom: 15,
          marginTop: -30,
        }}
      >
        <LinearGradient
          pointerEvents="none"
          style={{
            position: "absolute",
            top: -54,
            left: 0,
            right: 0,
            height: 54,
          }}
          colors={[c.card + "00", c.card]}
        />
        <View style={[s.between, { alignItems: "flex-start", marginTop: -17 }]}>
          {names.map((name, i) => (
            <NameTarget
              key={name}
              {...(detail ? { onPress: () => openPlayer(name) } : {})}
              style={{
                flex: 1,
                alignItems: i ? "flex-end" : "flex-start",
                gap: 2,
              }}
            >
              <Tag color={seasons[i] ? color : c.muted}>
                {seasons[i] ?? "ATP  " + (ranks[i] ? "#" + ranks[i] : "—")}
              </Tag>
              <Txt
                style={{
                  fontFamily: font.title,
                  fontSize: width < 330 ? 19 : 23,
                  lineHeight: 26,
                  textAlign: i ? "right" : "left",
                }}
              >
                {name.toUpperCase()}
              </Txt>
              <Txt
                bold
                style={{
                  fontSize: detail ? 28 : 20,
                  color: m.predicted_winner === name ? c.leader : c.ink,
                  letterSpacing: -0.6,
                }}
              >
                {t.pct(100 * (i ? m.p2_win_probability : m.p1_win_probability))}
              </Txt>
            </NameTarget>
          ))}
        </View>
        <View
          style={{
            height: 4,
            marginTop: 10,
            flexDirection: "row",
            gap: 3,
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {[m.p1_win_probability, m.p2_win_probability].map((p, i) => (
            <View
              key={i}
              style={{
                flex: p,
                backgroundColor:
                  names[i] === m.predicted_winner ? c.leader : c.otherBar,
              }}
            />
          ))}
        </View>
        <View style={[s.row, { marginTop: 13, gap: 4 }]}>
          <View style={{ width: 68, alignItems: "flex-start" }}>
            <View
              accessible
              style={[
                s.row,
                {
                  gap: 5,
                  borderRadius: 9,
                  paddingHorizontal: 8,
                  minHeight: 27,
                  backgroundColor: c.ratingBg,
                },
              ]}
              accessibilityLabel={
                t.labels.strength + " " + m.match_strength + " / 5"
              }
            >
              <Star
                size={17}
                color={c.ratingFill}
                fill={c.ratingFill}
                strokeWidth={1.6}
              />
              <Txt
                maxFontSizeMultiplier={1.2}
                bold
                style={{ fontSize: 13, color: c.ink }}
              >
                {t.num(m.match_strength, 1)}
              </Txt>
            </View>
          </View>
          <Txt
            style={{
              flex: 1,
              textAlign: "center",
              color: c.muted,
              fontSize: 11,
            }}
          >
            {m.p1_season ? t.show.badge : t.start(m)}
          </Txt>
          <View
            style={[s.row, { width: 68, justifyContent: "flex-end", gap: 5 }]}
          >
            {demoSchedule && !m.p1_season && (
              <Txt bold style={{ fontSize: 10, color: c.accent }}>
                DEMO
              </Txt>
            )}
            {!detail && <ArrowUpRight size={17} color={c.accent} />}
          </View>
        </View>
      </View>
      <RoundEdge round={m.round} radius={20} />
    </View>
  );
  return detail ? body : <Tap onPress={() => openMatch(m)}>{body}</Tap>;
}
