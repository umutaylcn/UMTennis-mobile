import {
  useContext,
  useRef,
  useEffect,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  RefreshControl,
  useWindowDimensions,
  type TextProps,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Image } from "expo-image";
import { router, useScrollToTop } from "expo-router";
import { BarMotion, TabSwipe, useTabMotion } from "./motion";
import {
  ScrollView as GestureScrollView,
  TextInput,
} from "react-native-gesture-handler";
import {
  ChevronLeft,
  Settings2,
  Bookmark,
  Search,
  X,
  ChevronRight,
  WifiOff,
  Star,
  type LucideIcon,
} from "@/components/icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  cancelAnimation,
  useReducedMotion,
} from "react-native-reanimated";
import { useTheme, font } from "../theme";
import { useT } from "../i18n";
import { useSettings } from "../store";
import { normalizeSearchText } from "../data/search";
import { identity } from "../utils/tennis";
import type { Prediction } from "../schemas";
export function Txt({
  style,
  bold,
  muted,
  ...props
}: TextProps & { bold?: boolean; muted?: boolean }) {
  const { c } = useTheme();

  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={[
        {
          color: muted ? c.muted : c.ink,
          fontFamily: bold ? font.bold : font.body,
          fontSize: 14,
          fontVariant: ["tabular-nums"],
          includeFontPadding: false,
        },
        style,
      ]}
      {...props}
    />
  );
}
export function Tap({
  onPress,
  style,
  feedback,
  ...props
}: Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
  feedback?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={(e) => {
        if (feedback) void Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
      style={({ pressed }) => [style, pressed && { opacity: 0.68 }]}
      {...props}
    />
  );
}
export function IconButton({
  icon: Icon,
  label,
  active,
  activeFill,
  onPress,
  round = false,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  activeFill?: string;
  onPress: () => void;
  round?: boolean;
}) {
  const { c, s } = useTheme();

  return (
    <Tap
      accessibilityLabel={label}
      feedback
      style={[s.icon, round && { backgroundColor: c.panel }]}
      onPress={onPress}
    >
      <Icon
        size={21}
        color={active ? c.accent : c.ink}
        fill={active ? (activeFill ?? c.accent) : "transparent"}
        strokeWidth={1.8}
      />
    </Tap>
  );
}
export function Save({ m }: { m: Prediction }) {
  const t = useT(),
    { saved, save } = useSettings(),
    active = !!saved[identity(m)];
  return (
    <IconButton
      icon={Bookmark}
      label={active ? t.remove : t.save}
      active={active}
      onPress={() => save(m)}
    />
  );
}
export function Favorite({ name }: { name: string }) {
  const { c } = useTheme();
  const t = useT(),
    { favorites, star } = useSettings(),
    active = !!favorites[normalizeSearchText(name)];
  return (
    <IconButton
      icon={Star}
      activeFill={c.favoriteFill}
      label={(active ? t.remove : t.add) + " " + name}
      active={active}
      onPress={() => star(name)}
    />
  );
}
export function NavigationGradient({ header = false }: { header?: boolean }) {
  const { c } = useTheme();
  return (
    <LinearGradient
      pointerEvents="none"
      colors={c.nav}
      start={{ x: 0, y: header ? 0 : 1 }}
      end={{ x: 1, y: header ? 0.65 : 0.35 }}
      style={StyleSheet.absoluteFill}
    />
  );
}
export function Frame({
  section,
  title,
  action,
  children,
}: {
  section?: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { c, s } = useTheme();
  const { top } = useSafeAreaInsets();
  const compact = useContext(BarMotion);
  const height = useAnimatedStyle(() => ({
    height: 60 - 12 * (compact?.value ?? 0),
  }));
  const backdrop = useAnimatedStyle(() => ({
    height: top + (title ? 54 : 60 - 12 * (compact?.value ?? 0)),
  }));
  const mark = useAnimatedStyle(() => ({
    transform: [
      { rotate: (compact?.value ?? 0) * -42 + "deg" },
      { scale: 1 - 0.18 * (compact?.value ?? 0) },
    ],
  }));
  const brand = useAnimatedStyle(() => ({
    opacity: 1 - (compact?.value ?? 0),
    transform: [{ translateY: -9 * (compact?.value ?? 0) }],
  }));
  const label = useAnimatedStyle(() => ({
    opacity: compact?.value ?? 0,
    transform: [{ translateY: 9 * (1 - (compact?.value ?? 0)) }],
  }));
  const localized = useHeadingText(section);
  const t = useT();
  return (
    <SafeAreaView
      edges={
        title ? ["top", "left", "right", "bottom"] : ["top", "left", "right"]
      }
      style={s.page}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: c.line,
          },
          backdrop,
        ]}
      >
        <NavigationGradient header />
      </Animated.View>
      <View
        style={{ width: "100%", maxWidth: 820, alignSelf: "center", flex: 1 }}
      >
        {title ? (
          <View style={[s.between, { paddingHorizontal: 8, minHeight: 54 }]}>
            <IconButton
              label={t.back}
              icon={ChevronLeft}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
            />
            <Txt bold style={{ flex: 1, textAlign: "center" }}>
              {title}
            </Txt>
            <View style={{ minWidth: 44 }}>{action}</View>
          </View>
        ) : (
          <Animated.View
            style={[s.between, { paddingLeft: 18, paddingRight: 8 }, height]}
          >
            <View
              style={[s.row, s.grow, { gap: 7 }]}
              accessible
              accessibilityLabel={section ? "UMTennis, " + section : "UMTennis"}
            >
              <Animated.View style={mark}>
                <Image
                  source={require("../../assets/ball.png")}
                  style={{ width: 29, height: 29 }}
                />
              </Animated.View>
              <View style={[s.grow, { justifyContent: "center" }]}>
                <Animated.View style={brand}>
                  <Txt
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    maxFontSizeMultiplier={1.15}
                    style={{
                      fontFamily: font.italic,
                      fontSize: 27,
                      letterSpacing: -0.5,
                      paddingRight: 4,
                    }}
                  >
                    UM
                    <Txt
                      style={{
                        fontFamily: font.italic,
                        fontSize: 27,
                        color: c.accent,
                      }}
                    >
                      TENNIS
                    </Txt>
                  </Txt>
                </Animated.View>
                <Animated.View
                  style={[{ position: "absolute", left: 0, right: 0 }, label]}
                >
                  <Txt
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[s.head, { fontSize: 23, lineHeight: 28 }]}
                  >
                    {localized}
                  </Txt>
                </Animated.View>
              </View>
            </View>
            <View style={[s.row, { gap: 0 }]}>
              <IconButton
                label={t.saved}
                icon={Bookmark}
                onPress={() => router.push("/saved")}
              />
              <IconButton
                label={t.settings}
                icon={Settings2}
                onPress={() => router.push("/settings")}
              />
            </View>
          </Animated.View>
        )}
        {children}
      </View>
    </SafeAreaView>
  );
}
export function Page({
  children,
  stickyHeaderIndices,
  refresh,
  refreshing = false,
}: {
  children: ReactNode;
  refresh?: () => void;
  refreshing?: boolean;
  stickyHeaderIndices?: number[];
}) {
  const { c, s } = useTheme();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const onScroll = useTabMotion();
  return (
    <ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={32}
      stickyHeaderIndices={stickyHeaderIndices}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.content}
      refreshControl={
        refresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={c.accent}
            colors={[c.bg]}
            progressBackgroundColor={c.accent}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}
// Apply the selected app language even on devices with another system locale.
function useHeadingText(children: ReactNode) {
  const lang = useSettings((state) => state.lang);
  const localize = (value: ReactNode) =>
    lang === "tr" && typeof value === "string"
      ? value.replace(/i/g, "İ")
      : value;
  return Array.isArray(children) ? children.map(localize) : localize(children);
}
export function Heading({
  children,
  onPress,
  suffix,
}: {
  children: ReactNode;
  onPress?: () => void;
  suffix?: string;
}) {
  const { c, s } = useTheme();

  const body = (
    <>
      <Txt accessibilityRole="header" style={[s.head, s.grow]}>
        {useHeadingText(children)}
      </Txt>
      {suffix && (
        <Txt bold style={{ fontSize: 12, color: c.accent }}>
          {suffix}
        </Txt>
      )}
      {onPress && <ChevronRight color={c.accent} size={19} />}
    </>
  );
  return onPress ? (
    <Tap onPress={onPress} style={s.between}>
      {body}
    </Tap>
  ) : (
    <View style={s.between}>{body}</View>
  );
}
export function Tag({
  children,
  color,
}: {
  children: ReactNode;
  color?: string;
}) {
  const { s, c } = useTheme();

  return (
    <Txt style={[s.tag, { color: color ?? c.accent }]}>
      {useHeadingText(children)}
    </Txt>
  );
}
export function Surface({ name }: { name: string }) {
  const { s, tint } = useTheme();

  const t = useT(),
    color = tint(name);
  return (
    <View style={[s.row, { gap: 5 }]}>
      <View
        style={{
          width: 8,
          height: 8,
          backgroundColor: color,
          borderRadius: 2,
          transform: [{ skewX: "-12deg" }],
        }}
      />
      <Txt bold style={{ color, fontSize: 11 }}>
        {t.label(name)}
      </Txt>
    </View>
  );
}
export function Chips({
  wrap = false,
  options,
  value,
  onChange,
}: {
  wrap?: boolean;
  options: string[][];
  value: string | string[];
  onChange: (k: string) => void;
}) {
  const { c, s } = useTheme();

  const tabSwipe = useContext(TabSwipe);
  const selected = (k: string) =>
    Array.isArray(value)
      ? k
        ? value.includes(k)
        : value.length === 0
      : k === value;
  const buttons = options.map(([k, label]) => (
    <Tap
      feedback
      accessibilityState={{ selected: selected(k) }}
      key={k}
      onPress={() => onChange(k)}
      style={[s.center, { minHeight: 44 }]}
    >
      <View
        style={{
          borderRadius: 18,
          paddingVertical: 9,
          paddingHorizontal: wrap ? 11 : 14,
          backgroundColor: selected(k) ? c.accent : wrap ? c.bg : c.panel,
        }}
      >
        <Txt bold style={{ fontSize: 12, color: selected(k) ? c.bg : c.muted }}>
          {label}
        </Txt>
      </View>
    </Tap>
  ));
  if (wrap)
    return (
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 6 }}>
        {buttons}
      </View>
    );
  return (
    <GestureScrollView
      block={tabSwipe}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 7 }}
      keyboardShouldPersistTaps="handled"
    >
      {buttons}
    </GestureScrollView>
  );
}
export function SearchBox({
  value,
  placeholder,
  onChange,
  autoFocus,
  onClose,
}: {
  value: string;
  placeholder: string;
  onChange: (s: string) => void;
  autoFocus?: boolean;
  onClose?: () => void;
}) {
  const { c, s } = useTheme();

  const tabSwipe = useContext(TabSwipe);
  const t = useT();
  return (
    <View
      style={[
        s.row,
        {
          flex: 1,
          backgroundColor: c.panel,
          borderRadius: 13,
          minHeight: 46,
          paddingLeft: 14,
        },
      ]}
    >
      <Search size={18} color={c.muted} />
      <TextInput
        block={tabSwipe}
        autoFocus={autoFocus}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        value={value}
        autoCorrect={false}
        onChangeText={onChange}
        autoCapitalize="none"
        style={{
          flex: 1,
          color: c.ink,
          fontFamily: font.body,
          fontSize: 13,
          minHeight: 44,
        }}
        placeholderTextColor={c.muted}
        selectionColor={c.accent}
        returnKeyType="search"
      />
      {(!!value || onClose) && (
        <IconButton
          label={t.close}
          icon={X}
          onPress={onClose ?? (() => onChange(""))}
        />
      )}
    </View>
  );
}
export function Meter({
  value,
  color,
  height = 6,
}: {
  value: number;
  color?: string;
  height?: number;
}) {
  const { c } = useTheme();

  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(value, { duration: 480 });
  }, [progress, value]);
  const style = useAnimatedStyle(() => ({
    width: (Math.min(1, Math.max(0, progress.value)) * 100 +
      "%") as `${number}%`,
  }));
  return (
    <View
      style={{
        height,
        backgroundColor: c.line,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={[
          style,
          { height, backgroundColor: color ?? c.accent, borderRadius: 8 },
        ]}
      />
    </View>
  );
}
function Skeleton() {
  const { s } = useTheme();

  const a = useSharedValue(1),
    reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce)
      a.value = withRepeat(withTiming(0.45, { duration: 820 }), -1, true);
    return () => cancelAnimation(a);
  }, [a, reduce]);
  return (
    <Animated.View
      style={[{ gap: 14 }, useAnimatedStyle(() => ({ opacity: a.value }))]}
    >
      {[196, 60, 60, 60].map((h, i) => (
        <View key={i} style={[s.panel, { height: h }]} />
      ))}
    </Animated.View>
  );
}
export function Status({
  q,
}: {
  q: {
    isPending: boolean;
    isError: boolean;
    data: unknown;
    refetch: () => unknown;
  };
}) {
  const { c, s } = useTheme();

  const t = useT();
  if (q.isPending) return <Skeleton />;
  if (!q.isError) return null;
  return (
    <Tap onPress={() => q.refetch()} style={[s.row, s.panel]}>
      <WifiOff size={20} color={c.muted} />
      <Txt style={s.grow}>{q.data ? t.cache : t.match.failed}</Txt>
      <Txt bold style={{ color: c.accent, fontSize: 12 }}>
        {t.elo.retry}
      </Txt>
    </Tap>
  );
}
export const fill = StyleSheet.absoluteFill;
export function useWidth() {
  return Math.min(useWindowDimensions().width, 820) - 36;
}
