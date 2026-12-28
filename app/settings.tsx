import Constants from "expo-constants";
import { useState } from "react";
import { Linking, View } from "react-native";
import {
  Check,
  Monitor,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "@/components/icons";
import { Frame, Page, Txt, Tap, Heading, Tag } from "@/components/ui";
import { languages, type Lang, useSettings } from "@/store";
import { zones } from "@/utils/tennis";
import { useT } from "@/i18n";
import { origin } from "@/services/feed";
import { useTheme } from "@/theme";
import credits from "@/data/credits.json";
export default function Settings() {
  const { c, s } = useTheme();

  const t = useT(),
    { set, lang, zone, mode } = useSettings(),
    [show, open] = useState("");
  const group = (
    id: string,
    label: string,
    selected: string,
    list: string[][],
    change: (key: string) => void,
  ) => {
    const active = show === id,
      I = active ? ChevronUp : ChevronDown;
    return (
      <View style={s.panel}>
        <Tap
          style={[s.between, { minHeight: 45 }]}
          accessibilityState={{ expanded: active }}
          onPress={() => open(active ? "" : id)}
        >
          <View style={{ gap: 5 }}>
            <Tag>{label}</Tag>
            <Txt bold>{list.find(([k]) => k === selected)?.[1]}</Txt>
          </View>
          <I color={c.muted} size={20} />
        </Tap>
        {active &&
          list.map(([k, label]) => (
            <Tap
              key={k}
              feedback
              style={[s.between, s.divider, { minHeight: 48 }]}
              accessibilityState={{ selected: k === selected }}
              onPress={() => change(k)}
            >
              <Txt>{label}</Txt>
              {k === selected && <Check size={18} color={c.accent} />}
            </Tap>
          ))}
      </View>
    );
  };
  return (
    <Frame title={t.settings}>
      <Page>
        <View style={s.panel}>
          <Tag>{t.appearance}</Tag>
          <View style={s.row} accessibilityRole="radiogroup">
            {(
              [
                ["system", Monitor],
                ["light", Sun],
                ["dark", Moon],
              ] as const
            ).map(([v, Icon]) => {
              const active = mode === v;
              const color = active ? c.bg : c.ink;
              return (
                <Tap
                  key={v}
                  feedback
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={t[v]}
                  onPress={() => set({ mode: v })}
                  style={[
                    s.center,
                    s.grow,
                    {
                      borderRadius: 13,
                      minHeight: 68,
                      paddingVertical: 10,
                      gap: 6,
                      backgroundColor: active ? c.accent : c.raised,
                    },
                  ]}
                >
                  <Icon size={20} color={color} strokeWidth={1.9} />
                  <Txt
                    bold
                    style={{ color, fontSize: 12, textAlign: "center" }}
                  >
                    {t[v]}
                  </Txt>
                </Tap>
              );
            })}
          </View>
        </View>
        {group("language", t.language, lang, Object.entries(languages), (k) =>
          set({ lang: k as Lang }),
        )}
        {group(
          "zone",
          t.timeZoneLabel,
          zone,
          zones.map((z) => [
            z,
            z === "local" ? t.local : z.replaceAll("_", " "),
          ]),
          (k) => set({ zone: k }),
        )}
        <Heading>{t.credit}</Heading>
        <Txt style={s.sub}>
          UMTennis · Umut Ali Yalçın · v{Constants.expoConfig?.version ?? "—"}
        </Txt>
        <Txt style={s.sub}>
          {t.model.guarantee}
          {t.model.disclaimer}
        </Txt>
        {[
          ["UMTennis", origin],
          ["UMTennis API · MIT", "https://github.com/umutaylcn/umtennis-api"],
          [
            "ATP · Jeff Sackmann · CC BY-NC-SA 4.0",
            "https://github.com/JeffSackmann/tennis_atp",
          ],
          [
            "Aneeshers · " + t.model.archive,
            "https://github.com/Aneeshers/tennis-sackmann-archive",
          ],
          [
            t.model.credits + " · UMTennis",
            "https://github.com/umutaylcn/UMTennis/blob/main/PLAYER_PHOTO_SOURCES.md",
          ],
          ...credits,
        ].map(([label, url]) => (
          <Tap
            key={url}
            accessibilityRole="link"
            style={[s.row, s.divider, { minHeight: 44 }]}
            onPress={() => void Linking.openURL(url).catch(() => {})}
          >
            <Txt style={[s.sub, s.grow]}>{label}</Txt>
            <ExternalLink color={c.muted} size={15} />
          </Tap>
        ))}
      </Page>
    </Frame>
  );
}
