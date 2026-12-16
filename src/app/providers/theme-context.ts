import { createContext, useContext } from "react";

import type {
  AccentColor,
  FontSizePreference,
  SidebarWidthPreference,
  ThemeMode,
} from "@/features/settings/data/settings-data";

export type ThemeContextValue = {
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  fontSize: FontSizePreference;
  setFontSize: (size: FontSizePreference) => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
  sidebarCollapsedDefault: boolean;
  setSidebarCollapsedDefault: (collapsed: boolean) => void;
  sidebarWidth: SidebarWidthPreference;
  setSidebarWidth: (width: SidebarWidthPreference) => void;
  defaultPageSize: number | "auto";
  setDefaultPageSize: (size: number | "auto") => void;
  accentColor: AccentColor;
  setAccentColor: (accent: AccentColor) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme, ThemeProvider içinde kullanılmalıdır.");
  }
  return context;
}
