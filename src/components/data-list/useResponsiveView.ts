import { useState, useSyncExternalStore } from "react";
import type { ViewMode } from "./ViewToggle";
import { readStorage, writeStorage } from "@/lib/storage";

function compact() {
  return window.matchMedia?.("(max-width: 1023px)").matches ?? false;
}
function subscribe(listener: () => void) {
  const query = window.matchMedia?.("(max-width: 1023px)");
  query?.addEventListener?.("change", listener);
  return () => query?.removeEventListener?.("change", listener);
}
export function useResponsiveView(
  key: string,
  desktop?: { initial: ViewMode; save: (mode: ViewMode) => void },
) {
  const mobile = useSyncExternalStore(subscribe, compact);
  const [views, setViews] = useState<Record<string, ViewMode>>(() => ({
    [key]: desktop?.initial ?? (readStorage(key) === "grid" ? "grid" : "list"),
    [key + "-mobile"]:
      readStorage(key + "-mobile") === "list" ? "list" : "grid",
  }));
  const current = mobile ? key + "-mobile" : key;
  const view = views[current] ?? (mobile ? "grid" : "list");
  return [
    view,
    (mode: ViewMode) => {
      setViews((prev) => ({ ...prev, [current]: mode }));
      if (!mobile && desktop) desktop.save(mode);
      else writeStorage(current, mode);
    },
  ] as const;
}
