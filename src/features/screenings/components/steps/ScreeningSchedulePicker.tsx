import { CalendarDays, Clock } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import { ScreeningExtraSessionsEditor } from "@/features/screenings/components/ScreeningExtraSessionsEditor";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningMiniCalendar } from "@/features/screenings/components/steps/ScreeningMiniCalendar";
import {
  formatDurationMinutes,
  isScheduleSessionsValid,
  scheduleDurationMinutes,
  scheduleEnd,
  syncScheduleEnd,
  type ScreeningScheduleSession,
} from "@/features/screenings/data/screenings-data";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export function ScreeningSchedulePicker({
  values,
  durationNumber,
  idPrefix,
  onFieldChange,
}: {
  values: ScreeningFormValues;
  durationNumber: number;
  idPrefix: string;
  onFieldChange: <K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) => void;
}) {
  const endDate = values.endDate ?? values.date;
  const endTime = values.endTime ?? values.time;
  const extras = values.extraSessions ?? [];
  const primarySession: ScreeningScheduleSession = {
    date: values.date,
    time: values.time,
    endDate,
    endTime,
  };
  const allSessions = [primarySession, ...extras];
  const fallbackDuration = Math.max(60, durationNumber || 60);
  const primaryFallback = Math.max(
    60,
    scheduleDurationMinutes(values.date, values.time, endDate, endTime) || 240,
  );
  const invalidRange =
    values.date !== "" &&
    values.time !== "" &&
    endDate !== "" &&
    endTime !== "" &&
    !isScheduleSessionsValid(allSessions);

  function applyStart(nextDate: string, nextTime: string) {
    const next = syncScheduleEnd(
      nextDate,
      nextTime,
      endDate,
      endTime,
      fallbackDuration,
    );
    onFieldChange("date", nextDate);
    onFieldChange("time", nextTime);
    if (next) {
      onFieldChange("endDate", next.endDate);
      onFieldChange("endTime", next.endTime);
    }
  }

  function handleCalendarSelect(iso: string) {
    if (!values.date || iso < values.date) {
      const next = scheduleEnd(iso, values.time, fallbackDuration);
      onFieldChange("date", iso);
      onFieldChange("endDate", iso);
      onFieldChange("endTime", next.endTime);
      return;
    }
    if (iso === values.date) {
      const next = scheduleEnd(values.date, values.time, fallbackDuration);
      onFieldChange("endDate", iso);
      onFieldChange("endTime", next.endTime);
      return;
    }
    onFieldChange("endDate", iso);
    if (endDate === values.date) {
      const next = scheduleEnd(values.date, values.time, fallbackDuration);
      onFieldChange("endTime", next.endTime);
    }
  }

  return (
    <section
      aria-label="Tarama tarih ve saati"
      className="mt-3 rounded-2xl border border-neutral-200 bg-gradient-to-br from-blue-600/[0.05] via-transparent to-transparent p-3 dark:border-white/10 dark:from-blue-400/[0.07]"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25">
          <CalendarDays className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-semibold leading-tight">
            Tarama Tarih ve Saati
          </h3>
          <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
            Başlangıç–bitiş aralığını seçin; takvimden de gün
            işaretleyebilirsiniz.
          </p>
        </div>
        <span
          className={cn(
            "hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums sm:inline-flex",
            invalidRange
              ? "border-red-300 bg-red-50/70 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300"
              : "border-blue-600/20 bg-blue-600/[0.06] text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300",
          )}
        >
          <Clock className="size-3" />
          {invalidRange ? "Süre hatalı" : formatDurationMinutes(durationNumber)}
        </span>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_248px]">
        <div className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Başlangıç tarihi" htmlFor={`${idPrefix}-date`}>
              <Input
                id={`${idPrefix}-date`}
                type="date"
                value={values.date}
                onChange={(event) =>
                  applyStart(event.target.value, values.time)
                }
                className={cn(
                  settingsInputClass,
                  "h-9 dark:[color-scheme:dark]",
                )}
              />
            </FormField>
            <FormField
              label="Bitiş tarihi"
              htmlFor={`${idPrefix}-end-date`}
              error={
                invalidRange ? "Bitiş, başlangıçtan önce olamaz." : undefined
              }
            >
              <Input
                id={`${idPrefix}-end-date`}
                type="date"
                value={endDate}
                min={values.date || undefined}
                onChange={(event) =>
                  onFieldChange("endDate", event.target.value)
                }
                className={cn(
                  settingsInputClass,
                  "h-9 dark:[color-scheme:dark]",
                )}
              />
            </FormField>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FormField label="Başlangıç saati" htmlFor={`${idPrefix}-time`}>
              <Input
                id={`${idPrefix}-time`}
                type="time"
                value={values.time}
                onChange={(event) =>
                  applyStart(values.date, event.target.value)
                }
                className={cn(
                  settingsInputClass,
                  "h-9 dark:[color-scheme:dark]",
                )}
              />
            </FormField>
            <FormField
              label="Bitiş saati"
              htmlFor={`${idPrefix}-end-time`}
              error={
                invalidRange
                  ? "Bitiş saati, başlangıçtan sonra olmalıdır."
                  : undefined
              }
            >
              <Input
                id={`${idPrefix}-end-time`}
                type="time"
                value={endTime}
                onChange={(event) =>
                  onFieldChange("endTime", event.target.value)
                }
                className={cn(
                  settingsInputClass,
                  "h-9 dark:[color-scheme:dark]",
                )}
              />
            </FormField>
          </div>

          <div
            className={cn(
              "mt-3 flex items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs",
              invalidRange
                ? "border-red-300 bg-red-50/60 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300"
                : "border-neutral-200 bg-white/70 text-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300",
            )}
          >
            <Clock className="size-4 shrink-0 text-blue-700 dark:text-blue-300" />
            <span className="text-neutral-500 dark:text-neutral-400">
              Toplam süre
            </span>
            <span className="ml-auto font-semibold tabular-nums">
              {invalidRange ? "—" : formatDurationMinutes(durationNumber)}
            </span>
          </div>

          <div className="mt-3">
            <ScreeningExtraSessionsEditor
              primary={primarySession}
              extras={extras}
              fallbackMinutes={primaryFallback}
              idPrefix={`${idPrefix}-extra`}
              onChange={(next) => onFieldChange("extraSessions", next)}
            />
          </div>
        </div>

        <div className="lg:sticky lg:top-0 lg:self-start">
          <ScreeningMiniCalendar
            startDate={values.date}
            endDate={endDate}
            extraRanges={extras.map((session) => ({
              startDate: session.date,
              endDate: session.endDate || session.date,
            }))}
            onSelectDate={handleCalendarSelect}
          />
          <p className="mt-1.5 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
            İlk tıklama başlangıç tarihini, sonraki tıklama bitiş tarihini
            belirler. Çok günlü taramalarda aralık vurgulanır.
          </p>
        </div>
      </div>
    </section>
  );
}
