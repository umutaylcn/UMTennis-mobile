import { View } from "react-native";
import { router } from "expo-router";
import { useSettings } from "@/store";
import { useT } from "@/i18n";
import {
  Frame,
  Page,
  Heading,
  Txt,
  Tap,
  Favorite,
  Save,
} from "@/components/ui";
import { openMatch } from "@/components/duel";
import { useTheme } from "@/theme";
export default function Saved() {
  const { s } = useTheme();

  const t = useT(),
    { favorites, saved } = useSettings();
  return (
    <Frame title={t.saved}>
      <Page>
        <Heading>{t.favorites}</Heading>
        {!Object.keys(favorites).length && <Txt muted>{t.empty}</Txt>}
        {Object.values(favorites).map((name) => (
          <View style={[s.row, s.divider]} key={name}>
            <Tap
              style={[s.grow, { paddingVertical: 12 }]}
              onPress={() =>
                router.push({ pathname: "/player/[name]", params: { name } })
              }
            >
              <Txt bold>{name}</Txt>
            </Tap>
            <Favorite name={name} />
          </View>
        ))}
        <Heading>{t.match.matches}</Heading>
        {!Object.keys(saved).length && <Txt muted>{t.empty}</Txt>}
        {Object.entries(saved).map(([k, m]) => (
          <View key={k} style={[s.row, s.divider]}>
            <Tap
              style={[s.grow, { paddingVertical: 12, gap: 5 }]}
              onPress={() => openMatch(m)}
            >
              <Txt style={s.sub}>
                {m.tournament_name} · {m.p1_season ? t.show.badge : t.start(m)}
              </Txt>
              <Txt bold>
                {m.p1_name} / {m.p2_name}
              </Txt>
            </Tap>
            <Save m={m} />
          </View>
        ))}
      </Page>
    </Frame>
  );
}
