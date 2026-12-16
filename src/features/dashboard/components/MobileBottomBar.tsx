import { Menu } from "lucide-react";

import {
  getLiveSectionBadges,
  sections,
} from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

const barSectionIds = ["overview", "screenings", "calendar", "offers"] as const;

export function MobileBottomBar({
  activeSection,
  onNavigate,
  onOpenMenu,
  allowedSectionIds,
}: {
  activeSection: string;
  onNavigate: (id: string) => void;
  onOpenMenu: () => void;
  allowedSectionIds?: string[] | null;
}) {
  const liveBadges = getLiveSectionBadges();
  const items = barSectionIds
    .filter((id) => !allowedSectionIds || allowedSectionIds.includes(id))
    .map((id) => sections.find((section) => section.id === id))
    .filter((section) => section !== undefined);

  return (
    <nav
      aria-label="Mobil alt navigasyon"
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
    >
      <div className="px-3 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="flex items-center gap-1 rounded-[28px] border border-neutral-200/80 bg-white/85 p-1.5 shadow-2xl shadow-neutral-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/85">
          {items.map((section) => {
            const isActive = activeSection === section.id;
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onNavigate(section.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  isActive
                    ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                    : "text-neutral-500 hover:text-blue-700 dark:text-neutral-400 dark:hover:text-blue-300",
                )}
              >
                <span className="relative">
                  <Icon className="size-5" />
                  {(liveBadges[section.id] ?? section.badge) ? (
                    <span
                      className={cn(
                        "absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-bold leading-none",
                        isActive
                          ? "bg-white text-blue-700"
                          : "bg-blue-600 text-white",
                      )}
                    >
                      {liveBadges[section.id] ?? section.badge}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{section.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Tüm menüyü aç"
            className="flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-[10px] font-semibold text-neutral-500 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
          >
            <Menu className="size-5" />
            <span className="max-w-full truncate">Diğer</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
