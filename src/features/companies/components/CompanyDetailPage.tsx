import photo from "@/assets/site-planning.webp";
import { useState } from "react";

import {
  ArrowLeft,
  Building2,
  CalendarCheck,
  CalendarDays,
  FileText,
  History,
  Mail,
  MapPin,
  Pencil,
  Phone,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  statusMeta,
  type Company,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  loadOffers,
} from "@/features/offers/data/offers-data";
import {
  formatScreeningDate,
  loadScreenings,
  screeningStatusMeta,
} from "@/features/screenings/data/screenings-data";
import {
  OFFERS_SETTINGS_KEY,
  defaultOffersSettings,
  loadSettings,
} from "@/features/settings/data/settings-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type DetailTab = "genel" | "taramalar" | "teklifler";

function InfoItem({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-xl bg-neutral-50 p-3 dark:bg-white/5", className)}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium">{value}</p>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-3",
        highlight
          ? "border-transparent bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
          : "border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900",
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            highlight
              ? "bg-white/20 text-white"
              : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
          )}
        >
          <Icon className="size-4" />
        </span>
        <p
          className={cn(
            "truncate text-[11px] font-medium",
            highlight
              ? "text-white/80"
              : "text-neutral-500 dark:text-neutral-400",
          )}
        >
          {label}
        </p>
      </div>
      <p className="mt-2 truncate text-base font-bold tracking-tight">
        {value}
      </p>
      {sub ? (
        <p
          className={cn(
            "mt-0.5 truncate text-[11px]",
            highlight
              ? "text-white/75"
              : "text-neutral-500 dark:text-neutral-400",
          )}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}

export function CompanyDetailPage({
  company,
  onBack,
  onEdit,
  onOffer,
  onDelete,
  onUpdate,
  onOpenScreening,
  onOpenOffer,
}: {
  company: Company;
  onBack: () => void;
  onEdit: (company: Company) => void;
  onOffer: (company: Company) => void;
  onDelete: (company: Company) => void;
  onUpdate?: (company: Company) => void;
  onOpenScreening?: (screeningId: number) => void;
  onOpenOffer?: (offerId: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("genel");
  const [screenings] = useState(loadScreenings);
  const [offers] = useState(loadOffers);
  const [offersPrefs] = useState(() =>
    loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings),
  );

  const meta = statusMeta[company.status];
  const coverage = coveragePercent(company);

  const relatedScreenings = screenings.filter(
    (screening) =>
      screening.companyId === company.id ||
      screening.companyName === company.name,
  );
  const upcomingScreenings = relatedScreenings.filter(
    (screening) =>
      screening.status === "planlandi" || screening.status === "devam",
  );
  const relatedOffers = offers.filter(
    (offer) => offer.companyName === company.name,
  );

  const openOffersValue = relatedOffers
    .filter((offer) => offer.status === "beklemede" || offer.status === "kabul")
    .reduce((sum, offer) => sum + offerTotals(offer).grandTotal, 0);
  const nextUpcoming = [...upcomingScreenings].sort((a, b) =>
    a.date.localeCompare(b.date),
  )[0];

  const timelineEvents = [
    ...relatedOffers.map((offer) => {
      const meta = offerStatusMeta[offer.status];
      return {
        key: `offer-${offer.id}`,
        date: offer.offerDate ?? offer.validUntil,
        title:
          offer.title?.trim() ||
          `${offerTypeLabels[offer.offerType ?? "ise-giris"]} Teklifi`,
        subtitle: `${offerTotals(offer).grandTotal.toLocaleString("tr-TR")} ${offersPrefs.currency}`,
        code: offer.code,
        label: meta.label,
        chipClass: meta.chipClass,
        dotClass: meta.dotClass,
        icon: FileText,
        onOpen: onOpenOffer ? () => onOpenOffer(offer.id) : undefined,
      };
    }),
    ...relatedScreenings.map((screening) => {
      const meta = screeningStatusMeta[screening.status];
      return {
        key: `screening-${screening.id}`,
        date: screening.date,
        title: screening.title,
        subtitle: `${screening.time} • ${screening.employeeCount.toLocaleString("tr-TR")} kişi`,
        code: screening.code,
        label: meta.label,
        chipClass: meta.chipClass,
        dotClass: meta.dotClass,
        icon: CalendarDays,
        onOpen: onOpenScreening
          ? () => onOpenScreening(screening.id)
          : undefined,
      };
    }),
  ]
    .filter((event) => event.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(company);
  }

  const tabs: {
    id: DetailTab;
    label: string;
    icon: typeof Building2;
    count?: number;
  }[] = [
    { id: "genel", label: "Genel Bakış", icon: Building2 },
    {
      id: "taramalar",
      label: "Taramalar",
      icon: CalendarDays,
      count: relatedScreenings.length,
    },
    {
      id: "teklifler",
      label: "Teklifler",
      icon: FileText,
      count: relatedOffers.length,
    },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col duration-500 lg:min-h-0 lg:flex-1">
      <Button
        type="button"
        variant="outline"
        onClick={onBack}
        className="mb-3 h-9 self-start rounded-xl"
      >
        <ArrowLeft />
        Firmalara Dön
      </Button>
      <div className="grid grid-cols-1 flex-1 gap-3 overflow-y-auto lg:min-h-0 lg:overflow-y-visible lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(
            cardClass,
            "min-h-0 p-4 lg:sticky lg:top-0 lg:h-full lg:overflow-y-auto",
          )}
          aria-label="Firma profili"
        >
          <div
            className="-mx-4 -mt-4 -mb-8 h-20 rounded-t-2xl bg-cover bg-center"
            style={{
              backgroundImage:
                "linear-gradient(100deg,#05091099,#2563eb33),url(" +
                photo +
                ")",
            }}
          />
          <div className="relative flex flex-col items-center text-center">
            <CompanyLogo
              name={company.name}
              logo={company.logo}
              index={company.id}
              className="size-16 rounded-2xl shadow-lg shadow-blue-600/25"
              textClassName="text-xl font-bold"
            />
            <h1 className="mt-2.5 line-clamp-2 w-full text-base font-bold leading-snug tracking-tight">
              {company.name}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {company.sector} • {company.city}
            </p>
            <span
              className={cn(
                "mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                meta.chipClass,
              )}
            >
              <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
              {meta.label}
            </span>
          </div>

          {/* Tarama kapsamı */}
          <div className="mt-3 rounded-2xl bg-neutral-50 p-3 dark:bg-white/5">
            <div className="flex items-end justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Tarama kapsamı
              </p>
              <p className="text-lg font-bold leading-none tracking-tight">
                %{coverage}
              </p>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                style={{ width: `${coverage}%` }}
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
              />
            </div>
            <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              {company.screenedEmployees.toLocaleString("tr-TR")} /{" "}
              {company.employeeCount.toLocaleString("tr-TR")} çalışan tarandı
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <InfoItem
              label="Çalışan"
              value={company.employeeCount.toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Taranan"
              value={company.screenedEmployees.toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Toplam tarama"
              value={String(company.screeningCount)}
            />
            <InfoItem label="Son tarama" value={company.lastScreening} />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-3 flex flex-col gap-2">
            <Button
              type="button"
              onClick={() => onEdit(company)}
              className="h-9 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
            >
              <Pencil />
              Düzenle
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOffer(company)}
              className="h-9 w-full rounded-xl"
            >
              <FileText />
              Teklif Ver
            </Button>
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-3 border-t border-red-200 pt-3 dark:border-red-400/20">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Tehlikeli Bölge
            </p>
            <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
              Firmayı silmek tüm kayıtlarını kaldırır. Bu işlem geri alınamaz
              (demo).
            </p>
            <button
              type="button"
              onClick={handleDelete}
              className={cn(
                "mt-2 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                confirmDelete
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
              )}
            >
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Firmayı Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-w-0 min-h-0 flex-col gap-3">
          <div
            role="tablist"
            aria-label="Firma detay sekmeleri"
            className="sticky top-0 z-10 flex shrink-0 gap-1 overflow-x-auto rounded-2xl border border-neutral-200 bg-white p-1 dark:border-white/10 dark:bg-neutral-900"
          >
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex h-9 flex-auto shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "text-neutral-600 hover:bg-blue-50 hover:text-blue-700 dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-blue-300",
                  )}
                >
                  <tab.icon className="size-4" />
                  {tab.label}
                  {tab.count !== undefined ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                      )}
                    >
                      {tab.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeTab === "genel" ? (
            <div
              role="tabpanel"
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
            >
              <div className="grid shrink-0 grid-cols-2 gap-2.5 xl:grid-cols-4">
                <MetricCard
                  icon={Wallet}
                  label="Açık Teklif Değeri"
                  value={formatMoney(openOffersValue, offersPrefs.currency)}
                  sub={`${relatedOffers.length} teklif`}
                  highlight
                />
                <MetricCard
                  icon={FileText}
                  label="Toplam Teklif"
                  value={String(relatedOffers.length)}
                  sub="kayıtlı teklif"
                />
                <MetricCard
                  icon={CalendarCheck}
                  label="Yaklaşan Tarama"
                  value={String(upcomingScreenings.length)}
                  sub={
                    nextUpcoming
                      ? formatScreeningDate(nextUpcoming.date)
                      : "planlanan yok"
                  }
                />
                <MetricCard
                  icon={CalendarDays}
                  label="Son Tarama"
                  value={company.lastScreening || "—"}
                  sub={`${company.screeningCount} tarama`}
                />
              </div>

              <div className="grid shrink-0 gap-3 xl:grid-cols-2">
                <section className={cn(cardClass, "p-4")}>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Phone className="size-4" />
                    </span>
                    İletişim Bilgileri
                  </h2>
                  <ul className="mt-3 divide-y divide-neutral-100 rounded-xl border border-neutral-200 dark:divide-white/5 dark:border-white/10">
                    <li className="flex items-center gap-3 px-3.5 py-2.5">
                      <User className="size-4 shrink-0 text-neutral-400" />
                      <span className="w-24 shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        Yetkili kişi
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {company.contactName || "—"}
                      </span>
                    </li>
                    <li className="flex items-center gap-3 px-3.5 py-2.5">
                      <Phone className="size-4 shrink-0 text-neutral-400" />
                      <span className="w-24 shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        Telefon
                      </span>
                      {company.phone ? (
                        <a
                          href={`tel:${company.phone.replace(/\s+/g, "")}`}
                          className="min-w-0 flex-1 truncate text-sm font-medium text-blue-700 transition hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-200"
                        >
                          {company.phone}
                        </a>
                      ) : (
                        <span className="flex-1 text-sm text-neutral-400">
                          —
                        </span>
                      )}
                    </li>
                    <li className="flex items-center gap-3 px-3.5 py-2.5">
                      <Mail className="size-4 shrink-0 text-neutral-400" />
                      <span className="w-24 shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        E-posta
                      </span>
                      {company.email ? (
                        <a
                          href={`mailto:${company.email}`}
                          className="min-w-0 flex-1 truncate text-sm font-medium text-blue-700 transition hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-200"
                        >
                          {company.email}
                        </a>
                      ) : (
                        <span className="flex-1 text-sm text-neutral-400">
                          —
                        </span>
                      )}
                    </li>
                    <li className="flex items-center gap-3 px-3.5 py-2.5">
                      <MapPin className="size-4 shrink-0 text-neutral-400" />
                      <span className="w-24 shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        Şehir
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {company.city || "—"}
                      </span>
                    </li>
                    <li className="flex items-center gap-3 px-3.5 py-2.5">
                      <Building2 className="size-4 shrink-0 text-neutral-400" />
                      <span className="w-24 shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                        Sektör
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {company.sector}
                      </span>
                    </li>
                  </ul>
                </section>

                <section className={cn(cardClass, "p-4")}>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <CalendarDays className="size-4" />
                    </span>
                    Yaklaşan Planlama
                    {upcomingScreenings.length > 0 ? (
                      <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        {upcomingScreenings.length} tarama
                      </span>
                    ) : null}
                  </h2>
                  {upcomingScreenings.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {upcomingScreenings.map((screening) => {
                        const screeningMeta =
                          screeningStatusMeta[screening.status];
                        return (
                          <li
                            key={screening.id}
                            onClick={
                              onOpenScreening
                                ? () => onOpenScreening(screening.id)
                                : undefined
                            }
                            title={
                              onOpenScreening ? "Tarama detayını aç" : undefined
                            }
                            className={cn(
                              "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                              onOpenScreening &&
                                "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                            )}
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                              <CalendarDays className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-medium">
                                {screening.title}
                              </span>
                              <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                {formatScreeningDate(screening.date)} •{" "}
                                {screening.time}
                                {screening.endTime
                                  ? `–${screening.endTime}`
                                  : ""}{" "}
                                •{" "}
                                {screening.employeeCount.toLocaleString(
                                  "tr-TR",
                                )}{" "}
                                kişi
                              </span>
                            </span>
                            <span
                              className={cn(
                                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                                screeningMeta.chipClass,
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  screeningMeta.dotClass,
                                )}
                              />
                              {screeningMeta.label}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                      Yaklaşan tarama planı bulunmuyor.
                    </p>
                  )}
                </section>
              </div>

              <section className={cn(cardClass, "shrink-0 p-4")}>
                <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <History className="size-4" />
                  </span>
                  Aktivite Zaman Çizelgesi
                  {timelineEvents.length > 0 ? (
                    <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      {timelineEvents.length} kayıt
                    </span>
                  ) : null}
                </h2>
                {timelineEvents.length > 0 ? (
                  <ol className="relative mt-4 space-y-3 before:absolute before:bottom-3 before:left-[17px] before:top-3 before:w-px before:bg-neutral-200 dark:before:bg-white/10">
                    {timelineEvents.map((event) => {
                      const EventIcon = event.icon;
                      return (
                        <li key={event.key} className="relative flex gap-3">
                          <span className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                            <EventIcon className="size-4" />
                          </span>
                          <button
                            type="button"
                            disabled={!event.onOpen}
                            onClick={event.onOpen}
                            title={
                              event.onOpen ? "Detayı görüntüle" : undefined
                            }
                            className={cn(
                              "min-w-0 flex-1 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:focus-visible:ring-blue-300/60",
                              event.onOpen &&
                                "hover:border-blue-600/40 dark:hover:border-blue-400/40",
                            )}
                          >
                            <span className="flex items-center gap-2">
                              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                                {event.title}
                              </span>
                              <span
                                className={cn(
                                  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                                  event.chipClass,
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    event.dotClass,
                                  )}
                                />
                                {event.label}
                              </span>
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {formatScreeningDate(event.date)} •{" "}
                              {event.subtitle}
                              {event.code ? (
                                <span className="font-mono font-semibold">
                                  {" "}
                                  • {event.code}
                                </span>
                              ) : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                    Bu firma için teklif veya tarama aktivitesi bulunmuyor.
                  </p>
                )}
              </section>

              <section
                className={cn(
                  cardClass,
                  "flex min-h-0 flex-1 shrink-0 flex-col p-4",
                )}
              >
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-semibold">Notlar</h2>
                  <span className="ml-auto text-[11px] text-neutral-500 dark:text-neutral-400">
                    Değişiklikler anında kaydedilir.
                  </span>
                </div>
                <textarea
                  aria-label="Firma notları"
                  value={company.notes ?? ""}
                  onChange={(event) =>
                    onUpdate?.({ ...company, notes: event.target.value })
                  }
                  placeholder="Firma ile ilgili notlarınızı buraya yazın..."
                  className="mt-3 min-h-24 flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-sm leading-6 text-neutral-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:focus:border-blue-400"
                />
              </section>
            </div>
          ) : null}

          {activeTab === "taramalar" ? (
            <section
              role="tabpanel"
              className={cn(
                cardClass,
                "flex min-h-0 flex-1 flex-col overflow-hidden p-4",
              )}
            >
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <CalendarDays className="size-4" />
                </span>
                Taramalar
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {relatedScreenings.length} kayıt
                </span>
              </h2>
              {relatedScreenings.length > 0 ? (
                <ul className="mt-3.5 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                  {relatedScreenings.map((screening) => {
                    const screeningMeta = screeningStatusMeta[screening.status];
                    return (
                      <li
                        key={screening.id}
                        onClick={
                          onOpenScreening
                            ? () => onOpenScreening(screening.id)
                            : undefined
                        }
                        title={
                          onOpenScreening ? "Tarama detayını aç" : undefined
                        }
                        className={cn(
                          "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                          onOpenScreening &&
                            "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                        )}
                      >
                        <span className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-blue-600/10 px-1 py-1.5 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          <span className="text-sm font-bold leading-none">
                            {screening.date.slice(8, 10)}
                          </span>
                          <span className="mt-0.5 text-[9px] font-semibold uppercase">
                            {formatScreeningDate(screening.date).split(" ")[1]}
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">
                            {screening.title}
                          </span>
                          <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                            {screening.location || "—"} • {screening.time}
                            {screening.endTime
                              ? `–${screening.endTime}`
                              : ""} • {screening.assignedTeam} •{" "}
                            {screening.employeeCount.toLocaleString("tr-TR")}{" "}
                            kişi
                          </span>
                        </span>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                            screeningMeta.chipClass,
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              screeningMeta.dotClass,
                            )}
                          />
                          {screeningMeta.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Bu firma için kayıtlı tarama bulunmuyor.
                </p>
              )}
            </section>
          ) : null}

          {activeTab === "teklifler" ? (
            <section
              role="tabpanel"
              className={cn(
                cardClass,
                "flex min-h-0 flex-1 flex-col overflow-hidden p-4",
              )}
            >
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <FileText className="size-4" />
                </span>
                Teklifler
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {relatedOffers.length} kayıt
                </span>
              </h2>
              {relatedOffers.length > 0 ? (
                <ul className="mt-3.5 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                  {relatedOffers.map((offer) => {
                    const offerMeta = offerStatusMeta[offer.status];
                    return (
                      <li
                        key={offer.id}
                        onClick={
                          onOpenOffer ? () => onOpenOffer(offer.id) : undefined
                        }
                        title={onOpenOffer ? "Teklif detayını aç" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                          onOpenOffer &&
                            "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                        )}
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          <FileText className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">
                            {offer.title?.trim() ||
                              `${offer.companyName} Teklifi`}
                          </span>
                          <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                            {offer.packageName} • Geçerlilik:{" "}
                            {formatDateTr(offer.validUntil)}
                          </span>
                        </span>
                        {offer.offerType ? (
                          <span
                            className={cn(
                              "hidden shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold lg:inline-flex",
                              offer.offerType === "ise-giris"
                                ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                                : "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
                            )}
                          >
                            {offerTypeLabels[offer.offerType]}
                          </span>
                        ) : null}
                        <span className="hidden shrink-0 text-sm font-semibold sm:block">
                          {formatMoney(
                            offerTotals(offer).grandTotal,
                            offersPrefs.currency,
                          )}
                        </span>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                            offerMeta.chipClass,
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              offerMeta.dotClass,
                            )}
                          />
                          {offerMeta.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Bu firma için kayıtlı teklif bulunmuyor.
                </p>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
