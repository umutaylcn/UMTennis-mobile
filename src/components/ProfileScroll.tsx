import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import Animated, {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import {
  nameHeight,
  profileScrollTarget,
  profileTravel,
} from "@/utils/profileScroll";
import { useTheme } from "@/theme";
import { Scene } from "./SwipePages";
import { Tap, Txt } from "./ui";

type ScrollProps = {
  travel: SharedValue<number>;
  distance: number;
  activeScroll: RefObject<((animated: boolean) => void) | null>;
  refresh: () => void;
  refreshing: boolean;
};

function ProfilePage({
  activeScroll,
  travel,
  distance,
  focused,
  headerHeight,
  height,
  resetKey,
  refresh,
  refreshing,
  children,
}: ScrollProps & {
  focused: boolean;
  headerHeight: number;
  height: number;
  resetKey: string;
  children: ReactNode;
}) {
  const { s, c } = useTheme();
  const ref = useAnimatedRef<ScrollView>();
  const offset = useSharedValue(0);
  const previousKey = useRef(resetKey);
  useImperativeHandle(
    focused ? activeScroll : null,
    () => (animated: boolean) => ref.current?.scrollTo({ y: 0, animated }),
    [ref],
  );
  useEffect(() => {
    if (previousKey.current === resetKey) return;
    previousKey.current = resetKey;
    ref.current?.scrollTo({ y: 0, animated: false });
  }, [ref, resetKey]);

  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
    if (focused) travel.set(profileTravel(event.contentOffset.y, distance));
  });
  useAnimatedReaction(
    () => (focused ? null : Math.min(travel.value, distance)),
    (current) => {
      if (current === null) return;
      const target = profileScrollTarget(offset.value, current, distance);
      if (Math.abs(target - offset.value) > 0.5)
        scrollTo(ref, 0, target, false);
    },
  );

  return (
    <Animated.ScrollView
      ref={ref}
      onScroll={onScroll}
      scrollEventThrottle={16}
      scrollsToTop={focused}
      snapToOffsets={[0, distance]}
      snapToEnd={false}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        s.content,
        { paddingTop: headerHeight + 14, minHeight: height + distance },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={focused && refreshing}
          onRefresh={refresh}
          progressViewOffset={headerHeight}
          tintColor={c.accent}
          colors={[c.bg]}
          progressBackgroundColor={c.accent}
        />
      }
    >
      {children}
    </Animated.ScrollView>
  );
}

// The identity and tab strip are shared by all four horizontal scenes.
// Translate a single overlay instead of resizing the scroll viewport on every frame.
export function ProfileScroll({
  name,
  season,
  hero,
  tabs,
  pages,
  active,
  width,
  height,
  position,
  from,
  to,
  refresh,
  refreshing,
}: {
  name: string;
  season: string;
  hero: ReactNode;
  tabs: ReactNode;
  pages: ReactNode[];
  active: number;
  width: number;
  height: number;
  position: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  refresh: () => void;
  refreshing: boolean;
}) {
  const { c } = useTheme();
  const reduced = useReducedMotion();
  const activeScroll = useRef<((animated: boolean) => void) | null>(null);
  const [identityHeight, measure] = useState(0);
  const [tabsHeight, measureTabs] = useState(45);
  const distance = Math.max(0, identityHeight - nameHeight);
  const travel = useSharedValue(0);
  const headerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.min(distance, travel.value) }],
  }));
  const titleStyle = useAnimatedStyle(() => {
    const remaining = Math.max(0, distance - travel.value);
    const opacity = reduced
      ? Number(remaining <= 1)
      : Math.max(0, 1 - remaining / nameHeight);
    return {
      opacity,
      display: distance > 0 && opacity > 0 ? "flex" : "none",
    };
  });
  const photoStyle = useAnimatedStyle(() => ({
    opacity:
      distance === 0 || reduced
        ? 1
        : Math.min(1, Math.max(0, (distance - travel.value) / nameHeight)),
  }));

  return (
    <View style={{ flex: 1, overflow: "hidden" }}>
      {identityHeight > 0 &&
        pages.map((content, i) => (
          <Scene
            key={i}
            index={i}
            focused={i === active}
            width={width}
            position={position}
            from={from}
            to={to}
          >
            <ProfilePage
              activeScroll={activeScroll}
              travel={travel}
              distance={distance}
              headerHeight={identityHeight + tabsHeight}
              height={height}
              focused={i === active}
              resetKey={i === 3 ? name : name + season}
              refresh={refresh}
              refreshing={refreshing}
            >
              {content}
            </ProfilePage>
          </Scene>
        ))}
      <Animated.View
        pointerEvents="box-none"
        style={[
          {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: c.bg,
            paddingHorizontal: 18,
          },
          headerStyle,
        ]}
      >
        <View
          pointerEvents="box-none"
          onLayout={(e) => measure(e.nativeEvent.layout.height)}
        >
          <Animated.View
            pointerEvents="none"
            style={[{ paddingTop: 6, paddingBottom: 8 }, photoStyle]}
          >
            {hero}
          </Animated.View>
          <Animated.View
            style={[
              {
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: nameHeight,
                backgroundColor: c.bg,
              },
              titleStyle,
            ]}
          >
            <Tap
              accessibilityLabel={name}
              onPress={() => activeScroll.current?.(!reduced)}
              style={{ flex: 1, justifyContent: "center" }}
            >
              <Txt
                bold
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: 19, textAlign: "center" }}
              >
                {name}
              </Txt>
            </Tap>
          </Animated.View>
        </View>
        <View onLayout={(e) => measureTabs(e.nativeEvent.layout.height)}>
          {tabs}
        </View>
      </Animated.View>
    </View>
  );
}
