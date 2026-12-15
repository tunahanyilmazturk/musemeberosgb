import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { ThemeContext } from "@/app/providers/theme-context";
import { readStorage, writeStorage } from "@/lib/storage";

const THEME_STORAGE_KEY = "osgbhub-theme";
const FALLBACK_FADE_MS = 600;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(
    () => readStorage(THEME_STORAGE_KEY) !== "light",
  );
  const transitioningRef = useRef(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    writeStorage(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  }, [isDark]);

  function applyToggle() {
    flushSync(() => setIsDark((current) => !current));
  }

  function toggleWithFade() {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    applyToggle();
    window.setTimeout(
      () => root.classList.remove("theme-switching"),
      FALLBACK_FADE_MS,
    );
  }

  function toggleTheme() {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion || transitioningRef.current) {
      applyToggle();
      return;
    }

    const startViewTransition = document.startViewTransition?.bind(document);
    if (!startViewTransition) {
      toggleWithFade();
      return;
    }

    transitioningRef.current = true;
    try {
      const transition = startViewTransition(applyToggle);
      transition.finished
        .catch(() => undefined)
        .finally(() => {
          transitioningRef.current = false;
        });
    } catch {
      transitioningRef.current = false;
      applyToggle();
    }
  }

  const value = { isDark, toggleTheme };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
