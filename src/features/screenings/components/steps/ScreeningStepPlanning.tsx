import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import {
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

const durationPresets = [60, 120, 180, 240, 300];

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
  return (
    <div>
      <h2 className="text-[15px] font-semibold">Planlama</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Taramanın tarihini, saatini, süresini, konumunu ve katılımcı sayısını
        belirleyin.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <FormField label="Tarih" htmlFor="screening-create-date">
          <Input
            id="screening-create-date"
            type="date"
            value={values.date}
            onChange={(event) => onFieldChange("date", event.target.value)}
            className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
          />
        </FormField>
        <FormField label="Saat" htmlFor="screening-create-time">
          <Input
            id="screening-create-time"
            type="time"
            value={values.time}
            onChange={(event) => onFieldChange("time", event.target.value)}
            className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
          />
        </FormField>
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
        <FormField
          label="Süre (dk)"
          htmlFor="screening-create-duration"
          error={
            durationNumber <= 0 ? "Süre 0'dan büyük olmalıdır." : undefined
          }
        >
          <Input
            id="screening-create-duration"
            type="number"
            min={0}
            inputMode="numeric"
            value={values.durationMinutes}
            onChange={(event) =>
              onFieldChange("durationMinutes", event.target.value)
            }
            placeholder="120"
            className={settingsInputClass}
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {durationPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onFieldChange("durationMinutes", String(preset))}
                aria-pressed={values.durationMinutes === String(preset)}
                className={cn(
                  "h-7 rounded-full px-3 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  values.durationMinutes === String(preset)
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                    : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                {preset} dk
              </button>
            ))}
          </div>
        </FormField>
        <FormField label="Konum" htmlFor="screening-create-location">
          <Input
            id="screening-create-location"
            value={values.location}
            onChange={(event) => onFieldChange("location", event.target.value)}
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
            rows={4}
            value={values.notes}
            onChange={(event) => onFieldChange("notes", event.target.value)}
            placeholder="İsteğe bağlı notlar"
            className={cn(settingsTextareaClass, "resize-none")}
          />
        </FormField>
      </div>
    </div>
  );
}
