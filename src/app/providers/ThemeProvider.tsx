import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { ThemeContext } from "@/app/providers/theme-context";
import {
  APPEARANCE_STORAGE_KEY,
  loadAppearanceSettings,
  saveSettings,
  type AccentColor,
  type AppearanceSettings,
  type FontSizePreference,
  type SidebarWidthPreference,
  type ThemeMode,
} from "@/features/settings/data/settings-data";
import { readStorage, writeStorage } from "@/lib/storage";

const THEME_STORAGE_KEY = "osgbhub-theme";
const FALLBACK_FADE_MS = 600;

const fontSizePx: Record<FontSizePreference, string> = {
  s: "14px",
  m: "16px",
  l: "18px",
  xl: "20px",
};

function initialAppearance(): AppearanceSettings {
  const loaded = loadAppearanceSettings();
  if (
    readStorage(APPEARANCE_STORAGE_KEY) === null &&
    readStorage(THEME_STORAGE_KEY) !== null
  ) {
    return {
      ...loaded,
      themeMode: readStorage(THEME_STORAGE_KEY) === "light" ? "light" : "dark",
    };
  }
  return loaded;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] =
    useState<AppearanceSettings>(initialAppearance);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : true,
  );
  const transitioningRef = useRef(false);

  const isDark =
    appearance.themeMode === "system"
      ? systemDark
      : appearance.themeMode === "dark";

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event: MediaQueryListEvent) =>
      setSystemDark(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    writeStorage(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    saveSettings(APPEARANCE_STORAGE_KEY, appearance);
  }, [appearance]);

  useEffect(() => {
    document.documentElement.style.fontSize = fontSizePx[appearance.fontSize];
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [appearance.fontSize]);

  useEffect(() => {
    if (appearance.reducedMotion) {
      document.documentElement.dataset.motion = "reduced";
    } else {
      delete document.documentElement.dataset.motion;
    }
    return () => {
      delete document.documentElement.dataset.motion;
    };
  }, [appearance.reducedMotion]);

  function runWithTransition(update: () => void) {
    const prefersReduced =
      appearance.reducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || transitioningRef.current) {
      flushSync(update);
      return;
    }
    const startViewTransition = document.startViewTransition?.bind(document);
    if (!startViewTransition) {
      const root = document.documentElement;
      root.classList.add("theme-switching");
      flushSync(update);
      window.setTimeout(
        () => root.classList.remove("theme-switching"),
        FALLBACK_FADE_MS,
      );
      return;
    }
    transitioningRef.current = true;
    try {
      const transition = startViewTransition(update);
      transition.finished
        .catch(() => undefined)
        .finally(() => {
          transitioningRef.current = false;
        });
    } catch {
      transitioningRef.current = false;
      flushSync(update);
    }
  }

  function setThemeMode(mode: ThemeMode) {
    if (mode === appearance.themeMode) {
      return;
    }
    const nextResolvedDark = mode === "system" ? systemDark : mode === "dark";
    if (nextResolvedDark === isDark) {
      setAppearance((current) => ({ ...current, themeMode: mode }));
      return;
    }
    runWithTransition(() =>
      setAppearance((current) => ({ ...current, themeMode: mode })),
    );
  }

  function toggleTheme() {
    setThemeMode(isDark ? "light" : "dark");
  }

  function setFontSize(fontSize: FontSizePreference) {
    setAppearance((current) => ({ ...current, fontSize }));
  }

  function setReducedMotion(reducedMotion: boolean) {
    setAppearance((current) => ({ ...current, reducedMotion }));
  }

  function setSidebarCollapsedDefault(sidebarCollapsedDefault: boolean) {
    setAppearance((current) => ({ ...current, sidebarCollapsedDefault }));
  }

  function setSidebarWidth(sidebarWidth: SidebarWidthPreference) {
    setAppearance((current) => ({ ...current, sidebarWidth }));
  }

  function setDefaultPageSize(defaultPageSize: number | "auto") {
    setAppearance((current) => ({ ...current, defaultPageSize }));
  }

  function setAccentColor(accent: AccentColor) {
    setAppearance((current) => ({ ...current, accent }));
  }

  useEffect(() => {
    const root = document.documentElement;
    if (appearance.accent === "mavi") {
      delete root.dataset.accent;
    } else {
      root.dataset.accent = appearance.accent;
    }
    return () => {
      delete root.dataset.accent;
    };
  }, [appearance.accent]);

  const value = {
    isDark,
    themeMode: appearance.themeMode,
    setThemeMode,
    toggleTheme,
    fontSize: appearance.fontSize,
    setFontSize,
    reducedMotion: appearance.reducedMotion,
    setReducedMotion,
    sidebarCollapsedDefault: appearance.sidebarCollapsedDefault,
    setSidebarCollapsedDefault,
    sidebarWidth: appearance.sidebarWidth,
    setSidebarWidth,
    defaultPageSize: appearance.defaultPageSize,
    setDefaultPageSize,
    accentColor: appearance.accent,
    setAccentColor,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
