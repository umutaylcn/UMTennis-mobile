import { useRef } from "react";
import { useScrollToTop } from "expo-router";
import { useTabMotion } from "@/components/motion";
import { FlatList, View } from "react-native";
import { useT } from "@/i18n";
import { prime } from "@/schemas";
import { Frame, Txt, Tag } from "@/components/ui";
import { Duel } from "@/components/duel";
import { useTheme } from "@/theme";
export default function Showroom() {
  const { s } = useTheme();

  const t = useT();
  const ref = useRef<FlatList<(typeof prime)[number]>>(null);
  useScrollToTop(ref);
  const onScroll = useTabMotion();
  return (
    <Frame section={t.labels.showroom}>
      <FlatList
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={32}
        data={prime}
        initialNumToRender={3}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        keyExtractor={(m) => String(m.match_id)}
        ListHeaderComponent={
          <View style={{ gap: 7 }}>
            <Tag>
              {t.labels.showroom} / 0{prime.length}
            </Tag>
            <Txt accessibilityRole="header" style={s.hero}>
              {t.collection}
            </Txt>
            <Txt style={s.sub}>{t.show.intro}</Txt>
          </View>
        }
        renderItem={({ item }) => <Duel m={item} />}
      />
    </Frame>
  );
}
