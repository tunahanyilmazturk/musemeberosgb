import { useScreeningMoney } from "@/features/screenings/useScreeningMoney";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  FlaskConical,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";

import { SummaryRow } from "@/components/layout/FormField";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import type { Equipment } from "@/features/equipment/data/equipment-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import type { ScreeningSelectedItem } from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import {
  formatDurationMinutes,
  formatScreeningDate,
  formatSessionRange,
  screeningStatusMeta,
  screeningTypeLabels,
  sessionsDurationMinutes,
} from "@/features/screenings/data/screenings-data";
import type { TeamMember } from "@/features/team/data/team-data";

import { cn } from "@/lib/utils";

export type ScreeningSummaryCheck = {
  label: string;
  ok: boolean;
  stepIndex?: number;
};

export function ScreeningStepSummary({
  values,
  employeeNumber,
  selectedItems,
  estimatedTotal,
  totalTestQty,
  selectedTeamNames,
  teamMembers,
  selectedEquipment,
  summaryChecks,
  teamConflicts,
  equipmentConflicts,
  onJumpToStep,
}: {
  values: ScreeningFormValues;
  employeeNumber: number;
  selectedItems: ScreeningSelectedItem[];
  estimatedTotal: number;
  totalTestQty: number;
  selectedTeamNames: string[];
  teamMembers: TeamMember[];
  selectedEquipment: Equipment[];
  summaryChecks: ScreeningSummaryCheck[];
  teamConflicts?: Record<string, string>;
  equipmentConflicts?: Record<number, string>;
  onJumpToStep?: (index: number) => void;
}) {
  const formatMoney = useScreeningMoney();
  const missingPrices = selectedItems.some((item) => !item.price.trim());
  const statusMeta = screeningStatusMeta[values.status];
  const okCount = summaryChecks.filter((check) => check.ok).length;
  const readinessPercent =
    summaryChecks.length > 0
      ? Math.round((okCount / summaryChecks.length) * 100)
      : 0;
  const teamConflictLines = selectedTeamNames
    .filter((name) => teamConflicts?.[name])
    .map(
      (name) => `${name} — ${teamConflicts?.[name]} taramasıyla aynı saatlerde`,
    );
  const equipmentConflictLines = selectedEquipment
    .filter((item) => equipmentConflicts?.[item.id])
    .map(
      (item) =>
        `${item.name} — ${equipmentConflicts?.[item.id]} taramasında kullanılıyor`,
    );
  const hasConflicts =
    teamConflictLines.length > 0 || equipmentConflictLines.length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-stretch gap-2">
        <div className="flex min-w-56 flex-1 items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-white shadow-lg shadow-blue-600/25">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
              Tahmini Test Maliyeti
            </p>
            <p className="mt-0.5 truncate text-xs text-white/75">
              {employeeNumber.toLocaleString("tr-TR")} kişi •{" "}
              {selectedItems.length} test kalemi
            </p>
          </div>
          <p className="shrink-0 text-xl font-bold tracking-tight">
            {missingPrices ? "Fiyat eksik" : formatMoney(estimatedTotal)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {summaryChecks.map((check) => {
            const chipClass = cn(
              "flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium",
              check.ok
                ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                : "border border-dashed border-neutral-300 text-neutral-500 dark:border-white/15 dark:text-neutral-400",
            );
            const chipContent = (
              <>
                {check.ok ? (
                  <Check className="size-3.5" />
                ) : (
                  <X className="size-3.5" />
                )}
                {check.label}
                {!check.ok && check.stepIndex !== undefined && onJumpToStep ? (
                  <ArrowRight className="size-3.5" />
                ) : null}
              </>
            );
            return check.stepIndex !== undefined && onJumpToStep ? (
              <button
                key={check.label}
                type="button"
                onClick={() => onJumpToStep(check.stepIndex!)}
                title={`${check.label} adımına git`}
                className={cn(
                  chipClass,
                  "transition hover:border-blue-600/50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300",
                )}
              >
                {chipContent}
              </button>
            ) : (
              <span key={check.label} className={chipClass}>
                {chipContent}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex shrink-0 items-center gap-3">
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Tarama Hazırlığı
        </span>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10"
          role="progressbar"
          aria-valuenow={readinessPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Hazırlık %${readinessPercent}`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
            style={{ width: `${readinessPercent}%` }}
          />
        </div>
        <span className="shrink-0 text-[11px] font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">
          {okCount}/{summaryChecks.length} • %{readinessPercent}
        </span>
      </div>

      {hasConflicts ? (
        <div className="mt-3 flex shrink-0 gap-2.5 rounded-2xl border border-amber-300 bg-amber-50/60 p-3 dark:border-amber-400/30 dark:bg-amber-400/10">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              Görev / Cihaz Çakışması
            </p>
            <ul className="mt-1 space-y-0.5 text-[11px] leading-4 text-amber-700/90 dark:text-amber-200/90">
              {teamConflictLines.map((line) => (
                <li key={line}>• {line}</li>
              ))}
              {equipmentConflictLines.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            {onJumpToStep ? (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {teamConflictLines.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onJumpToStep(3)}
                    className="rounded-full bg-amber-600/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 transition hover:bg-amber-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 dark:text-amber-200"
                  >
                    Ekibe Git
                  </button>
                ) : null}
                {equipmentConflictLines.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onJumpToStep(4)}
                    className="rounded-full bg-amber-600/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 transition hover:bg-amber-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 dark:text-amber-200"
                  >
                    Ekipmana Git
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mt-3 grid min-h-0 flex-1 gap-3 overflow-y-auto md:grid-cols-2">
        <div className="flex min-h-0 flex-col gap-3">
          <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Building2 className="size-3.5" />
              </span>
              Tarama Bilgileri
            </h3>
            <div className="mt-2">
              <SummaryRow label="Başlık" value={values.title} />
              <SummaryRow
                label="Tarama türü"
                value={values.type ? screeningTypeLabels[values.type] : "—"}
              />
              <SummaryRow
                label="Başlangıç"
                value={`${formatScreeningDate(values.date)} • ${values.time}`}
              />
              <SummaryRow
                label="Bitiş"
                value={`${formatScreeningDate(values.endDate ?? values.date)} • ${values.endTime ?? values.time}`}
              />
              {(values.extraSessions?.length ?? 0) > 0 ? (
                <SummaryRow
                  label="Ekstra aralıklar"
                  value={(values.extraSessions ?? [])
                    .map((session) => formatSessionRange(session))
                    .join("  •  ")}
                />
              ) : null}
              <SummaryRow
                label="Çalışan sayısı"
                value={employeeNumber.toLocaleString("tr-TR")}
              />
              <SummaryRow
                label="Toplam süre"
                value={formatDurationMinutes(
                  sessionsDurationMinutes([
                    {
                      date: values.date,
                      time: values.time,
                      endDate: values.endDate ?? values.date,
                      endTime: values.endTime ?? values.time,
                    },
                    ...(values.extraSessions ?? []),
                  ]),
                )}
              />
              <SummaryRow label="Konum" value={values.location || "—"} />
              <SummaryRow
                label="Durum"
                value={
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                      statusMeta.chipClass,
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        statusMeta.dotClass,
                      )}
                    />
                    {statusMeta.label}
                  </span>
                }
              />
            </div>
          </section>

          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
            <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
              <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <FlaskConical className="size-4" />
              </span>
              <p className="text-sm font-semibold">Testler</p>
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {selectedItems.length} kalem
              </span>
            </div>
            {selectedItems.length > 0 ? (
              <>
                <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                  {selectedItems.slice(0, 8).map((item) => {
                    const qty = Number.parseInt(item.qty, 10) || 0;
                    const price =
                      Number.parseFloat(item.price.replace(",", ".")) || 0;
                    return (
                      <div
                        key={item.name}
                        className="flex items-center gap-3 px-4 py-2"
                      >
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                          {qty.toLocaleString("tr-TR")} adet
                        </span>
                        <span className="w-20 shrink-0 text-right text-[13px] font-semibold tabular-nums">
                          {item.price.trim()
                            ? formatMoney(qty * price)
                            : "Fiyat eksik"}
                        </span>
                      </div>
                    );
                  })}
                  {selectedItems.length > 8 ? (
                    <p className="px-4 py-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      +{selectedItems.length - 8} kalem daha
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center justify-between border-t border-neutral-200 px-4 py-2.5 text-xs dark:border-white/10">
                  <span className="text-neutral-500 dark:text-neutral-400">
                    Toplam {totalTestQty.toLocaleString("tr-TR")} adet
                  </span>
                  <span className="font-bold">
                    {missingPrices
                      ? "Fiyat eksik"
                      : formatMoney(estimatedTotal)}
                  </span>
                </div>
              </>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                Test seçilmedi.
              </p>
            )}
          </section>
        </div>

        <div className="flex min-h-0 flex-col gap-3">
          <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Users className="size-3.5" />
              </span>
              Ekip
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {selectedTeamNames.length} kişi
              </span>
            </h3>
            {selectedTeamNames.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {selectedTeamNames.map((name) => {
                  const member = teamMembers.find(
                    (entry) => entry.name === name,
                  );
                  return (
                    <li key={name} className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[11px] font-bold text-white",
                          companyAvatarGradients[
                            (member?.id ?? 0) % companyAvatarGradients.length
                          ],
                        )}
                      >
                        {companyInitials(name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {name}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {member
                            ? `${member.role} • ${member.branch}`
                            : "Ekip üyesi"}
                        </span>
                      </span>
                      {selectedTeamNames[0] === name ? (
                        <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          Sorumlu
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Ekip seçilmedi.
              </p>
            )}
          </section>

          <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Wrench className="size-3.5" />
              </span>
              Ekipman
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {selectedEquipment.length} cihaz
              </span>
            </h3>
            {selectedEquipment.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {selectedEquipment.map((item) => (
                  <li key={item.id} className="flex items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Wrench className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">
                        {item.name}
                      </span>
                      <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {item.brandModel} • {item.category}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Cihaz seçilmedi.
              </p>
            )}
          </section>

          <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Wallet className="size-4 text-blue-700 dark:text-blue-300" />
              Notlar
            </h3>
            {values.notes.trim() ? (
              <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                {values.notes}
              </p>
            ) : (
              <p className="mt-2.5 text-sm text-neutral-500 dark:text-neutral-400">
                Not eklenmedi.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
