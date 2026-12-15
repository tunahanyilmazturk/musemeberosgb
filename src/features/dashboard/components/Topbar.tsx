import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { toast } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { BrandName } from "@/components/layout/BrandName";
import { Input } from "@/components/ui/input";
import { iconButtonClass } from "@/features/dashboard/dashboard.styles";

export function Topbar({
  activeLabel,
  onOpenMenu,
}: {
  activeLabel: string;
  onOpenMenu: () => void;
}) {
  const { isDark, toggleTheme } = useTheme();

  function handleNotifications() {
    toast.info("3 yeni bildiriminiz var", {
      description: "Denetim ve eğitim hatırlatmaları (demo).",
    });
  }

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 px-1 sm:px-2">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Menüyü aç"
        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 shadow-sm transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:shadow-none dark:hover:bg-white/10 lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <div className="min-w-0">
        <p className="text-[10px] text-neutral-400 dark:text-neutral-500">
          <BrandName className="text-[10px] font-semibold" /> / {activeLabel}
        </p>
        <p className="truncate text-sm font-semibold">{activeLabel}</p>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <div className="relative hidden w-52 md:block lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            placeholder="Ara..."
            aria-label="Panelde ara"
            className="h-9 rounded-full border-neutral-200 bg-neutral-50 pl-9 pr-12 shadow-none dark:border-white/10 dark:bg-white/5"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400 dark:border-white/10 dark:text-neutral-500">
            ⌘K
          </span>
        </div>

        <button
          type="button"
          onClick={handleNotifications}
          aria-label="Bildirimler"
          title="Bildirimler"
          className={iconButtonClass}
        >
          <Bell className="size-4" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-neutral-900" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
          title={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
          className={iconButtonClass}
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
      </div>
    </header>
  );
}
