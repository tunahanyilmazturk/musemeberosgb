import { useEffect, useMemo, useRef, useState } from "react";

import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarClock,
  ChevronRight,
  FileText,
  FlaskConical,
  Menu,
  Moon,
  Search,
  Stethoscope,
  Sun,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { BrandName } from "@/components/layout/BrandName";
import { Input } from "@/components/ui/input";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { iconButtonClass } from "@/features/dashboard/dashboard.styles";
import { loadEquipment } from "@/features/equipment/data/equipment-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import {
  formatScreeningDate,
  loadScreenings,
} from "@/features/screenings/data/screenings-data";
import { loadTeam } from "@/features/team/data/team-data";
import { loadTests } from "@/features/tests/data/tests-data";
import type {
  DetailNavigationRequest,
  DetailSection,
} from "@/lib/detail-navigation";
import { addDaysIso, formatDateTr, todayIso } from "@/lib/format";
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

type NotificationItem = {
  key: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  section: DetailSection;
  id: number;
};

const groupMeta: Record<DetailSection, { label: string; icon: LucideIcon }> = {
  companies: { label: "Firmalar", icon: Building2 },
  offers: { label: "Teklifler", icon: FileText },
  screenings: { label: "Taramalar", icon: Stethoscope },
  team: { label: "Ekip", icon: Users },
  tests: { label: "Testler", icon: FlaskConical },
  equipment: { label: "Ekipmanlar", icon: Wrench },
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
}: {
  activeLabel: string;
  onOpenMenu: () => void;
  onOpenDetail?: DetailNavigationRequest;
}) {
  const { isDark, toggleTheme } = useTheme();
  const [openPanel, setOpenPanel] = useState<"search" | "notifications" | null>(
    null,
  );
  const [query, setQuery] = useState("");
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

  const notifications: NotificationItem[] = (() => {
    const today = todayIso();
    const soonLimit = addDaysIso(today, 30);
    const items: NotificationItem[] = [];

    loadScreenings()
      .filter(
        (screening) =>
          (screening.status === "planlandi" || screening.status === "devam") &&
          screening.date < today,
      )
      .forEach((screening) =>
        items.push({
          key: `overdue-${screening.id}`,
          title: screening.title,
          subtitle: `Gecikmiş tarama • ${screening.companyName} • ${formatScreeningDate(screening.date)}`,
          icon: AlertTriangle,
          section: "screenings",
          id: screening.id,
        }),
      );

    loadEquipment()
      .filter((item) => item.nextCalibration <= soonLimit)
      .sort((a, b) => a.nextCalibration.localeCompare(b.nextCalibration))
      .forEach((item) =>
        items.push({
          key: `calibration-${item.id}`,
          title: item.name,
          subtitle:
            item.nextCalibration < today
              ? `Kalibrasyon gecikmiş (${formatDateTr(item.nextCalibration)})`
              : `Kalibrasyon yaklaşıyor (${formatDateTr(item.nextCalibration)})`,
          icon: CalendarClock,
          section: "equipment",
          id: item.id,
        }),
      );

    loadOffers()
      .filter(
        (offer) => offer.status === "beklemede" && offer.validUntil < today,
      )
      .forEach((offer) =>
        items.push({
          key: `offer-expired-${offer.id}`,
          title: offer.title?.trim() || `${offer.companyName} Teklifi`,
          subtitle: `Süresi dolmuş bekleyen teklif • ${offer.companyName}`,
          icon: FileText,
          section: "offers",
          id: offer.id,
        }),
      );

    return items;
  })();

  function openResult(section: DetailSection, id: number) {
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
              notifications.length > 0
                ? `Bildirimler (${notifications.length})`
                : "Bildirimler"
            }
            aria-expanded={openPanel === "notifications"}
            title="Bildirimler"
            className={iconButtonClass}
          >
            <Bell className="size-4" />
            {notifications.length > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-neutral-900">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            ) : null}
          </button>

          {openPanel === "notifications" ? (
            <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-80 max-w-[90vw] rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-neutral-900">
              <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
                Bildirimler ({notifications.length})
              </p>
              {notifications.length > 0 ? (
                <div className="max-h-80 overflow-y-auto overscroll-contain">
                  {notifications.slice(0, 8).map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => openResult(item.section, item.id)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-blue-600/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:bg-blue-400/10 dark:focus-visible:ring-blue-300/60"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-600/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
                          <ItemIcon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">
                            {item.title}
                          </span>
                          <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                            {item.subtitle}
                          </span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="px-3 py-4 text-xs text-neutral-500 dark:text-neutral-400">
                  Yeni bildirim yok. Gecikmiş tarama, yaklaşan kalibrasyon ve
                  süresi dolmuş teklifler burada listelenir.
                </p>
              )}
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
