import { Clock3, Plus, Trash2 } from "lucide-react";

import { FormField } from "@/components/layout/FormField";
import { Input } from "@/components/ui/input";
import {
  isScheduleSessionsValid,
  scheduleDurationMinutes,
  scheduleEnd,
  syncScheduleEnd,
  type ScreeningScheduleSession,
} from "@/features/screenings/data/screenings-data";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ScreeningExtraSessionsEditor({
  primary,
  extras,
  fallbackMinutes,
  idPrefix,
  onChange,
}: {
  primary: ScreeningScheduleSession;
  extras: ScreeningScheduleSession[];
  fallbackMinutes: number;
  idPrefix: string;
  onChange: (extras: ScreeningScheduleSession[]) => void;
}) {
  const fallback = Math.max(60, fallbackMinutes || 240);
  const allSessions = [primary, ...extras];
  const durationsOk =
    primary.date !== "" &&
    primary.time !== "" &&
    scheduleDurationMinutes(
      primary.date,
      primary.time,
      primary.endDate || primary.date,
      primary.endTime || primary.time,
    ) > 0 &&
    extras.every(
      (session) =>
        session.date !== "" &&
        session.time !== "" &&
        scheduleDurationMinutes(
          session.date,
          session.time,
          session.endDate || session.date,
          session.endTime || session.time,
        ) > 0,
    );
  const hasOverlap =
    extras.length > 0 && durationsOk && !isScheduleSessionsValid(allSessions);

  function addExtra() {
    const chain = extras.length > 0 ? extras[extras.length - 1] : primary;
    const startDate = chain.endDate || chain.date || todayIso();
    const startTime = chain.endTime || chain.time || "18:00";
    const end = scheduleEnd(startDate, startTime, fallback);
    onChange([
      ...extras,
      {
        date: startDate,
        time: startTime,
        endDate: end.endDate,
        endTime: end.endTime,
      },
    ]);
  }

  function removeExtra(index: number) {
    onChange(extras.filter((_, i) => i !== index));
  }

  function updateExtra(
    index: number,
    patch: Partial<ScreeningScheduleSession>,
  ) {
    onChange(
      extras.map((session, i) => {
        if (i !== index) {
          return session;
        }
        const merged = { ...session, ...patch };
        const synced = syncScheduleEnd(
          merged.date,
          merged.time,
          merged.endDate,
          merged.endTime,
          fallback,
        );
        return synced
          ? { ...merged, endDate: synced.endDate, endTime: synced.endTime }
          : merged;
      }),
    );
  }

  const fieldClass = cn(settingsInputClass, "h-9 dark:[color-scheme:dark]");

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <Clock3 className="size-3.5 text-blue-700 dark:text-blue-300" />
          Ekstra Saat Aralıkları
          {extras.length > 0 ? (
            <span className="rounded-full bg-blue-600/10 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              +{extras.length} vardiya
            </span>
          ) : null}
        </p>
        <button
          type="button"
          onClick={addExtra}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-blue-600/40 bg-blue-600/[0.05] px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:border-blue-600 hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:text-blue-300 dark:hover:border-blue-300"
        >
          <Plus className="size-3" />
          Saat Aralığı Ekle
        </button>
      </div>

      {extras.length === 0 ? (
        <p className="mt-1.5 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400 [@media(max-height:1000px)]:hidden">
          Sabah başlayıp akşam devam eden vardiyalar gibi birden fazla çalışma
          aralığı varsa ekleyin; toplam süre hepsinin toplamıdır.
        </p>
      ) : null}

      {hasOverlap ? (
        <p className="mt-1.5 text-[11px] font-medium text-red-600 dark:text-red-300">
          Saat aralıkları birbiriyle çakışıyor; lütfen kontrol edin.
        </p>
      ) : null}

      {extras.length > 0 ? (
        <div className="mt-2 space-y-2">
          {extras.map((session, index) => {
            const invalid =
              session.date === "" ||
              session.time === "" ||
              scheduleDurationMinutes(
                session.date,
                session.time,
                session.endDate || session.date,
                session.endTime || session.time,
              ) <= 0;
            return (
              <div
                key={`${idPrefix}-${index}`}
                className={cn(
                  "relative rounded-xl border p-2.5",
                  invalid
                    ? "border-red-300 bg-red-50/40 dark:border-red-400/30 dark:bg-red-400/5"
                    : "border-neutral-200 bg-white/70 dark:border-white/10 dark:bg-white/[0.03]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Ekstra Aralık {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeExtra(index)}
                    aria-label={`Ekstra aralığı kaldır: ${index + 1}`}
                    className="flex size-6.5 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>

                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <FormField
                    label="Başlangıç tarihi"
                    htmlFor={`${idPrefix}-${index}-date`}
                  >
                    <Input
                      id={`${idPrefix}-${index}-date`}
                      type="date"
                      value={session.date}
                      onChange={(event) =>
                        updateExtra(index, { date: event.target.value })
                      }
                      className={fieldClass}
                    />
                  </FormField>
                  <FormField
                    label="Bitiş tarihi"
                    htmlFor={`${idPrefix}-${index}-end-date`}
                  >
                    <Input
                      id={`${idPrefix}-${index}-end-date`}
                      type="date"
                      value={session.endDate}
                      min={session.date || undefined}
                      onChange={(event) =>
                        updateExtra(index, { endDate: event.target.value })
                      }
                      className={fieldClass}
                    />
                  </FormField>
                  <FormField
                    label="Başlangıç saati"
                    htmlFor={`${idPrefix}-${index}-time`}
                  >
                    <Input
                      id={`${idPrefix}-${index}-time`}
                      type="time"
                      value={session.time}
                      onChange={(event) =>
                        updateExtra(index, { time: event.target.value })
                      }
                      className={fieldClass}
                    />
                  </FormField>
                  <FormField
                    label="Bitiş saati"
                    htmlFor={`${idPrefix}-${index}-end-time`}
                    error={
                      invalid
                        ? "Bitiş, başlangıçtan sonra olmalıdır."
                        : undefined
                    }
                  >
                    <Input
                      id={`${idPrefix}-${index}-end-time`}
                      type="time"
                      value={session.endTime}
                      onChange={(event) =>
                        updateExtra(index, { endTime: event.target.value })
                      }
                      className={fieldClass}
                    />
                  </FormField>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
