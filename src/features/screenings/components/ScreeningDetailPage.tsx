import { useState } from "react";

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  NotebookPen,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  formatScreeningDate,
  screeningStatusMeta,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

type DetailTab = "genel" | "firma";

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

export function ScreeningDetailPage({
  screening,
  onBack,
  onEdit,
  onComplete,
  onDelete,
}: {
  screening: Screening;
  onBack: () => void;
  onEdit: (screening: Screening) => void;
  onComplete: (screening: Screening) => void;
  onDelete: (screening: Screening) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("genel");
  const [companies] = useState(loadCompanies);

  const meta = screeningStatusMeta[screening.status];
  const canComplete =
    screening.status === "planlandi" || screening.status === "devam";
  const company =
    companies.find((entry) => entry.id === screening.companyId) ??
    companies.find((entry) => entry.name === screening.companyName);
  const coverage = company ? coveragePercent(company) : 0;

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(screening);
  }

  const tabs: { id: DetailTab; label: string; icon: typeof NotebookPen }[] = [
    { id: "genel", label: "Genel Bakış", icon: NotebookPen },
    { id: "firma", label: "Firma Bilgileri", icon: Building2 },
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
          <span className="hidden sm:inline">Taramalara Dön</span>
        </Button>
      </div>

      <div className="grid flex-1 gap-4 overflow-y-auto lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "h-fit p-5 lg:sticky lg:top-0")}
          aria-label="Tarama profili"
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
              <CalendarDays className="size-10" />
            </span>
            <h1 className="mt-3.5 w-full truncate text-lg font-bold tracking-tight">
              {screening.title}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {screening.companyName}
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

          {/* Planlanan tarih */}
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Planlanan tarih
            </p>
            <p className="mt-1.5 text-lg font-bold leading-tight tracking-tight">
              {formatScreeningDate(screening.date)}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Saat {screening.time} • {screening.durationMinutes} dk
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoItem
              label="Çalışan"
              value={screening.employeeCount.toLocaleString("tr-TR")}
            />
            <InfoItem label="Süre" value={`${screening.durationMinutes} dk`} />
            <InfoItem
              label="Tarih"
              value={formatScreeningDate(screening.date)}
            />
            <InfoItem label="Saat" value={screening.time} />
            <InfoItem
              label="Konum"
              value={screening.location || "—"}
              className="col-span-2"
            />
            <InfoItem
              label="Atanan ekip"
              value={screening.assignedTeam || "—"}
              className="col-span-2"
            />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-5 flex flex-col gap-2.5">
            {canComplete ? (
              <Button
                type="button"
                onClick={() => onComplete(screening)}
                className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
              >
                <Check />
                Taramayı Tamamla
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => onEdit(screening)}
              className="h-10 w-full rounded-xl"
            >
              <Pencil />
              Düzenle
            </Button>
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-5 border-t border-red-200 pt-4 dark:border-red-400/20">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Tehlikeli Bölge
            </p>
            <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
              Taramayı silmek bu kaydı kaldırır. Bu işlem geri alınamaz (demo).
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
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Taramayı Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-h-0 flex-col gap-4">
          <div
            role="tablist"
            aria-label="Tarama detay sekmeleri"
            className="flex shrink-0 gap-1.5 overflow-x-auto"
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
                </button>
              );
            })}
          </div>

          {activeTab === "genel" ? (
            <div role="tabpanel" className="flex flex-col gap-4">
              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Tarama Bilgileri</h2>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Tarih"
                    value={formatScreeningDate(screening.date)}
                  />
                  <InfoItem label="Saat" value={screening.time} />
                  <InfoItem
                    label="Konum"
                    value={screening.location || "—"}
                    className="sm:col-span-2"
                  />
                  <InfoItem
                    label="Çalışan sayısı"
                    value={screening.employeeCount.toLocaleString("tr-TR")}
                  />
                  <InfoItem
                    label="Süre"
                    value={`${screening.durationMinutes} dk`}
                  />
                  <InfoItem
                    label="Atanan ekip"
                    value={screening.assignedTeam || "—"}
                    className="sm:col-span-2"
                  />
                </div>
              </section>

              {screening.tests && screening.tests.length > 0 ? (
                <section className={cn(cardClass, "p-4 sm:p-5")}>
                  <h2 className="text-[15px] font-semibold">
                    Testler ({screening.tests.length})
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {screening.testItems && screening.testItems.length > 0
                      ? screening.testItems.map((item) => (
                          <span
                            key={item.name}
                            className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                          >
                            {item.name} • {item.qty.toLocaleString("tr-TR")}{" "}
                            adet
                          </span>
                        ))
                      : screening.tests.map((testName) => (
                          <span
                            key={testName}
                            className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                          >
                            {testName}
                          </span>
                        ))}
                  </div>
                </section>
              ) : null}

              {screening.teamMembers && screening.teamMembers.length > 0 ? (
                <section className={cn(cardClass, "p-4 sm:p-5")}>
                  <h2 className="text-[15px] font-semibold">
                    Ekip Üyeleri ({screening.teamMembers.length})
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {screening.teamMembers.map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              {screening.equipmentNames &&
              screening.equipmentNames.length > 0 ? (
                <section className={cn(cardClass, "p-4 sm:p-5")}>
                  <h2 className="text-[15px] font-semibold">
                    Ekipmanlar ({screening.equipmentNames.length})
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {screening.equipmentNames.map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Notlar</h2>
                {screening.notes ? (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                    {screening.notes}
                  </p>
                ) : (
                  <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                    Bu tarama için not bulunmuyor.
                  </p>
                )}
              </section>
            </div>
          ) : null}

          {activeTab === "firma" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
              {company ? (
                <div className="mt-3.5 flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <CompanyLogo
                      name={company.name}
                      logo={company.logo}
                      index={company.id}
                      className="size-11 rounded-2xl shadow-lg shadow-blue-600/20"
                      textClassName="text-sm font-bold"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold">
                        {company.name}
                      </p>
                      <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {company.sector} • {company.city}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span>Tarama kapsamı</span>
                      <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                        %{coverage}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                      <div
                        style={{ width: `${coverage}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InfoItem
                      label="Yetkili kişi"
                      value={company.contactName || "—"}
                    />
                    <InfoItem label="Telefon" value={company.phone || "—"} />
                    <InfoItem
                      label="Çalışan"
                      value={company.employeeCount.toLocaleString("tr-TR")}
                    />
                    <InfoItem
                      label="Taranan çalışan"
                      value={company.screenedEmployees.toLocaleString("tr-TR")}
                    />
                    <InfoItem
                      label="Toplam tarama"
                      value={String(company.screeningCount)}
                    />
                    <InfoItem
                      label="Son tarama"
                      value={company.lastScreening}
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Bu taramaya ait firma kaydı bulunamadı.
                </p>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
