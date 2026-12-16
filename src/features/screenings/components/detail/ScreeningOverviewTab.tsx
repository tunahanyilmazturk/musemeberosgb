import {
  Building2,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";

import { BreakdownRow, MetricCard } from "@/components/detail/detail-bits";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Company } from "@/features/companies/data/companies-data";
import {
  screeningCountdown,
  screeningPricingTotals,
  screeningScheduleLabel,
  screeningStatusMeta,
  type Screening,
  type ScreeningCostSummary,
} from "@/features/screenings/data/screenings-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type OverviewTab = "genel" | "testler" | "ekip" | "firma" | "notlar";

const lifecycle: {
  id: "planlandi" | "devam" | "tamamlandi";
  label: string;
}[] = [
  { id: "planlandi", label: "Planlandı" },
  { id: "devam", label: "Devam Ediyor" },
  { id: "tamamlandi", label: "Tamamlandı" },
];

export function ScreeningOverviewTab({
  screening,
  cost,
  company,
  notesLength,
  onOpenTab,
}: {
  screening: Screening;
  cost: ScreeningCostSummary;
  company: Company | null;
  notesLength: number;
  onOpenTab: (tab: OverviewTab) => void;
}) {
  const testNames = screening.tests ?? [];
  const teamNames = screening.teamMembers ?? [];
  const equipmentNames = screening.equipmentNames ?? [];
  const countdown = screeningCountdown(screening.date, screening.status);
  const schedule = screeningScheduleLabel(screening);
  const pricingTotals = screeningPricingTotals({
    employeeCount: screening.employeeCount,
    unitPrice: screening.unitPrice ?? 0,
    vatRate: screening.vatRate ?? 20,
    discountRate: screening.discountRate,
    discountType: screening.discountType,
    discountAmount: screening.discountAmount,
  });
  const hasPricing = (screening.unitPrice ?? 0) > 0;
  const cancelled = screening.status === "iptal";
  const activeIndex = lifecycle.findIndex(
    (stage) => stage.id === screening.status,
  );

  return (
    <div
      role="tabpanel"
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
    >
      <div className="grid shrink-0 grid-cols-2 gap-2.5 xl:grid-cols-4">
        <MetricCard
          icon={CalendarDays}
          label="Tarama Tarihi"
          value={schedule.dateLabel}
          sub={
            countdown
              ? `${schedule.timeLabel} • ${countdown.label}`
              : schedule.timeLabel
          }
          highlight={countdown?.tone === "today"}
          danger={
            countdown?.tone === "overdue" || countdown?.tone === "cancelled"
          }
        />
        <MetricCard
          icon={Users}
          label="Çalışan Sayısı"
          value={screening.employeeCount.toLocaleString("tr-TR")}
          sub={`${schedule.durationLabel} süre`}
        />
        <MetricCard
          icon={FlaskConical}
          label="Test Sayısı"
          value={String(cost.testCount)}
          sub={
            cost.totalQty > 0
              ? `${cost.totalQty.toLocaleString("tr-TR")} adet uygulama`
              : `${testNames.length} test kalemi`
          }
        />
        <MetricCard
          icon={TrendingUp}
          label={
            hasPricing ? "Genel Toplam (KDV Dahil)" : "Tahmini Test Maliyeti"
          }
          value={
            hasPricing
              ? formatMoney(pricingTotals.grandTotal)
              : cost.total > 0
                ? formatMoney(cost.total)
                : "—"
          }
          sub={
            hasPricing
              ? `Birim ${formatMoney(screening.unitPrice ?? 0)} • KDV %${screening.vatRate ?? 20}`
              : cost.total > 0
                ? `Kişi başı ${formatMoney(cost.unitPrice)}`
                : "Test maliyeti girilmedi"
          }
        />
      </div>

      <div className="grid shrink-0 gap-3 xl:grid-cols-2">
        <section className={cn(cardClass, "p-4")}>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <ClipboardList className="size-4" />
            </span>
            Süreç Durumu
          </h2>
          {cancelled ? (
            <p className="mt-3 rounded-xl bg-red-600/5 p-3 text-sm font-medium text-red-700 dark:bg-red-400/10 dark:text-red-300">
              Bu tarama iptal edildi. Yeniden planlamak için düzenleyin.
            </p>
          ) : (
            <ol className="mt-3 flex items-center gap-1.5">
              {lifecycle.map((stage, index) => {
                const reached = activeIndex >= index;
                return (
                  <li
                    key={stage.id}
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition",
                      reached
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow shadow-blue-600/20"
                        : "bg-neutral-50 text-neutral-500 dark:bg-white/5 dark:text-neutral-400",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                        reached
                          ? "bg-white/20 text-white"
                          : "bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
                      )}
                    >
                      {index + 1}
                    </span>
                    <span className="truncate">{stage.label}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="mt-3">
            <BreakdownRow
              label="Son durum"
              value={screeningStatusMeta[screening.status].label}
            />
            <BreakdownRow label="Süre" value={schedule.durationLabel} />
            <BreakdownRow label="Saat" value={schedule.timeLabel} />
            <BreakdownRow
              label="Sorumlu ekip"
              value={screening.assignedTeam || "—"}
            />
          </div>
        </section>

        <section className={cn(cardClass, "p-4")}>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Building2 className="size-4" />
            </span>
            Tarama Bilgileri
          </h2>
          <div className="mt-2">
            <BreakdownRow label="Firma" value={screening.companyName} />
            <BreakdownRow label="Konum" value={screening.location || "—"} />
            <BreakdownRow
              label="Çalışan sayısı"
              value={screening.employeeCount.toLocaleString("tr-TR")}
            />
            <BreakdownRow
              label="Test kalemi"
              value={`${cost.testCount} kalem`}
            />
            <BreakdownRow
              label="Firma şehri"
              value={company ? company.city : "—"}
            />
          </div>
        </section>
      </div>

      <div className="grid shrink-0 gap-3 xl:grid-cols-2">
        <section className={cn(cardClass, "p-4")}>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <FlaskConical className="size-4" />
            </span>
            <h2 className="text-[15px] font-semibold">
              Testler ({cost.testCount})
            </h2>
            {testNames.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenTab("testler")}
                className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
              >
                Tablo ile Gör
              </button>
            ) : null}
          </div>
          {testNames.length > 0 ? (
            <div className="mt-3 flex max-h-28 flex-wrap content-start gap-1.5 overflow-y-auto pr-1">
              {testNames.map((testName) => (
                <span
                  key={testName}
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                >
                  {testName}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
              Bu taramaya test eklenmemiş.
            </p>
          )}
        </section>

        <section className={cn(cardClass, "p-4")}>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Users className="size-4" />
            </span>
            <h2 className="text-[15px] font-semibold">Ekip ve Ekipman</h2>
            <span className="ml-auto rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              {teamNames.length} kişi • {equipmentNames.length} cihaz
            </span>
          </div>
          {teamNames.length > 0 || equipmentNames.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {teamNames.map((name) => (
                <span
                  key={name}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-medium",
                    name === screening.assignedTeam
                      ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                      : "bg-neutral-600/10 text-neutral-700 dark:bg-white/10 dark:text-neutral-200",
                  )}
                >
                  {name}
                  {name === screening.assignedTeam ? " • Sorumlu" : ""}
                </span>
              ))}
              {equipmentNames.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                >
                  <Wrench className="size-3" />
                  {name}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
              Ekip veya ekipman atanmamış.
            </p>
          )}
        </section>
      </div>

      <section className={cn(cardClass, "shrink-0 p-4")}>
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <ClipboardList className="size-4" />
          </span>
          <h2 className="text-[15px] font-semibold">Notlar</h2>
          <span className="ml-auto text-[11px] text-neutral-500 dark:text-neutral-400">
            {notesLength} karakter
          </span>
        </div>
        {screening.notes.trim() ? (
          <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            {screening.notes}
          </p>
        ) : (
          <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
            Bu tarama için not bulunmuyor.
          </p>
        )}
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onOpenTab("notlar")}
            className="text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
          >
            Notları Düzenle
          </button>
        </div>
      </section>
    </div>
  );
}
