import { Check, Moon, Sun } from "lucide-react";

import { useTheme } from "@/app/providers/theme-context";
import { cn } from "@/lib/utils";

function ThemePreview({ dark }: { dark: boolean }) {
  const barClass = dark ? "bg-white/15" : "bg-neutral-200";
  const trackClass = dark
    ? "border-white/10 bg-neutral-900"
    : "border-neutral-200 bg-white";
  const railClass = dark
    ? "border-white/10 bg-white/5"
    : "border-neutral-200 bg-neutral-100";

  return (
    <div
      aria-hidden="true"
      className={cn("flex h-24 overflow-hidden rounded-xl border", trackClass)}
    >
      <div className={cn("w-1/3 border-r p-2", railClass)}>
        <div className="size-4 rounded-md bg-gradient-to-br from-blue-600 to-indigo-700" />
        <div className="mt-2.5 h-2 w-4/5 rounded-full bg-blue-600" />
        <div className={cn("mt-1.5 h-2 w-3/5 rounded-full", barClass)} />
        <div className={cn("mt-1.5 h-2 w-2/3 rounded-full", barClass)} />
      </div>
      <div className="flex-1 space-y-1.5 p-2">
        <div className={cn("h-2 w-1/2 rounded-full", barClass)} />
        <div className="flex gap-1.5">
          <div className={cn("h-6 flex-1 rounded-md", barClass)} />
          <div className={cn("h-6 flex-1 rounded-md", barClass)} />
          <div className="h-6 flex-1 rounded-md bg-gradient-to-r from-blue-600 to-indigo-500" />
        </div>
        <div className={cn("h-8 rounded-md", barClass)} />
      </div>
    </div>
  );
}

export function AppearanceSettings() {
  const { isDark, toggleTheme } = useTheme();

  function selectTheme(dark: boolean) {
    if (dark !== isDark) {
      toggleTheme();
    }
  }

  const options = [
    { dark: false, label: "Aydınlık", icon: Sun },
    { dark: true, label: "Koyu", icon: Moon },
  ];

  return (
    <div>
      <h2 className="text-lg font-semibold">Görünüm</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Uygulamanın tema tercihini seçin. Seçim anında uygulanır ve bu cihazda
        saklanır.
      </p>

      <div className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
        {options.map((option) => {
          const isActive = option.dark === isDark;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => selectTheme(option.dark)}
              aria-pressed={isActive}
              className={cn(
                "rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                isActive
                  ? "border-blue-600 ring-2 ring-blue-600/25 dark:border-blue-400 dark:ring-blue-400/25"
                  : "border-neutral-200 hover:border-neutral-300 dark:border-white/10 dark:hover:border-white/20",
              )}
            >
              <ThemePreview dark={option.dark} />
              <span className="mt-3 flex items-center gap-2">
                <option.icon className="size-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium">{option.label}</span>
                {isActive ? (
                  <Check className="ml-auto size-4 text-blue-600 dark:text-blue-400" />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Tema tercihiniz giriş sayfasında da geçerlidir ve sayfayı yenileseniz
        bile korunur.
      </p>
    </div>
  );
}
