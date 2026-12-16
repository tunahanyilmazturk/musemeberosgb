import { LogOut, ShieldCheck, X } from "lucide-react";

import { BrandName } from "@/components/layout/BrandName";
import {
  getLiveSectionBadges,
  sections,
} from "@/features/dashboard/data/dashboard-data";
import { loadTeam } from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

const groupHeadings: Record<string, string> = {
  overview: "Genel",
  companies: "Yönetim",
  settings: "Sistem",
};

export function Sidebar({
  activeSection,
  onNavigate,
  username,
  onLogout,
  onClose,
  collapsed = false,
  allowedSectionIds,
}: {
  activeSection: string;
  onNavigate: (id: string) => void;
  username: string;
  onLogout: () => void;
  onClose?: () => void;
  collapsed?: boolean;
  allowedSectionIds?: string[] | null;
}) {
  const visibleSections = allowedSectionIds
    ? sections.filter((section) => allowedSectionIds.includes(section.id))
    : sections;
  const liveBadges = getLiveSectionBadges();
  const currentMember =
    username !== "demo"
      ? loadTeam().find((member) => member.name === username)
      : undefined;
  const userSubtitle =
    username === "demo" ? "Demo Hesap" : (currentMember?.role ?? "Ekip Üyesi");
  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center gap-3 py-4",
          collapsed ? "justify-center px-2" : "px-4",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-600/30",
            collapsed ? "size-10 rounded-2xl" : "size-9 rounded-xl",
          )}
        >
          <ShieldCheck
            className={collapsed ? "size-6 text-white" : "size-5 text-white"}
          />
        </div>
        {!collapsed ? (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate leading-tight">
                <BrandName className="text-[15px] leading-tight" />
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Yönetim Paneli
              </p>
            </div>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Menüyü kapat"
                className="flex size-9 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
              >
                <X className="size-5" />
              </button>
            ) : null}
          </>
        ) : null}
      </div>

      <nav
        className={cn(
          "flex-1 px-2.5 py-2",
          collapsed ? "overflow-visible" : "overflow-y-auto",
        )}
        aria-label="Panel menüsü"
      >
        <div
          className={cn(
            collapsed ? "flex flex-col items-center gap-1.5" : "space-y-1",
          )}
        >
          {visibleSections.map((section) => {
            const isActive = section.id === activeSection;
            const badge = liveBadges[section.id] ?? section.badge;
            const groupHeading = groupHeadings[section.id];
            return (
              <div key={section.id}>
                {!collapsed && groupHeading ? (
                  <p className="px-2.5 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
                    {groupHeading}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => onNavigate(section.id)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={collapsed ? section.label : undefined}
                  className={cn(
                    "group relative flex items-center justify-center text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    collapsed
                      ? "size-11 rounded-2xl hover:scale-105"
                      : "w-full gap-2.5 rounded-xl px-2.5 py-2 text-left",
                    isActive
                      ? cn(
                          "bg-blue-600 text-white shadow-lg shadow-blue-600/25",
                          collapsed && "scale-110",
                        )
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white",
                  )}
                >
                  {!collapsed && isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-white/70"
                    />
                  ) : null}
                  <section.icon
                    className={cn(
                      "shrink-0",
                      collapsed ? "size-5" : "size-[18px]",
                    )}
                  />
                  {collapsed ? (
                    <span className="sr-only">{section.label}</span>
                  ) : (
                    <span className="flex-1 text-left">{section.label}</span>
                  )}

                  {badge ? (
                    collapsed ? (
                      badge.length <= 2 ? (
                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:bg-indigo-500 dark:ring-neutral-900">
                          {badge}
                        </span>
                      ) : (
                        <span className="absolute right-2 top-2 size-2 rounded-full bg-indigo-500 ring-2 ring-white dark:ring-neutral-900" />
                      )
                    ) : (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                        )}
                      >
                        {badge}
                      </span>
                    )
                  ) : null}

                  {collapsed && isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-blue-600 dark:bg-blue-400"
                    />
                  ) : null}

                  {collapsed ? (
                    <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-white dark:text-neutral-900">
                      {section.label}
                    </span>
                  ) : null}
                </button>
              </div>
            );
          })}
        </div>
      </nav>

      <div
        className={cn(
          "border-t border-neutral-200 dark:border-white/10",
          collapsed
            ? "flex flex-col items-center gap-2.5 p-2.5"
            : "space-y-2.5 p-3",
        )}
      >
        {collapsed ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              aria-label="Profil ayarları"
              title="Profil ayarları"
              className="group relative flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-bold text-white transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60"
            >
              {username.slice(0, 2).toUpperCase()}
              <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-white dark:text-neutral-900">
                Profil Ayarları
              </span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Çıkış yap"
              className="group relative flex size-10 shrink-0 items-center justify-center rounded-2xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <LogOut className="size-[18px]" />
              <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-white dark:text-neutral-900">
                Çıkış yap
              </span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5 px-1">
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              title="Profil ayarlarına git"
              className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 -m-1 text-left transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:bg-white/5 dark:focus-visible:ring-blue-300/60"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-bold text-white">
                {username.slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                  {username}
                </span>
                <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                  {userSubtitle}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Çıkış yap"
              title="Çıkış yap"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
