import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningSchedulePicker } from "@/features/screenings/components/steps/ScreeningSchedulePicker";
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
  return (
    <div>
      <h2 className="text-[15px] font-semibold">Planlama</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Taramanın başlangıç ve bitiş tarihini, saatlerini, konumunu ve katılımcı
        sayısını belirleyin.
      </p>

      <ScreeningSchedulePicker
        values={values}
        durationNumber={durationNumber}
        idPrefix="screening-create"
        onFieldChange={onFieldChange}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
            rows={3}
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
