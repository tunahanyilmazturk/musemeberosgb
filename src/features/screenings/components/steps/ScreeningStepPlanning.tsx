import { Clock } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningMiniCalendar } from "@/features/screenings/components/steps/ScreeningMiniCalendar";
import {
  formatDurationMinutes,
  scheduleDurationMinutes,
  scheduleEnd,
  syncScheduleEnd,
} from "@/features/screenings/data/screenings-data";
import {
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export function ScreeningStepPlanning({
  values,
  employeeNumber,
  durationNumber,
  onFieldChange,
}: {
  values: ScreeningFormValues;
  employeeNumber: number;
  durationNumber: number;
  onFieldChange: <K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) => void;
}) {
  const endDate = values.endDate ?? values.date;
  const endTime = values.endTime ?? values.time;
  const fallbackDuration = Math.max(60, durationNumber || 60);
  const invalidRange =
    values.date !== "" &&
    values.time !== "" &&
    endDate !== "" &&
    endTime !== "" &&
    scheduleDurationMinutes(values.date, values.time, endDate, endTime) <= 0;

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
    <div>
      <h2 className="text-[15px] font-semibold">Planlama</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Taramanın başlangıç ve bitiş tarihini, saatlerini, konumunu ve katılımcı
        sayısını belirleyin.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_248px]">
        <div className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Başlangıç tarihi" htmlFor="screening-create-date">
              <Input
                id="screening-create-date"
                type="date"
                value={values.date}
                onChange={(event) =>
                  applyStart(event.target.value, values.time)
                }
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </FormField>
            <FormField
              label="Bitiş tarihi"
              htmlFor="screening-create-end-date"
              error={
                invalidRange ? "Bitiş, başlangıçtan önce olamaz." : undefined
              }
            >
              <Input
                id="screening-create-end-date"
                type="date"
                value={endDate}
                min={values.date || undefined}
                onChange={(event) =>
                  onFieldChange("endDate", event.target.value)
                }
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </FormField>
            <FormField label="Başlangıç saati" htmlFor="screening-create-time">
              <Input
                id="screening-create-time"
                type="time"
                value={values.time}
                onChange={(event) =>
                  applyStart(values.date, event.target.value)
                }
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </FormField>
            <FormField
              label="Bitiş saati"
              htmlFor="screening-create-end-time"
              error={
                invalidRange
                  ? "Bitiş saati, başlangıçtan sonra olmalıdır."
                  : undefined
              }
            >
              <Input
                id="screening-create-end-time"
                type="time"
                value={endTime}
                onChange={(event) =>
                  onFieldChange("endTime", event.target.value)
                }
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </FormField>
          </div>

          <div
            className={cn(
              "mt-3 flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs",
              invalidRange
                ? "border-red-300 bg-red-50/60 text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-300"
                : "border-neutral-200 bg-neutral-50/70 text-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300",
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

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FormField
              label="Çalışan sayısı"
              htmlFor="screening-create-employees"
              error={
                employeeNumber <= 0
                  ? "Çalışan sayısı 0'dan büyük olmalıdır."
                  : undefined
              }
            >
              <Input
                id="screening-create-employees"
                type="number"
                min={0}
                inputMode="numeric"
                value={values.employeeCount}
                onChange={(event) =>
                  onFieldChange("employeeCount", event.target.value)
                }
                placeholder="0"
                className={settingsInputClass}
              />
            </FormField>
            <FormField label="Konum" htmlFor="screening-create-location">
              <Input
                id="screening-create-location"
                value={values.location}
                onChange={(event) =>
                  onFieldChange("location", event.target.value)
                }
                placeholder="Şehir • Tesis"
                className={settingsInputClass}
              />
            </FormField>
            <FormField label="Durum" htmlFor="screening-create-status">
              <select
                id="screening-create-status"
                value={values.status}
                onChange={(event) =>
                  onFieldChange(
                    "status",
                    event.target.value as ScreeningFormValues["status"],
                  )
                }
                className={settingsSelectClass}
              >
                <option value="planlandi">Planlandı</option>
                <option value="devam">Devam Ediyor</option>
                <option value="tamamlandi">Tamamlandı</option>
                <option value="iptal">İptal Edildi</option>
              </select>
            </FormField>
            <FormField
              label="Notlar"
              htmlFor="screening-create-notes"
              className="sm:col-span-2"
            >
              <textarea
                id="screening-create-notes"
                rows={3}
                value={values.notes}
                onChange={(event) => onFieldChange("notes", event.target.value)}
                placeholder="İsteğe bağlı notlar"
                className={cn(settingsTextareaClass, "resize-none")}
              />
            </FormField>
          </div>
        </div>

        <div className="lg:sticky lg:top-0 lg:self-start">
          <ScreeningMiniCalendar
            startDate={values.date}
            endDate={endDate}
            onSelectDate={handleCalendarSelect}
          />
          <p className="mt-2 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
            İlk tıklama başlangıç tarihini, sonraki tıklama bitiş tarihini
            belirler. Çok günlü taramalarda aralık vurgulanır.
          </p>
        </div>
      </div>
    </div>
  );
}
