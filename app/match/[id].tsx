import { useLocalSearchParams, router } from "expo-router";
import { View } from "react-native";
import { useFeed } from "@/services/feed";
import {
  Frame,
  Txt,
  Page,
  Save,
  Tag,
  Heading,
  Favorite,
  Meter,
  Tap,
  Status,
} from "@/components/ui";
import { Duel } from "@/components/duel";
import { prime, type Prediction } from "@/schemas";
import { useTheme } from "@/theme";
import { useT } from "@/i18n";
import { useSettings } from "@/store";
import { identity } from "@/utils/tennis";
import { useState } from "react";
import { compare, type ComparisonKind } from "@/utils/comparison";
import { Check } from "@/components/icons";

function Compare({
  title,
  a,
  b,
  kind = "count",
  decimals = 0,
  suffix = "",
}: {
  title: string;
  a: number | null;
  b: number | null;
  kind?: ComparisonKind;
  decimals?: number;
  suffix?: string;
}) {
  const { c, s } = useTheme(),
    t = useT();
  const { leader, values, bars } = compare(kind, a, b);
  const rank = kind === "rank";
  const formatted = values.map((value) =>
    value == null ? "—" : (rank ? "#" : "") + t.num(value, decimals) + suffix,
  );
  const valueAt = (i: number) => {
    const best = leader === i;
    return (
      <View
        style={{
          flexDirection: i ? "row-reverse" : "row",
          alignItems: "center",
          minWidth: rank || kind === "points" ? "24%" : undefined,
          gap: 3,
        }}
      >
        <Txt
          bold
          style={{ color: best ? c.leader : c.ink, fontSize: rank ? 16 : 15 }}
        >
          {formatted[i]}
        </Txt>
        {best ? (
          <Check color={c.leader} size={14} strokeWidth={3} />
        ) : leader !== null ? (
          <View style={{ width: 14 }} />
        ) : null}
      </View>
    );
  };
  return (
    <View
      accessible
      accessibilityLabel={
        title +
        ". " +
        formatted
          .map((v, i) => v + (leader === i ? ", " + t.advantage : ""))
          .join(", ")
      }
      style={{ gap: 8 }}
    >
      <View style={[s.between, { minHeight: rank ? 29 : 22 }]}>
        {valueAt(0)}
        <View style={{ flex: 1, alignItems: "center" }}>
          <Txt style={{ textAlign: "center", fontSize: 13, color: c.muted }}>
            {title}
          </Txt>
          {kind === "faults" && (
            <Txt style={[s.sub, { fontSize: 11 }]}>{t.lowerBetter}</Txt>
          )}
        </View>
        {valueAt(1)}
      </View>
      {bars && (
        <View style={[s.row, { gap: 6 }]}>
          {bars.map((fraction, i) => (
            <View
              key={i}
              style={{ flex: 1, transform: [{ scaleX: i ? 1 : -1 }] }}
            >
              <Meter
                value={fraction}
                color={leader === i ? c.leader : c.otherBar}
                height={5}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
type Profile = Prediction["p1_profile"];
function Form({ form }: { form: Profile["last_5"] }) {
  const { c } = useTheme();

  const t = useT();
  return (
    <View
      accessible
      accessibilityLabel={form.form
        .split("")
        .map((x) => (x === "W" ? t.win : t.loss))
        .join(", ")}
      style={{ flex: 1, alignItems: "center", gap: 6 }}
    >
      <View style={{ flexDirection: "row", gap: 3 }}>
        {form.form.split("").map((ch, i) => (
          <View
            key={i}
            style={{
              backgroundColor:
                ch === "W" ? c.positive : ch === "L" ? c.red : c.line,
              height: 12,
              maxWidth: 10,
              flex: 1,
              borderRadius: ch === "W" ? 6 : 1,
            }}
          />
        ))}
      </View>
      <Txt bold style={{ fontSize: 12 }}>
        {form.matches ? form.wins + " – " + form.losses : "—"}
      </Txt>
    </View>
  );
}
function Analysis({ m }: { m: Prediction }) {
  const { c, s } = useTheme();

  const t = useT(),
    a = m.p1_profile,
    b = m.p2_profile,
    h = m.h2h;
  const career = [
    ["aces", t.match.aces],
    ["double_faults", t.match.doubleFaults],
    ["service_points_won_pct", t.match.serve],
    ["return_points_won_pct", t.match.return],
    ["break_points_saved_pct", t.match.bpSaved],
  ] as const;
  return (
    <Page stickyHeaderIndices={[3]}>
      <Duel m={m} detail />
      <View style={s.panel}>
        <View style={s.between}>
          <View style={[s.grow, { gap: 5 }]}>
            <Tag>{m.p1_season ? t.show.pick : t.match.modelPick}</Tag>
            <Txt bold style={{ fontSize: 18 }}>
              {m.predicted_winner}
            </Txt>
          </View>
          <Txt bold style={{ color: c.accent, fontSize: 20 }}>
            {t.pct(m.confidence * 100)}
          </Txt>
        </View>
        <Txt style={s.sub}>
          {m.p1_season
            ? t.show.intro
            : t.history.confidence + " · " + m.confidence_label}
          {m.state_as_of_utc
            ? "\n" +
              t.show.data +
              " · " +
              t.date(m.state_as_of_utc, { year: "numeric" }, true)
            : ""}
        </Txt>
      </View>
      <Heading>{t.match.preMatch}</Heading>
      <View>
        <View
          style={[
            s.between,
            s.divider,
            { backgroundColor: c.bg, paddingBottom: 5 },
          ]}
        >
          {[m.p1_name, m.p2_name].map((name, i) => (
            <View
              key={name}
              style={[
                s.row,
                { flex: 1, flexDirection: i ? "row-reverse" : "row", gap: 0 },
              ]}
            >
              <Favorite name={name} />
              <Tap
                style={s.grow}
                onPress={() =>
                  router.push({ pathname: "/player/[name]", params: { name } })
                }
              >
                <Txt
                  bold
                  style={{ textAlign: i ? "right" : "left", fontSize: 13 }}
                >
                  {name}
                </Txt>
              </Tap>
            </View>
          ))}
        </View>
      </View>

      <View style={[s.row, { gap: 5, justifyContent: "center" }]}>
        <Check color={c.leader} size={15} strokeWidth={3} />
        <Txt style={s.sub}>{t.advantage}</Txt>
      </View>
      <View style={s.panel}>
        <Tag color={c.muted}>{t.ranks}</Tag>
        <Compare title="ATP" a={a.atp_rank} b={b.atp_rank} kind="rank" />
        <View style={s.divider} />
        <Compare
          title={t.match.elo}
          a={a.elo_rank}
          b={b.elo_rank}
          kind="rank"
        />
        <View style={s.divider} />
        <Compare
          title={t.label(m.surface) + " · Elo"}
          a={a.surface_elo_rank}
          b={b.surface_elo_rank}
          kind="rank"
        />
      </View>
      <View style={[s.panel, { gap: 16 }]}>
        <Tag color={c.muted}>{t.points}</Tag>
        <Compare title={t.match.elo} a={a.elo} b={b.elo} kind="points" />
        <Compare
          title={t.label(m.surface) + " · Elo"}
          a={a.surface_elo}
          b={b.surface_elo}
          kind="points"
        />
      </View>
      <Heading>{t.form}</Heading>
      {(
        [
          ["last_5", t.match.last5],
          ["last_10", t.match.last10],
          ["surface_last_10", t.label(m.surface) + " · 10"],
        ] as const
      ).map(([field, label]) => (
        <View key={field} style={s.between}>
          <Form form={a[field]} />
          <Txt style={[s.sub, { width: "29%", textAlign: "center" }]}>
            {label}
          </Txt>
          <Form form={b[field]} />
        </View>
      ))}
      <View style={[s.row, s.center]}>
        {[t.win, t.loss].map((label, i) => (
          <View key={i} style={s.row}>
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: i ? 1 : 4,
                backgroundColor: i ? c.red : c.positive,
              }}
            />
            <Txt style={s.sub}>{label}</Txt>
          </View>
        ))}
      </View>
      <Heading
        suffix={m.h2h_through_season ? "≤ " + m.h2h_through_season : undefined}
      >
        H2H
      </Heading>
      <Compare title={t.match.h2h} a={h.p1_wins} b={h.p2_wins} />
      <Compare
        title={t.label(m.surface) + " · H2H"}
        a={h.p1_surface_wins}
        b={h.p2_surface_wins}
      />
      <Heading>{t.match.career}</Heading>
      {career.map(([field, label]) => (
        <Compare
          key={field}
          title={label}
          a={a.career[field]}
          b={b.career[field]}
          kind={
            field === "double_faults"
              ? "faults"
              : field.endsWith("pct")
                ? "percent"
                : "count"
          }
          decimals={2}
          suffix={field.endsWith("pct") ? "%" : ""}
        />
      ))}
    </Page>
  );
}
export default function Detail() {
  const { id, key } = useLocalSearchParams<{ id: string; key: string }>();
  const saved = useSettings((s) => s.saved[key]),
    t = useT();
  const scenario = prime.find(
    (m) => m.match_id === Number(id) && identity(m) === key,
  );
  const q = useFeed("upcoming", !scenario && !saved);
  const current = scenario ?? q.data?.predictions[id];
  const [fallback] = useState(saved);
  const m =
    current && identity(current) === key ? current : (saved ?? fallback);
  return (
    <Frame title={t.analysis} action={m ? <Save m={m} /> : null}>
      {m ? (
        <Analysis m={m} />
      ) : (
        <Page>
          <Status q={q} />
          {!q.isPending && <Txt muted>{t.match.noData}</Txt>}
        </Page>
      )}
    </Frame>
  );
}
