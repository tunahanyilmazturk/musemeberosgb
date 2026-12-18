import photo from "@/assets/mobile-clinic.webp";
import { useState } from "react";

import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  NotebookPen,
  Pencil,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  daysUntilCalibration,
  equipmentStatusMeta,
  formatCalibrationDate,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import {
  formatScreeningDate,
  loadScreenings,
  screeningStatusMeta,
} from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

type DetailTab = "cihaz" | "kalibrasyon";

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

export function EquipmentDetailPage({
  equipment,
  reminderDays,
  onBack,
  onEdit,
  onDelete,
  onOpenScreening,
  onMarkMaintained,
}: {
  equipment: Equipment;
  reminderDays: number;
  onBack: () => void;
  onEdit: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
  onOpenScreening?: (screeningId: number) => void;
  onMarkMaintained?: (equipment: Equipment) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [screenings] = useState(loadScreenings);
  const relatedScreenings = screenings.filter(
    (screening) =>
      (screening.equipmentIds ?? []).includes(equipment.id) ||
      (screening.equipmentNames ?? []).includes(equipment.name),
  );
  const [activeTab, setActiveTab] = useState<DetailTab>("cihaz");
  const meta = equipmentStatusMeta[equipment.status];
  const daysLeft = daysUntilCalibration(equipment);
  const isSoon = daysLeft >= 0 && daysLeft <= reminderDays;
  const daysLeftText =
    daysLeft < 0
      ? `${Math.abs(daysLeft)} gün geçti`
      : daysLeft === 0
        ? "Bugün"
        : `${daysLeft} gün kaldı`;

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(equipment);
  }

  const tabs: { id: DetailTab; label: string; icon: typeof NotebookPen }[] = [
    { id: "cihaz", label: "Cihaz Bilgileri", icon: NotebookPen },
    { id: "kalibrasyon", label: "Kalibrasyon", icon: CalendarClock },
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
          <span className="hidden sm:inline">Ekipmanlara Dön</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 flex-1 gap-3 lg:min-h-0 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "min-h-0 p-4 lg:overflow-y-auto")}
          aria-label="Ekipman profili"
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
            <span className="flex size-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
              <Wrench className="size-8" />
            </span>
            <h1 className="mt-3.5 w-full truncate text-lg font-bold tracking-tight">
              {equipment.name}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {equipment.brandModel} • {equipment.serialNo}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  meta.chipClass,
                )}
              >
                <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
                {meta.label}
              </span>
              {daysLeft < 0 ? (
                <span className="rounded-full bg-red-500/10 px-2 py-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
                  {-daysLeft} gün gecikti
                </span>
              ) : isSoon ? (
                <span className="inline-flex rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                  Kalibrasyon {daysLeft === 0 ? "bugün" : "yaklaşıyor"}
                </span>
              ) : null}
            </div>
          </div>

          {/* Kalibrasyon özeti */}
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Kalibrasyona kalan süre
            </p>
            <p className="mt-1.5 text-xl font-bold leading-tight tracking-tight">
              {daysLeftText}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Sonraki kalibrasyon:{" "}
              {formatCalibrationDate(equipment.nextCalibration)}
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoItem label="Kategori" value={equipment.category} />
            <InfoItem label="Konum" value={equipment.location || "—"} />
            <InfoItem
              label="Marka / Model"
              value={equipment.brandModel}
              className="col-span-2"
            />
            <InfoItem
              label="Seri numarası"
              value={equipment.serialNo}
              className="col-span-2"
            />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => onEdit(equipment)}
              className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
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
              Ekipmanı silmek bu kaydı envanterden kaldırır. Bu işlem geri
              alınamaz (demo).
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
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Ekipmanı Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-w-0 min-h-0 flex-col gap-3 lg:overflow-y-auto">
          <div
            role="tablist"
            aria-label="Ekipman detay sekmeleri"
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
                </button>
              );
            })}
          </div>

          {activeTab === "cihaz" ? (
            <>
              <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Cihaz Bilgileri</h2>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Marka / Model"
                    value={equipment.brandModel}
                  />
                  <InfoItem label="Seri numarası" value={equipment.serialNo} />
                  <InfoItem label="Kategori" value={equipment.category} />
                  <InfoItem label="Konum" value={equipment.location || "—"} />
                  <InfoItem label="Durum" value={meta.label} />
                  <InfoItem
                    label="Sonraki kalibrasyon"
                    value={formatCalibrationDate(equipment.nextCalibration)}
                  />
                </div>
              </section>

              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                  Kullanıldığı Taramalar
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {relatedScreenings.length} kayıt
                  </span>
                </h2>
                {relatedScreenings.length > 0 ? (
                  <ul className="mt-3.5 space-y-2">
                    {relatedScreenings.map((screening) => {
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
                              {screening.companyName} •{" "}
                              {formatScreeningDate(screening.date)} •{" "}
                              {screening.time}
                            </span>
                          </span>
                          {onOpenScreening ? (
                            <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                          ) : null}
                          <span
                            className={cn(
                              "hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold sm:inline-flex",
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
                    Bu cihaz henüz bir taramada kullanılmamış.
                  </p>
                )}
              </section>
            </>
          ) : null}

          {activeTab === "kalibrasyon" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold">Kalibrasyon</h2>
                {daysLeft < 0 ? (
                  <span className="rounded-full bg-red-500/10 px-2 py-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    {-daysLeft} gün gecikti
                  </span>
                ) : isSoon ? (
                  <span className="inline-flex rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {daysLeft === 0 ? "Bugün" : daysLeft + " gün kaldı"}
                  </span>
                ) : null}
              </div>
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                <InfoItem
                  label="Sonraki kalibrasyon"
                  value={formatCalibrationDate(equipment.nextCalibration)}
                />
                <InfoItem label="Kalan süre" value={daysLeftText} />
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                <CalendarClock className="mt-1 size-4 shrink-0 text-neutral-400" />
                {daysLeft < 0
                  ? "Kalibrasyon tarihi geçti, cihazın kontrol edilmesi önerilir."
                  : `Kalibrasyona ${daysLeftText}. Hatırlatma aralığınız ${reminderDays} gün olarak ayarlıdır.`}
              </p>
              {onMarkMaintained ? (
                <Button
                  type="button"
                  onClick={() => onMarkMaintained(equipment)}
                  className="mt-3 h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
                >
                  <Wrench />
                  Kalibrasyonu Tamamlandı İşaretle
                </Button>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
