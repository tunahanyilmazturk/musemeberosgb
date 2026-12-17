import {
  CalendarDays,
  CalendarRange,
  Clock,
  ClipboardList,
  Layers,
  Sunrise,
  SunMoon,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningSchedulePicker } from "@/features/screenings/components/steps/ScreeningSchedulePicker";
import {
  screeningScheduleLabel,
  screeningStatusMeta,
  type ScreeningScheduleSession,
} from "@/features/screenings/data/screenings-data";
import {
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { addDaysIso, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

type SchedulePreset = {
  id: string;
  label: string;
  icon: LucideIcon;
  sessions: ScreeningScheduleSession[];
};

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
  const baseDate = values.date || todayIso();
  const currentSessions: ScreeningScheduleSession[] = [
    {
      date: values.date,
      time: values.time,
      endDate: values.endDate ?? values.date,
      endTime: values.endTime ?? values.time,
    },
    ...(values.extraSessions ?? []),
  ];

  const presets: SchedulePreset[] = [
    {
      id: "sabah",
      label: "Sabah Vardiyası",
      icon: Sunrise,
      sessions: [
        { date: baseDate, time: "08:00", endDate: baseDate, endTime: "12:00" },
      ],
    },
    {
      id: "cift",
      label: "Çift Vardiya",
      icon: SunMoon,
      sessions: [
        { date: baseDate, time: "08:00", endDate: baseDate, endTime: "12:00" },
        { date: baseDate, time: "18:00", endDate: baseDate, endTime: "22:00" },
      ],
    },
    {
      id: "tam-gun",
      label: "Tam Gün",
      icon: Sun,
      sessions: [
        { date: baseDate, time: "08:00", endDate: baseDate, endTime: "17:00" },
      ],
    },
    {
      id: "cok-gunlu",
      label: "Çok Günlü",
      icon: CalendarRange,
      sessions: [
        {
          date: baseDate,
          time: "09:00",
          endDate: addDaysIso(baseDate, 1),
          endTime: "17:00",
        },
      ],
    },
  ];

  function isPresetActive(preset: SchedulePreset): boolean {
    return (
      currentSessions.length === preset.sessions.length &&
      currentSessions.every((session, index) => {
        const expected = preset.sessions[index];
        return (
          session.date === expected.date &&
          session.time === expected.time &&
          session.endDate === expected.endDate &&
          session.endTime === expected.endTime
        );
      })
    );
  }

  function applyPreset(preset: SchedulePreset) {
    const [first, ...rest] = preset.sessions;
    onFieldChange("date", first.date);
    onFieldChange("time", first.time);
    onFieldChange("endDate", first.endDate);
    onFieldChange("endTime", first.endTime);
    onFieldChange("extraSessions", rest);
  }

  const label = screeningScheduleLabel({
    date: values.date,
    time: values.time,
    endDate: values.endDate,
    endTime: values.endTime,
    durationMinutes: Number.parseInt(values.durationMinutes, 10) || 0,
    extraSessions: values.extraSessions,
  });
  const statusMeta = screeningStatusMeta[values.status];

  return (
    <div>
      <h2 className="text-[15px] font-semibold">Planlama</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
        Taramanın tarih aralığını, vardiyalarını, katılımcı sayısını ve konumunu
        belirleyin. Hazır planlardan birini seçerek hızla başlayabilirsiniz.
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Hazır Planlar
        </span>
        {presets.map((preset) => {
          const isActive = isPresetActive(preset);
          const PresetIcon = preset.icon;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              aria-pressed={isActive}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                isActive
                  ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/25"
                  : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300",
              )}
            >
              <PresetIcon className="size-3.5" />
              {preset.label}
            </button>
          );
        })}
      </div>

      <ScreeningSchedulePicker
        values={values}
        durationNumber={durationNumber}
        idPrefix="screening-create"
        onFieldChange={onFieldChange}
      />

      <section
        aria-label="Katılımcı ve konum"
        className="mt-3 rounded-2xl border border-neutral-200 p-3 dark:border-white/10"
      >
        <h3 className="flex items-center gap-2 text-[13px] font-semibold">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <ClipboardList className="size-4" />
          </span>
          Katılımcı, Konum ve Durum
        </h3>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
              className={cn(settingsInputClass, "h-9")}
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
              className={cn(settingsInputClass, "h-9")}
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
              className={cn(settingsSelectClass, "h-9")}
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
            className="sm:col-span-2 lg:col-span-3"
          >
            <Input
              id="screening-create-notes"
              value={values.notes}
              onChange={(event) => onFieldChange("notes", event.target.value)}
              placeholder="İsteğe bağlı notlar"
              className={cn(settingsInputClass, "h-9")}
            />
          </FormField>
        </div>
      </section>

      <div
        aria-label="Plan özeti"
        className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-blue-600/15 bg-gradient-to-r from-blue-600/[0.06] to-transparent px-3.5 py-2.5 text-xs dark:border-blue-400/15 dark:from-blue-400/[0.08]"
      >
        <span className="font-semibold">Plan Özeti</span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5 text-blue-700 dark:text-blue-300" />
          {label.dateLabel}
          <span className="font-medium text-neutral-500 dark:text-neutral-400">
            {label.timeLabel}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="size-3.5 text-blue-700 dark:text-blue-300" />
          Toplam {label.durationLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Layers className="size-3.5 text-blue-700 dark:text-blue-300" />
          {label.sessionCount} vardiya
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Users className="size-3.5 text-blue-700 dark:text-blue-300" />
          {employeeNumber.toLocaleString("tr-TR")} çalışan
        </span>
        <span
          className={cn(
            "ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
            statusMeta.chipClass,
          )}
        >
          <span className={cn("size-1.5 rounded-full", statusMeta.dotClass)} />
          {statusMeta.label}
        </span>
      </div>
    </div>
  );
}
