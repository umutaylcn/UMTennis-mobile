import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { normalizeSearchText } from "../data/search";
import { identity } from "../utils/tennis";
import type { Mode } from "../theme/colors";
import type { Prediction } from "../schemas";
export const languages = {
  en: "English",
  tr: "Türkçe",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
};
export type Lang = keyof typeof languages;
const language =
  getLocales()
    .map((v) => v.languageCode)
    .find((v): v is Lang => !!v && Object.hasOwn(languages, v)) ?? "en";
interface Settings {
  mode: Mode;
  lang: Lang;
  zone: string;
  favorites: Record<string, string>;
  saved: Record<string, Prediction>;
  set: (update: Partial<Pick<Settings, "lang" | "zone" | "mode">>) => void;
  star: (name: string) => void;
  save: (m: Prediction) => void;
}
function toggle<T>(dict: Record<string, T>, key: string, v: T) {
  const next = { ...dict };
  if (Object.hasOwn(next, key)) delete next[key];
  else next[key] = v;
  return next;
}
export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      lang: language,
      mode: "system",
      zone: "local",
      favorites: {},
      saved: {},
      set,
      star: (name) =>
        set((s) => ({
          favorites: toggle(s.favorites, normalizeSearchText(name), name),
        })),
      save: (m) => set((s) => ({ saved: toggle(s.saved, identity(m), m) })),
    }),
    {
      name: "umtennis-prefs-1",
      skipHydration: true,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const preferencesReady = Promise.resolve(
  useSettings.persist.rehydrate(),
);
