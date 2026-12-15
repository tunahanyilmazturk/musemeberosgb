import { useState } from "react";

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  FileText,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  companyAvatarGradients,
  companyInitials,
  coveragePercent,
  statusMeta,
  type Company,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  offerStatusMeta,
  offerTotals,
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

const fallbackUpcomingItems = ["Genel sağlık taraması", "İşitme testi"];

export function CompanyDetailPage({
  company,
  onBack,
  onEdit,
  onOffer,
  onDelete,
}: {
  company: Company;
  onBack: () => void;
  onEdit: (company: Company) => void;
  onOffer: (company: Company) => void;
  onDelete: (company: Company) => void;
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

  const planLabel =
    company.status === "pasif"
      ? "Beklemede"
      : company.status === "teklif"
        ? "Teklif bekleniyor"
        : "Planlandı";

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
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      {/* Geri düğmesi */}
      <div className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 rounded-xl"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Firmalara Dön</span>
        </Button>
      </div>

      <div className="grid flex-1 gap-4 overflow-y-auto [scrollbar-width:none] lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "h-fit p-5 lg:sticky lg:top-0")}
          aria-label="Firma profili"
        >
          <div className="flex flex-col items-center text-center">
            <span
              className={cn(
                "flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br text-2xl font-bold text-white shadow-lg shadow-blue-600/25",
                companyAvatarGradients[
                  company.id % companyAvatarGradients.length
                ],
              )}
            >
              {companyInitials(company.name)}
            </span>
            <h1 className="mt-3.5 w-full truncate text-lg font-bold tracking-tight">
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
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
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
          <div className="mt-3 grid grid-cols-2 gap-2.5">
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
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => onEdit(company)}
              className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
            >
              <Pencil />
              Düzenle
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOffer(company)}
              className="h-10 w-full rounded-xl"
            >
              <FileText />
              Teklif Ver
            </Button>
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-5 border-t border-red-200 pt-4 dark:border-red-400/20">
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
                "mt-3 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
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
        <div className="flex min-h-0 flex-col gap-4">
          <div
            role="tablist"
            aria-label="Firma detay sekmeleri"
            className="flex shrink-0 gap-1.5 overflow-x-auto [scrollbar-width:none]"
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
                    "flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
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
            <div role="tabpanel" className="flex flex-col gap-4">
              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">
                  İletişim Bilgileri
                </h2>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Yetkili kişi"
                    value={company.contactName || "—"}
                  />
                  <InfoItem label="Telefon" value={company.phone || "—"} />
                  <InfoItem
                    label="E-posta"
                    value={company.email || "—"}
                    className="sm:col-span-2"
                  />
                  <InfoItem label="Şehir" value={company.city || "—"} />
                  <InfoItem label="Sektör" value={company.sector} />
                </div>
              </section>

              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Yaklaşan Planlama</h2>
                <ul className="mt-3 space-y-2">
                  {upcomingScreenings.length > 0
                    ? upcomingScreenings.map((screening) => (
                        <li
                          key={screening.id}
                          className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10"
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
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                            {planLabel}
                          </span>
                        </li>
                      ))
                    : fallbackUpcomingItems.map((title) => (
                        <li
                          key={title}
                          className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                            <CalendarDays className="size-4" />
                          </span>
                          <span className="flex-1 truncate text-[13px] font-medium">
                            {title}
                          </span>
                          <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                            {planLabel}
                          </span>
                        </li>
                      ))}
                </ul>
              </section>

              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Notlar</h2>
                {company.notes ? (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                    {company.notes}
                  </p>
                ) : (
                  <p className="mt-2.5 text-sm text-neutral-400 dark:text-neutral-500">
                    Bu firma için not bulunmuyor.
                  </p>
                )}
              </section>
            </div>
          ) : null}

          {activeTab === "taramalar" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">
                Taramalar ({relatedScreenings.length})
              </h2>
              {relatedScreenings.length > 0 ? (
                <ul className="mt-3.5 space-y-2">
                  {relatedScreenings.map((screening) => {
                    const screeningMeta = screeningStatusMeta[screening.status];
                    return (
                      <li
                        key={screening.id}
                        className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10"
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
                            {screening.location || "—"}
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
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">
                Teklifler ({relatedOffers.length})
              </h2>
              {relatedOffers.length > 0 ? (
                <ul className="mt-3.5 space-y-2">
                  {relatedOffers.map((offer) => {
                    const offerMeta = offerStatusMeta[offer.status];
                    return (
                      <li
                        key={offer.id}
                        className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          <FileText className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">
                            {offer.packageName}
                          </span>
                          <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                            Geçerlilik: {formatDateTr(offer.validUntil)}
                          </span>
                        </span>
                        <span className="hidden shrink-0 text-sm font-semibold sm:block">
                          {formatMoney(
                            offerTotals(offer).grandTotal,
                            offersPrefs.currency,
                          )}
                        </span>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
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
