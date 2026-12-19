import { memo, useRef, type ComponentRef } from "react";
import { ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarDays, Star, Clock } from "./icons";
import { Txt, Tap, fill, useWidth } from "./ui";
import { openMatch, Portrait } from "./duel";
import { font, useTheme } from "../theme";
import { useT } from "../i18n";
import type { Prediction } from "../schemas";
import { shortName } from "../utils/schedule";

export function DayRail({
  days,
  value,
  onChange,
}: {
  days: string[];
  value: string;
  onChange: (day: string) => void;
}) {
  const t = useT();
  const { s, c } = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const width = useWidth() + 10;
  const slots = Math.max(1, Math.floor((width - 56) / 47));
  const slot = Math.min(74, (width - 56) / Math.min(days.length, slots));
  const allColor = value ? c.muted : c.accent;
  return (
    <View
      style={[
        s.row,
        {
          gap: 0,
          backgroundColor: c.panel,
          borderRadius: 16,
          overflow: "hidden",
          paddingVertical: 3,
        },
      ]}
    >
      <Tap
        feedback
        accessibilityState={{ selected: !value }}
        onPress={() => {
          scroll.current?.scrollTo({ x: 0 });
          onChange("");
        }}
        style={[s.center, { width: 55, minHeight: 54, gap: 4 }]}
      >
        <CalendarDays
          size={20}
          color={allColor}
          strokeWidth={value ? 1.7 : 2.4}
        />
        <Txt
          bold
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ color: allColor, fontSize: 11 }}
        >
          {t.all}
        </Txt>
        {!value && (
          <View
            style={{
              position: "absolute",
              bottom: 0,
              height: 3,
              width: 21,
              borderRadius: 2,
              backgroundColor: c.accent,
            }}
          />
        )}
      </Tap>
      <View style={{ height: 32, width: 1, backgroundColor: c.line }} />
      <ScrollView
        horizontal
        ref={scroll}
        showsHorizontalScrollIndicator={false}
        snapToInterval={slot}
        decelerationRate="fast"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "space-evenly" }}
      >
        {days.map((d, i) => {
          const selected = d === value,
            pending = d === "tba";
          const ink = selected ? c.bg : c.ink,
            muted = selected ? c.bg : c.muted;
          const part = (type: "weekday" | "month") =>
            t
              .date(
                d,
                { day: undefined, month: undefined, [type]: "short" },
                true,
              )
              .replace(/\.$/, "")
              .toLocaleUpperCase(t.lang);
          return (
            <Tap
              key={d}
              feedback
              accessibilityState={{ selected }}
              accessibilityLabel={
                pending
                  ? t.noTime
                  : t.date(
                      d,
                      { weekday: "long", month: "long", year: "numeric" },
                      true,
                    )
              }
              onPress={() => {
                scroll.current?.scrollTo({
                  x: Math.max(0, (i + 0.5) * slot - (width - 56) / 2),
                });
                onChange(d);
              }}
              style={{ width: slot, paddingHorizontal: 3 }}
            >
              <View
                style={[
                  s.center,
                  {
                    minHeight: 54,
                    borderRadius: 13,
                    overflow: "hidden",
                    backgroundColor: selected ? c.accent : "transparent",
                  },
                ]}
              >
                {pending ? (
                  <>
                    <Clock size={18} color={ink} />
                    <Txt
                      bold
                      style={{ color: muted, fontSize: 10, marginTop: 4 }}
                    >
                      TBA
                    </Txt>
                  </>
                ) : (
                  <>
                    <Txt
                      bold
                      maxFontSizeMultiplier={1.15}
                      style={{ color: muted, fontSize: 10 }}
                    >
                      {part("weekday")}
                    </Txt>
                    <Txt
                      maxFontSizeMultiplier={1.15}
                      style={{
                        fontFamily: font.title,
                        fontSize: 23,
                        lineHeight: 25,
                        color: ink,
                      }}
                    >
                      {Number(d.slice(-2))}
                    </Txt>
                    <Txt
                      maxFontSizeMultiplier={1.15}
                      style={{
                        color: muted,
                        fontSize: 9,
                        fontFamily: font.medium,
                      }}
                    >
                      {part("month")}
                    </Txt>
                  </>
                )}
              </View>
            </Tap>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const Fixture = memo(function Fixture({
  m,
  height,
}: {
  m: Prediction;
  height: number;
}) {
  const { s, c, tint, light } = useTheme();
  const t = useT();
  const width = useWidth() + 10;
  const wing = Math.min(105, Math.floor(width * (width < 330 ? 0.18 : 0.205)));
  const color = tint(m.surface);
  const compact = height < 93;
  const start = t.start(m);
  const players = [
    { name: m.p1_name, rank: m.p1_rank, id: m.p1_id, p: m.p1_win_probability },
    { name: m.p2_name, rank: m.p2_rank, id: m.p2_id, p: m.p2_win_probability },
  ];
  const score = t.num(m.match_strength, 1);
  const round = t.label(m.round);
  const label = [
    m.tournament_name,
    round,
    t.label(m.surface),
    start,
    t.labels.strength + " " + score + "/5",
    ...players.map((p) =>
      [p.name, p.rank ? "ATP " + p.rank : "", t.pct(100 * p.p)].join(" "),
    ),
  ].join(", ");
  return (
    <Tap
      accessibilityLabel={label}
      onPress={() => openMatch(m)}
      style={{
        minHeight: height,
        backgroundColor: c.panel,
        borderRadius: 15,
        overflow: "hidden",
        justifyContent: "center",
      }}
    >
      {players.map((p, i) => {
        const right = i === 1;
        const edge = right ? { right: 0 } : { left: 0 };
        return (
          <View
            key={p.name}
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                width: wing - 2,
                overflow: "hidden",
              },
              edge,
            ]}
          >
            <LinearGradient
              style={fill}
              colors={[color + (light ? "39" : "46"), color + "00"]}
              start={{ x: right ? 1 : 0, y: 1 }}
              end={{ x: right ? 0 : 1, y: 0.6 }}
            />
            <View
              style={{
                position: "absolute",
                width: wing * 1.3,
                top: 5,
                bottom: -4,
                ...(right ? { right: -wing * 0.18 } : { left: -wing * 0.18 }),
              }}
            >
              <Portrait
                name={p.name}
                id={p.id}
                side={right ? "right" : "left"}
                zoom={1.56}
              />
            </View>
            <LinearGradient
              style={fill}
              colors={[c.panel + "00", c.panel + "00", c.panel]}
              locations={[0, 0.8, 1]}
              start={{ x: right ? 1 : 0, y: 0 }}
              end={{ x: right ? 0 : 1, y: 0 }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 6,
                ...(right ? { right: 7 } : { left: 7 }),
                backgroundColor: "#07171BCA",
                borderRadius: 5,
                paddingHorizontal: 5,
                paddingVertical: 2,
              }}
            >
              <Txt bold style={{ fontSize: 10, color: "#FFFFFF" }}>
                {p.rank ? "#" + p.rank : "—"}
              </Txt>
            </View>
          </View>
        );
      })}
      <View
        style={{
          marginHorizontal: wing,
          paddingVertical: compact ? 4 : 6,
          gap: compact ? 1 : 2,
        }}
      >
        <View style={[s.row, { gap: 4 }]}>
          <Txt
            bold
            muted
            numberOfLines={1}
            style={{ fontSize: 11, flexShrink: 1 }}
          >
            {m.tournament_name}
          </Txt>
          <Txt bold muted style={{ fontSize: 11 }}>
            · {round}
          </Txt>
          <View style={s.grow} />
          <Star size={13} color={c.ratingFill} fill={c.ratingFill} />
          <Txt bold style={{ fontSize: 11 }}>
            {score}
          </Txt>
        </View>
        <View style={[s.between, { gap: 6 }]}>
          {players.map((p, i) => (
            <View
              key={p.name}
              style={[s.grow, { alignItems: i ? "flex-end" : "flex-start" }]}
            >
              <Txt
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                style={{
                  fontFamily: font.title,
                  textTransform: "uppercase",
                  fontSize: width < 330 ? 17 : 19,
                  lineHeight: compact ? 20 : 22,
                }}
              >
                {shortName(p.name)}
              </Txt>
              <Txt
                bold
                style={{
                  fontSize: 15,
                  color: p.name === m.predicted_winner ? c.leader : c.ink,
                }}
              >
                {t.pct(100 * p.p)}
              </Txt>
            </View>
          ))}
        </View>
        <View style={[s.row, { gap: 2, marginVertical: 2 }]}>
          {players.map((p) => (
            <View
              key={p.name}
              style={{
                flex: p.p,
                height: 3,
                borderRadius: 2,
                backgroundColor:
                  p.name === m.predicted_winner ? c.leader : c.otherBar,
              }}
            />
          ))}
        </View>
        <View style={[s.between, { gap: 4 }]}>
          <View style={[s.row, { gap: 4 }]}>
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 1,
                backgroundColor: color,
                transform: [{ skewX: "-12deg" }],
              }}
            />
            <Txt bold style={{ fontSize: 10, color }}>
              {t.label(m.surface)}
            </Txt>
          </View>
          <Txt
            muted
            style={{
              fontSize: 11,
              textAlign: "right",
              fontFamily: font.medium,
              flexShrink: 1,
            }}
          >
            {start}
          </Txt>
        </View>
      </View>
    </Tap>
  );
});
