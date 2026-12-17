import { useMemo } from "react";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  Download,
  Eye,
  Mail,
  Pencil,
  TrendingUp,
} from "lucide-react";

import { InfoItem } from "@/components/detail/detail-bits";
import { Button } from "@/components/ui/button";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  screeningScheduleLabel,
  screeningStatusMeta,
  screeningTypeLabels,
  type Screening,
  type ScreeningCostSummary,
} from "@/features/screenings/data/screenings-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ScreeningProfileCard({
  screening,
  cost,
  onOpenCompany,
  onBack,
  onEdit,
  onComplete,
  onDelete,
  onOpenPdf,
  onDownloadPdf,
  pdfBusy,
  confirmDelete,
}: {
  screening: Screening;
  cost: ScreeningCostSummary;
  onOpenCompany?: () => void;
  onBack: () => void;
  onEdit: (screening: Screening) => void;
  onComplete: (screening: Screening) => void;
  onDelete: () => void;
  onOpenPdf: () => void;
  onDownloadPdf: () => void;
  pdfBusy: boolean;
  confirmDelete: boolean;
}) {
  const meta = screeningStatusMeta[screening.status];
  const schedule = screeningScheduleLabel(screening);
  const company = useMemo(
    () =>
      loadCompanies().find(
        (item) =>
          item.id === screening.companyId ||
          item.name === screening.companyName,
      ),
    [screening.companyId, screening.companyName],
  );
  const canComplete =
    screening.status === "planlandi" || screening.status === "devam";

  return (
    <aside
      className={cn(
        cardClass,
        "min-h-0 p-4 lg:sticky lg:top-0 lg:h-full lg:overflow-y-auto",
      )}
      aria-label="Tarama profili"
    >
      <Button
        type="button"
        variant="outline"
        onClick={onBack}
        className="mb-3 h-9 w-full rounded-xl"
      >
        <ArrowLeft />
        Taramalara Dön
      </Button>

      <div className="flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
          <CalendarDays className="size-8" />
        </span>
        <h1
          className="mt-2.5 line-clamp-2 w-full text-base font-bold leading-snug tracking-tight"
          title={screening.title}
        >
          {screening.title}
        </h1>
        {onOpenCompany ? (
          <button
            type="button"
            onClick={onOpenCompany}
            title="Firma detayını aç"
            className="mt-0.5 w-full truncate rounded text-xs text-neutral-500 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
          >
            {screening.companyName}
            {screening.type
              ? ` • ${screeningTypeLabels[screening.type]}`
              : ""}{" "}
            ›
          </button>
        ) : (
          <p className="mt-0.5 w-full truncate text-xs text-neutral-500 dark:text-neutral-400">
            {screening.companyName}
            {screening.type ? ` • ${screeningTypeLabels[screening.type]}` : ""}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
              meta.chipClass,
            )}
          >
            <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
            {meta.label}
          </span>
          {screening.offerCode && (
            <span className="text-xs font-medium text-blue-600 dark:text-blue-300">
              {screening.offerCode}
            </span>
          )}
          {screening.code ? (
            <span className="inline-flex items-center rounded-full bg-neutral-600/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
              {screening.code}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-neutral-50 p-3 dark:bg-white/5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          {schedule.multiDay ? "Planlanan tarih aralığı" : "Planlanan tarih"}
        </p>
        <p className="mt-1 text-lg font-bold leading-tight tracking-tight">
          {schedule.dateLabel}
        </p>
        <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
          {schedule.timeLabel} • {schedule.durationLabel}
        </p>
      </div>

      {cost.total > 0 ? (
        <div className="mt-2.5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-3 text-white shadow-lg shadow-blue-600/25">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="size-3.5 text-white/80" />
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/80">
              Tahmini test maliyeti
            </p>
          </div>
          <p className="mt-1 text-lg font-bold leading-tight tracking-tight">
            {formatMoney(cost.total)}
          </p>
          <p className="mt-1 text-[11px] text-white/75">
            {cost.testCount} kalem • kişi başı {formatMoney(cost.unitPrice)}
          </p>
        </div>
      ) : null}

      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <InfoItem
          label="Çalışan"
          value={screening.employeeCount.toLocaleString("tr-TR")}
        />
        <InfoItem label="Süre" value={schedule.durationLabel} />
        <InfoItem label="Saat" value={schedule.timeLabel} />
        <InfoItem label="Test" value={String(cost.testCount)} />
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

      <div className="mt-3 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={onOpenPdf}
            disabled={pdfBusy}
            className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-2 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
          >
            <Eye />
            {pdfBusy ? "Hazırlanıyor" : "PDF Gör"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onDownloadPdf}
            disabled={pdfBusy}
            className="h-9 rounded-xl px-2 disabled:opacity-50"
          >
            <Download />
            {pdfBusy ? "Hazırlanıyor" : "PDF İndir"}
          </Button>
        </div>
        {canComplete ? (
          <Button
            type="button"
            onClick={() => onComplete(screening)}
            className="h-9 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            <Check />
            Taramayı Tamamla
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(screening)}
          className="h-9 w-full rounded-xl"
        >
          <Pencil />
          Düzenle
        </Button>
        <a
          href={`mailto:${company?.email ?? ""}?subject=${encodeURIComponent(
            `Tarama Planı${screening.code ? ` (${screening.code})` : ""} - ${screening.title}`,
          )}&body=${encodeURIComponent(
            [
              `Sayın ${company?.contactName || screening.companyName} yetkilisi,`,
              "",
              `${screening.title} tarama planı ekte bilgilerinize sunulmuştur.`,
              screening.code ? `Tarama No: ${screening.code}` : "",
              `Tarih: ${schedule.dateLabel}`,
              `Saat: ${schedule.timeLabel}`,
              `Konum: ${screening.location || "—"}`,
              `Çalışan sayısı: ${screening.employeeCount.toLocaleString("tr-TR")}`,
              "",
              "Sorularınız için bize ulaşabilirsiniz. İyi çalışmalar dileriz.",
            ]
              .filter(Boolean)
              .join("\n"),
          )}`}
          className="inline-flex h-9 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 shadow-sm transition hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-100 dark:hover:bg-white/10 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          <Mail />
          E-posta ile Gönder
        </a>
      </div>

      <div className="mt-3 border-t border-red-200 pt-3 dark:border-red-400/20">
        <p className="text-xs font-semibold text-red-700 dark:text-red-300">
          Tehlikeli Bölge
        </p>
        <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
          Taramayı silmek bu kaydı kaldırır. Bu işlem geri alınamaz (demo).
        </p>
        <button
          type="button"
          onClick={onDelete}
          className={cn(
            "mt-2 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
            confirmDelete
              ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
              : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
          )}
        >
          {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Taramayı Sil"}
        </button>
      </div>
    </aside>
  );
}
