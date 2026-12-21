import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { focusManager, QueryClient, useQuery } from "@tanstack/react-query";
import { File, Paths } from "expo-file-system";
import { previousSchema, upcomingSchema } from "../schemas";
import { archiveFeed } from "./eloArchive";
import type { z } from "zod";
import { previewSchedule } from "./previewSchedule";
export const demoSchedule = !!previewSchedule;
export const origin = "https://prediction.umtennis.workers.dev";
export const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 300000, gcTime: 1800000 } },
});
const resources = {
  upcoming: upcomingSchema,
  previous: previousSchema,
  "elo-archive": archiveFeed,
};
type Key = keyof typeof resources;
type Data<K extends Key> = z.output<(typeof resources)[K]>;
const cachedFile = (key: Key) =>
  new File(Paths.document, "tennis-v1-" + key + ".json");
function read<K extends Key>(key: K): Data<K> | undefined {
  try {
    const file = cachedFile(key);
    if (file.exists)
      return resources[key].parse(JSON.parse(file.textSync())) as Data<K>;
  } catch {}
}
async function load<K extends Key>(
  key: K,
  signal: AbortSignal,
): Promise<Data<K>> {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, 12000);
  signal.addEventListener("abort", stop);
  try {
    const response = await fetch(origin + "/data/" + key + ".json", {
      headers: { "Cache-Control": "no-cache" },
      signal: controller.signal,
    });
    if (!response.ok) throw Error("HTTP " + response.status);
    const raw = await response.text();
    const data = resources[key].parse(JSON.parse(raw)) as Data<K>;
    if (signal.aborted) throw Error("cancelled");
    try {
      const temp = new File(Paths.document, "pending-" + key + ".json");
      await temp.write(raw);
      await temp.move(cachedFile(key), { overwrite: true });
    } catch {
      /* keep usable network data when storage is full */
    }
    return data;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}
export function useFeed<K extends Key>(key: K, enabled = true) {
  const preview = key === "upcoming" ? previewSchedule : undefined;
  const sample = preview ? () => preview(Date.now()) as Data<K> : undefined;
  return useQuery<Data<K>>({
    queryKey: [preview ? "demo-upcoming" : key],
    enabled,
    queryFn: sample ?? (({ signal }) => load(key, signal)),
    initialData: sample ?? (() => (enabled ? read(key) : undefined)),
    initialDataUpdatedAt: 0,
    staleTime: key === "upcoming" ? 0 : 300000,
    refetchInterval: key === "upcoming" ? 60000 : false,
    refetchOnWindowFocus: "always",
  });
}
export function useClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 60000);
    const sub = AppState.addEventListener("change", (state) => {
      focusManager.setFocused(state === "active");
      if (state === "active") tick();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}
