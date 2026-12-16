import { useEffect, useMemo, useRef, useState } from "react";

import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  LogOut,
  Menu,
  Moon,
  Search,
  Stethoscope,
  Sun,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { BrandName } from "@/components/layout/BrandName";
import { Input } from "@/components/ui/input";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { iconButtonClass } from "@/features/dashboard/dashboard.styles";
import {
  buildNotifications,
  loadNotificationsState,
  saveNotificationsState,
  type NotificationItem,
  type NotificationsState,
} from "@/features/dashboard/data/notifications";
import { loadEquipment } from "@/features/equipment/data/equipment-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import {
  formatScreeningDate,
  loadScreenings,
} from "@/features/screenings/data/screenings-data";
import { loadNotificationSettings } from "@/features/settings/data/settings-data";
import { loadTeam } from "@/features/team/data/team-data";
import { loadTests } from "@/features/tests/data/tests-data";
import type {
  DetailNavigationRequest,
  DetailSection,
} from "@/lib/detail-navigation";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

type SearchResult = {
  key: string;
  section: DetailSection;
  id: number;
  group: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
};

const groupMeta: Record<DetailSection, { label: string; icon: LucideIcon }> = {
  companies: { label: "Firmalar", icon: Building2 },
  offers: { label: "Teklifler", icon: FileText },
  screenings: { label: "Taramalar", icon: Stethoscope },
  team: { label: "Ekip", icon: Users },
  tests: { label: "Testler", icon: FlaskConical },
  equipment: { label: "Ekipmanlar", icon: Wrench },
};

const notificationIcons: Record<NotificationItem["kind"], LucideIcon> = {
  "overdue-screening": AlertTriangle,
  "today-screening": CalendarDays,
  "calibration-overdue": AlertTriangle,
  "calibration-soon": CalendarClock,
  "offer-expired": FileText,
  "offer-waiting": Clock,
};

function includesQuery(
  query: string,
  ...fields: (string | undefined)[]
): boolean {
  return fields
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("tr-TR")
    .includes(query);
}

export function Topbar({
  activeLabel,
  onOpenMenu,
  onOpenDetail,
  onLogout,
}: {
  activeLabel: string;
  onOpenMenu: () => void;
  onOpenDetail?: DetailNavigationRequest;
  onLogout?: () => void;
}) {
  const { isDark, toggleTheme } = useTheme();
  const [openPanel, setOpenPanel] = useState<"search" | "notifications" | null>(
    null,
  );
  const [query, setQuery] = useState("");
  const [notifTab, setNotifTab] = useState<"active" | "read">("active");
  const [notifState, setNotifState] = useState<NotificationsState>(() =>
    loadNotificationsState(),
  );
  const desktopInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpenPanel("search");
        window.requestAnimationFrame(() => desktopInputRef.current?.focus());
      }
      if (event.key === "Escape") {
        setOpenPanel(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    if (!q) {
      return [];
    }
    const out: SearchResult[] = [];
    const push = (result: SearchResult) => {
      if (out.filter((entry) => entry.section === result.section).length < 5) {
        out.push(result);
      }
    };

    loadCompanies()
      .filter((company) =>
        includesQuery(q, company.name, company.sector, company.city),
      )
      .forEach((company) =>
        push({
          key: `companies-${company.id}`,
          section: "companies",
          id: company.id,
          group: groupMeta.companies.label,
          title: company.name,
          subtitle: `${company.sector} • ${company.city}`,
          icon: groupMeta.companies.icon,
        }),
      );
    loadOffers()
      .filter((offer) =>
        includesQuery(q, offer.title, offer.companyName, offer.packageName),
      )
      .forEach((offer) =>
        push({
          key: `offers-${offer.id}`,
          section: "offers",
          id: offer.id,
          group: groupMeta.offers.label,
          title: offer.title?.trim() || `${offer.companyName} Teklifi`,
          subtitle: `${offer.companyName} • ${offer.packageName}`,
          icon: groupMeta.offers.icon,
        }),
      );
    loadScreenings()
      .filter((screening) =>
        includesQuery(
          q,
          screening.title,
          screening.companyName,
          screening.location,
        ),
      )
      .forEach((screening) =>
        push({
          key: `screenings-${screening.id}`,
          section: "screenings",
          id: screening.id,
          group: groupMeta.screenings.label,
          title: screening.title,
          subtitle: `${screening.companyName} • ${formatScreeningDate(screening.date)}`,
          icon: groupMeta.screenings.icon,
        }),
      );
    loadTeam()
      .filter((member) =>
        includesQuery(q, member.name, member.role, member.branch),
      )
      .forEach((member) =>
        push({
          key: `team-${member.id}`,
          section: "team",
          id: member.id,
          group: groupMeta.team.label,
          title: member.name,
          subtitle: `${member.role} • ${member.branch}`,
          icon: groupMeta.team.icon,
        }),
      );
    loadTests()
      .filter((test) => includesQuery(q, test.name, test.category))
      .forEach((test) =>
        push({
          key: `tests-${test.id}`,
          section: "tests",
          id: test.id,
          group: groupMeta.tests.label,
          title: test.name,
          subtitle: test.category,
          icon: groupMeta.tests.icon,
        }),
      );
    loadEquipment()
      .filter((item) =>
        includesQuery(
          q,
          item.name,
          item.brandModel,
          item.category,
          item.location,
        ),
      )
      .forEach((item) =>
        push({
          key: `equipment-${item.id}`,
          section: "equipment",
          id: item.id,
          group: groupMeta.equipment.label,
          title: item.name,
          subtitle: `${item.brandModel} • ${item.category}`,
          icon: groupMeta.equipment.icon,
        }),
      );

    return out.slice(0, 15);
  }, [query]);

  const notificationPrefs = loadNotificationSettings();
  const visibleNotifications = buildNotifications({
    screenings: loadScreenings(),
    equipment: loadEquipment(),
    offers: loadOffers(),
    today: todayIso(),
  }).filter(
    (item) =>
      notificationPrefs[item.category] &&
      !notifState.dismissedKeys.includes(item.key),
  );
  const unreadNotifications = visibleNotifications.filter(
    (item) => !notifState.readKeys.includes(item.key),
  );
  const readNotifications = visibleNotifications.filter((item) =>
    notifState.readKeys.includes(item.key),
  );
  const panelNotifications =
    notifTab === "active" ? unreadNotifications : readNotifications;

  function updateNotifState(next: NotificationsState) {
    setNotifState(next);
    saveNotificationsState(next);
  }

  function markRead(key: string) {
    if (notifState.readKeys.includes(key)) {
      return;
    }
    updateNotifState({
      ...notifState,
      readKeys: [...notifState.readKeys, key],
    });
  }

  function markAllRead() {
    updateNotifState({
      ...notifState,
      readKeys: [
        ...new Set([
          ...notifState.readKeys,
          ...unreadNotifications.map((item) => item.key),
        ]),
      ],
    });
  }

  function dismissNotification(key: string) {
    updateNotifState({
      readKeys: notifState.readKeys.filter((entry) => entry !== key),
      dismissedKeys: [...notifState.dismissedKeys, key],
    });
  }

  function clearReadNotifications() {
    updateNotifState({
      readKeys: [],
      dismissedKeys: [
        ...new Set([
          ...notifState.dismissedKeys,
          ...readNotifications.map((item) => item.key),
        ]),
      ],
    });
  }

  function openResult(
    section: DetailSection,
    id: number,
    notificationKey?: string,
  ) {
    if (notificationKey) {
      markRead(notificationKey);
    }
    setOpenPanel(null);
    setQuery("");
    if (onOpenDetail) {
      onOpenDetail(section, id);
    } else {
      toast.info("Bu kayıt ilgili modülünden açılabilir.");
    }
  }

  const searchResultsContent = (
    <>
      {query.trim() === "" ? (
        <p className="px-3 py-4 text-xs text-neutral-500 dark:text-neutral-400">
          Firma, teklif, tarama, ekip üyesi, test veya ekipman arayın.{" "}
          <span className="font-semibold">Ctrl+K</span> ile hızlıca açın.
        </p>
      ) : results.length === 0 ? (
        <p className="px-3 py-4 text-xs text-neutral-500 dark:text-neutral-400">
          "{query}" için sonuç bulunamadı.
        </p>
      ) : (
        results.map((result, index) => {
          const showGroup =
            index === 0 || results[index - 1].section !== result.section;
          const ResultIcon = result.icon;
          return (
            <div key={result.key}>
              {showGroup ? (
                <p className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                  {result.group}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => openResult(result.section, result.id)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-blue-600/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:bg-blue-400/10 dark:focus-visible:ring-blue-300/60"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <ResultIcon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">
                    {result.title}
                  </span>
                  <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {result.subtitle}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
              </button>
            </div>
          );
        })
      )}
    </>
  );

  return (
    <header className="relative flex h-12 shrink-0 items-center gap-3 px-1 sm:px-2">
      {openPanel ? (
        <button
          type="button"
          aria-label="Panelleri kapat"
          onClick={() => setOpenPanel(null)}
          className="fixed inset-0 z-30 cursor-default"
        />
      ) : null}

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
          <BrandName className="text-[10px] font-semibold" />
        </p>
        <p className="max-w-40 truncate text-sm font-semibold sm:max-w-none">
          {activeLabel}
        </p>
      </div>

      <div className="relative z-40 ml-auto flex items-center gap-2.5">
        <button
          type="button"
          onClick={() =>
            setOpenPanel((current) => (current === "search" ? null : "search"))
          }
          aria-label="Ara"
          aria-expanded={openPanel === "search"}
          className={cn(iconButtonClass, "md:hidden")}
        >
          <Search className="size-4" />
        </button>

        <div className="relative hidden w-52 md:block lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            ref={desktopInputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setOpenPanel("search")}
            placeholder="Ara..."
            aria-label="Uygulamada ara"
            className="h-9 rounded-full border-neutral-200 bg-neutral-50 pl-9 pr-12 shadow-none dark:border-white/10 dark:bg-white/5"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400 dark:border-white/10 dark:text-neutral-500">
            ⌘K
          </span>
          {openPanel === "search" ? (
            <div className="absolute right-0 top-[calc(100%+8px)] z-40 max-h-80 w-80 max-w-[90vw] overflow-y-auto overscroll-contain rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
              {searchResultsContent}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenPanel((current) =>
                current === "notifications" ? null : "notifications",
              )
            }
            aria-label={
              unreadNotifications.length > 0
                ? `Bildirimler (${unreadNotifications.length} okunmamış)`
                : "Bildirimler"
            }
            aria-expanded={openPanel === "notifications"}
            title="Bildirimler"
            className={iconButtonClass}
          >
            <Bell className="size-4" />
            {unreadNotifications.length > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-neutral-900">
                {unreadNotifications.length > 9
                  ? "9+"
                  : unreadNotifications.length}
              </span>
            ) : null}
          </button>

          {openPanel === "notifications" ? (
            <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-96 max-w-[92vw] rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
              <div className="flex items-center gap-2 px-2.5 pb-1.5 pt-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                  Bildirimler
                </p>
                {unreadNotifications.length > 0 ? (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:bg-blue-400/15"
                  >
                    <CheckCheck className="size-3.5" />
                    Tümünü okundu işaretle
                  </button>
                ) : null}
              </div>

              <div
                className="mx-2.5 mb-1.5 flex gap-1 rounded-full border border-neutral-200 bg-neutral-50 p-1 dark:border-white/10 dark:bg-white/5"
                role="tablist"
                aria-label="Bildirim sekmeleri"
              >
                {[
                  {
                    id: "active" as const,
                    label: `Aktif (${unreadNotifications.length})`,
                  },
                  {
                    id: "read" as const,
                    label: `Okundu (${readNotifications.length})`,
                  },
                ].map((tab) => {
                  const isActive = notifTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setNotifTab(tab.id)}
                      className={cn(
                        "h-7 flex-1 rounded-full text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                        isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                          : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {panelNotifications.length > 0 ? (
                <div className="max-h-80 overflow-y-auto overscroll-contain">
                  {panelNotifications.slice(0, 12).map((item) => {
                    const ItemIcon = notificationIcons[item.kind];
                    return (
                      <div
                        key={item.key}
                        className="group/item flex items-center gap-1 rounded-xl pr-1 transition hover:bg-blue-600/5 dark:hover:bg-blue-400/10"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openResult(item.section, item.id, item.key)
                          }
                          title="Detayı aç"
                          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60"
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg",
                              item.severity === "danger"
                                ? "bg-red-600/10 text-red-600 dark:bg-red-400/15 dark:text-red-300"
                                : item.severity === "warning"
                                  ? "bg-amber-600/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
                                  : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                            )}
                          >
                            <ItemIcon className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "block truncate text-[13px] font-medium",
                                notifTab === "read" &&
                                  "text-neutral-500 dark:text-neutral-400",
                              )}
                            >
                              {item.title}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {item.subtitle}
                            </span>
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            dismissNotification(item.key);
                          }}
                          aria-label="Bildirimi kapat"
                          title="Kapat"
                          className="flex size-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 opacity-0 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 group-hover/item:opacity-100 dark:hover:text-red-300"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="flex items-center justify-center gap-2 px-3 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  <Check className="size-4 text-emerald-500" />
                  {notifTab === "active"
                    ? "Yeni bildirim yok."
                    : "Okunmuş bildirim yok."}
                </p>
              )}

              {notifTab === "read" && readNotifications.length > 0 ? (
                <div className="border-t border-neutral-100 px-2.5 py-2 dark:border-white/5">
                  <button
                    type="button"
                    onClick={clearReadNotifications}
                    className="text-[11px] font-semibold text-neutral-500 transition hover:text-red-600 focus-visible:outline-none dark:text-neutral-400 dark:hover:text-red-300"
                  >
                    Okunanları temizle
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
          title={isDark ? "Aydınlık moda geç" : "Karanlık moda geç"}
          className={iconButtonClass}
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>

        {onLogout ? (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Çıkış yap"
            title="Çıkış yap"
            className={cn(
              iconButtonClass,
              "hover:border-red-300 hover:text-red-600 dark:hover:border-red-400/40 dark:hover:text-red-300",
            )}
          >
            <LogOut className="size-4" />
          </button>
        ) : null}
      </div>

      {openPanel === "search" ? (
        <div className="absolute inset-x-3 top-[calc(100%+8px)] z-40 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl md:hidden dark:border-white/10 dark:bg-neutral-900">
          <div className="relative px-1.5 pb-1.5 pt-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
            <Input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Firma, tarama, test ara..."
              aria-label="Uygulamada ara"
              className="h-9 rounded-full pl-9"
            />
          </div>
          <div className="max-h-72 overflow-y-auto overscroll-contain">
            {searchResultsContent}
          </div>
        </div>
      ) : null}
    </header>
  );
}
