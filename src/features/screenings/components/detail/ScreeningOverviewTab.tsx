import { useScreeningMoney } from "@/features/screenings/useScreeningMoney";
import {
  CalendarDays,
  ClipboardList,
  FlaskConical,
  TrendingUp,
  Users,
} from "lucide-react";

import { MetricCard } from "@/components/detail/detail-bits";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Company } from "@/features/companies/data/companies-data";
import {
  formatScreeningDate,
  screeningCountdown,
  screeningPricingTotals,
  screeningScheduleLabel,
  screeningStatusMeta,
  type Screening,
  type ScreeningCostSummary,
} from "@/features/screenings/data/screenings-data";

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

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
        {label}
      </p>
      <p
        className="mt-0.5 truncate text-[13px] font-semibold tabular-nums"
        title={value}
      >
        {value}
      </p>
      {sub ? (
        <p
          className="truncate text-[11px] text-neutral-500 dark:text-neutral-400"
          title={sub}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}

const PREVIEW_LIMIT = 8;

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
  const formatMoney = useScreeningMoney();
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
  const statusMeta = screeningStatusMeta[screening.status];
  const responsible = screening.assignedTeam || teamNames[0] || "—";

  const visibleTests = testNames.slice(0, PREVIEW_LIMIT);
  const visibleTeam = teamNames.slice(0, PREVIEW_LIMIT);
  const visibleEquipment = equipmentNames.slice(0, PREVIEW_LIMIT);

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
          sub={`${teamNames.length} ekip • ${equipmentNames.length} cihaz`}
        />
        <MetricCard
          icon={FlaskConical}
          label="Test Sayısı"
          value={String(cost.testCount)}
          sub={
            cost.totalQty > 0
              ? `${cost.totalQty.toLocaleString("tr-TR")} adet uygulama`
              : "test kalemi"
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

      <section className={cn(cardClass, "shrink-0 p-4")}>
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <ClipboardList className="size-4" />
          </span>
          <h2 className="text-[15px] font-semibold">Plan ve Durum</h2>
          <span
            className={cn(
              "ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
              statusMeta.chipClass,
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", statusMeta.dotClass)}
            />
            {statusMeta.label}
          </span>
        </div>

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

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-neutral-100 pt-3.5 dark:border-white/5 xl:grid-cols-4">
          <Stat
            label="Başlangıç"
            value={`${formatScreeningDate(screening.date)} • ${screening.time}`}
          />
          <Stat
            label="Bitiş"
            value={`${formatScreeningDate(schedule.endDate)} • ${schedule.endTime}`}
          />
          <Stat
            label="Vardiyalar"
            value={
              schedule.sessionCount > 1
                ? `${schedule.sessionCount} aralık`
                : "Tek vardiya"
            }
            sub={schedule.sessionCount > 1 ? schedule.timeLabel : undefined}
          />
          <Stat label="Toplam Süre" value={schedule.durationLabel} />
          <Stat label="Konum" value={screening.location || "—"} />
          <Stat label="Sorumlu Ekip" value={responsible} />
          <Stat
            label="Firma"
            value={screening.companyName}
            sub={company ? `${company.sector} • ${company.city}` : undefined}
          />
          <Stat
            label="Fiyatlandırma"
            value={
              hasPricing
                ? formatMoney(pricingTotals.grandTotal)
                : cost.total > 0
                  ? formatMoney(cost.total)
                  : "—"
            }
            sub={
              hasPricing
                ? `Birim ${formatMoney(screening.unitPrice ?? 0)}`
                : cost.total > 0
                  ? `Kişi başı ${formatMoney(cost.unitPrice)}`
                  : "Fiyat girilmedi"
            }
          />
        </div>
      </section>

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
            <div className="mt-3 flex flex-wrap content-start gap-1.5">
              {visibleTests.map((testName) => (
                <span
                  key={testName}
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                  title={testName}
                >
                  {testName}
                </span>
              ))}
              {testNames.length > PREVIEW_LIMIT ? (
                <button
                  type="button"
                  onClick={() => onOpenTab("testler")}
                  className="rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:bg-blue-400/15 dark:text-blue-300"
                >
                  +{testNames.length - PREVIEW_LIMIT} daha
                </button>
              ) : null}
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
            <button
              type="button"
              onClick={() => onOpenTab("ekip")}
              className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
            >
              Detayı Gör
            </button>
          </div>
          {teamNames.length > 0 || equipmentNames.length > 0 ? (
            <div className="mt-3">
              <p
                className="truncate text-xs text-neutral-500 dark:text-neutral-400"
                title={teamNames.join(", ")}
              >
                <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                  Ekip ({teamNames.length}):
                </span>{" "}
                {visibleTeam.join(", ")}
                {teamNames.length > PREVIEW_LIMIT
                  ? ` +${teamNames.length - PREVIEW_LIMIT}`
                  : ""}
                {responsible !== "—" ? ` • Sorumlu: ${responsible}` : ""}
              </p>
              <p
                className="mt-1.5 truncate text-xs text-neutral-500 dark:text-neutral-400"
                title={equipmentNames.join(", ")}
              >
                <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                  Cihaz ({equipmentNames.length}):
                </span>{" "}
                {visibleEquipment.join(", ")}
                {equipmentNames.length > PREVIEW_LIMIT
                  ? ` +${equipmentNames.length - PREVIEW_LIMIT}`
                  : ""}
              </p>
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
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            {notesLength} karakter
          </span>
          <button
            type="button"
            onClick={() => onOpenTab("notlar")}
            className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
          >
            Notları Düzenle
          </button>
        </div>
        {screening.notes.trim() ? (
          <p className="mt-2.5 line-clamp-3 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            {screening.notes}
          </p>
        ) : (
          <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
            Bu tarama için not bulunmuyor.
          </p>
        )}
      </section>
    </div>
  );
}
