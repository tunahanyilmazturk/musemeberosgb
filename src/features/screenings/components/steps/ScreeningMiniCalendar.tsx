import { useMemo, useState } from "react";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { formatScreeningDate } from "@/features/screenings/data/screenings-data";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

const weekdayLabels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function isoOf(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function monthKeyOf(iso: string): string | null {
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  return match ? `${match[1]}-${match[2]}` : null;
}

export function ScreeningMiniCalendar({
  startDate,
  endDate,
  extraRanges,
  onSelectDate,
}: {
  startDate: string;
  endDate: string;
  extraRanges?: { startDate: string; endDate: string }[];
  onSelectDate: (iso: string) => void;
}) {
  const initialMonth =
    monthKeyOf(startDate) ?? monthKeyOf(todayIso()) ?? "2026-01";
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [prevStart, setPrevStart] = useState(startDate);

  if (prevStart !== startDate) {
    setPrevStart(startDate);
    const nextMonth = monthKeyOf(startDate);
    if (nextMonth) {
      setViewMonth(nextMonth);
    }
  }

  const [year, month] = viewMonth.split("-").map(Number);

  const cells = useMemo(() => {
    const firstOfMonth = new Date(year, month - 1, 1);
    const offset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
    const start = new Date(year, month - 1, 1 - offset);
    return Array.from({ length: totalCells }, (_, index) => {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + index,
      );
      return {
        date,
        iso: isoOf(date),
        inMonth: date.getMonth() === month - 1,
      };
    });
  }, [year, month]);

  const monthLabelRaw = new Date(year, month - 1, 1).toLocaleDateString(
    "tr-TR",
    {
      month: "long",
      year: "numeric",
    },
  );
  const monthLabel =
    monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1);

  function shiftMonth(delta: number) {
    const next = new Date(year, month - 1 + delta, 1);
    setViewMonth(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`,
    );
  }

  const rangeEnd = endDate || startDate;
  const hasRange = startDate !== "" && rangeEnd >= startDate;
  const dayCount = hasRange
    ? Math.round(
        (new Date(`${rangeEnd}T00:00:00`).getTime() -
          new Date(`${startDate}T00:00:00`).getTime()) /
          86_400_000,
      ) + 1
    : 0;

  const navButtonClass =
    "flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <CalendarDays className="size-3.5" />
          </span>
          <p className="truncate text-[13px] font-semibold">{monthLabel}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Önceki ay"
            className={navButtonClass}
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Sonraki ay"
            className={navButtonClass}
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1">
        {weekdayLabels.map((label) => (
          <div
            key={label}
            className="py-0.5 text-center text-[10px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500"
          >
            {label}
          </div>
        ))}
        {cells.map((cell) => {
          const isStart = cell.iso === startDate;
          const isEnd = cell.iso === rangeEnd && hasRange;
          const inRange =
            hasRange && cell.iso > startDate && cell.iso < rangeEnd && !isEnd;
          const isSingle = isStart && isEnd;
          const isToday = cell.iso === todayIso();
          const inExtraRange = (extraRanges ?? []).some(
            (range) =>
              range.startDate !== "" &&
              cell.iso >= range.startDate &&
              cell.iso <= (range.endDate || range.startDate),
          );
          const isExtraEdge = (extraRanges ?? []).some(
            (range) =>
              cell.iso === range.startDate ||
              cell.iso === (range.endDate || range.startDate),
          );
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(cell.iso)}
              aria-pressed={isStart}
              aria-label={`${formatScreeningDate(cell.iso)} tarihini seç`}
              className={cn(
                "flex h-7 items-center justify-center rounded-lg text-[11px] font-medium tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 [@media(max-height:1000px)]:h-6",
                isStart || isEnd || isExtraEdge
                  ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25"
                  : inRange || inExtraRange
                    ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                    : cell.inMonth
                      ? "text-neutral-700 hover:bg-neutral-200/70 dark:text-neutral-200 dark:hover:bg-white/10"
                      : "text-neutral-300 hover:bg-neutral-200/50 dark:text-neutral-600 dark:hover:bg-white/5",
                isToday &&
                  !isStart &&
                  !isEnd &&
                  "ring-1 ring-blue-600/50 dark:ring-blue-400/60",
                isStart && !isSingle && "rounded-r-none",
                isEnd && !isSingle && "rounded-l-none",
              )}
            >
              {cell.date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="mt-2 rounded-xl bg-white px-2.5 py-1.5 text-[11px] leading-4 text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
        {hasRange ? (
          dayCount > 1 ? (
            <>
              <span className="font-semibold text-blue-700 dark:text-blue-300">
                {dayCount} gün
              </span>{" "}
              • {formatScreeningDate(startDate)} –{" "}
              {formatScreeningDate(rangeEnd)}
            </>
          ) : (
            <>
              Seçili gün:{" "}
              <span className="font-semibold text-blue-700 dark:text-blue-300">
                {formatScreeningDate(startDate)}
              </span>
            </>
          )
        ) : (
          "Başlangıç tarihini seçmek için bir güne tıklayın."
        )}
      </div>
    </div>
  );
}
