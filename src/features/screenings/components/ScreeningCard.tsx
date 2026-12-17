import { Clock, FileDown, MapPin, Pencil, Users } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  screeningScheduleLabel,
  screeningStatusMeta,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

export function ScreeningCard({
  screening,
  selected = false,
  onToggleSelect,
  onView,
  onEdit,
  onPdf,
}: {
  screening: Screening;
  selected?: boolean;
  onToggleSelect?: (screening: Screening) => void;
  onView: (screening: Screening) => void;
  onEdit: (screening: Screening) => void;
  onPdf?: (screening: Screening) => void;
}) {
  const meta = screeningStatusMeta[screening.status];
  const date = new Date(`${screening.date}T00:00:00`);
  const schedule = screeningScheduleLabel(screening);

  return (
    <article
      className={cn(
        cardClass,
        "relative flex min-w-0 flex-col p-3 sm:p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
        selected &&
          "border-blue-600 ring-2 ring-blue-600/30 dark:border-blue-400 dark:ring-blue-400/30",
      )}
    >
      {onToggleSelect ? (
        <SelectionCheckbox
          checked={selected}
          onToggle={() => onToggleSelect(screening)}
          label={`Taramayı seç: ${screening.title}`}
          className="absolute -left-1.5 -top-1.5 z-10 size-6 shadow-md"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
          <span className="text-base font-bold leading-none">
            {date.getDate()}
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase leading-none">
            {date.toLocaleDateString("tr-TR", { month: "short" })}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate">
            <button
              type="button"
              onClick={() => onView(screening)}
              title="Detayı görüntüle"
              className="block w-full truncate rounded text-left text-[15px] font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
            >
              {screening.title}
            </button>
          </h3>
          <div className="mt-0.5 flex flex-col items-start sm:flex-row sm:items-center gap-2">
            <p className="min-w-0 max-w-full sm:flex-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
              {screening.companyName}
            </p>
            {screening.code ? (
              <span className="shrink-0 font-mono text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                {screening.code}
              </span>
            ) : null}
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
            meta.chipClass,
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>
      </div>

      <div className="mt-3.5 space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <p className="flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0" />
          <span className="truncate">
            {schedule.timeLabel} • {schedule.durationLabel}
          </span>
        </p>
        <p className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{screening.location || "—"}</span>
        </p>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[11px] text-neutral-500 dark:border-white/5 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-3.5" />
          {screening.employeeCount.toLocaleString("tr-TR")} çalışan
        </span>
        <span className="truncate">{screening.assignedTeam || "—"}</span>
      </div>

      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onView(screening)}
          className="h-9 flex-1 rounded-xl text-[13px]"
        >
          Görüntüle
        </Button>
        {onPdf ? (
          <button
            type="button"
            onClick={() => onPdf(screening)}
            aria-label="PDF görüntüle"
            title="PDF görüntüle"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            <FileDown className="size-4" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onEdit(screening)}
          aria-label="Taramayı düzenle"
          title="Düzenle"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          <Pencil className="size-4" />
        </button>
      </div>
    </article>
  );
}
