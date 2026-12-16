import { useMemo, useState } from "react";

import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  allScreeningSessions,
  formatScreeningDate,
  loadScreenings,
  screeningScheduleLabel,
  screeningStatusMeta,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

const weekdayLabels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function isoOf(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function CalendarPage({
  onOpenScreening,
}: {
  onOpenScreening?: (screeningId: number) => void;
} = {}) {
  const today = new Date();
  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedIso, setSelectedIso] = useState(todayIso());
  const [screenings] = useState<Screening[]>(loadScreenings);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, Screening[]>();
    screenings.forEach((screening) => {
      allScreeningSessions(screening).forEach((session) => {
        const start = new Date(`${session.date}T00:00:00`);
        const end = new Date(`${session.endDate}T00:00:00`);
        for (
          let day = new Date(start), guard = 0;
          day <= end && guard < 62;
          day.setDate(day.getDate() + 1), guard++
        ) {
          const iso = isoOf(day);
          const list = map.get(iso) ?? [];
          if (!list.some((item) => item.id === screening.id)) {
            list.push(screening);
          }
          map.set(iso, list);
        }
      });
    });
    return map;
  }, [screenings]);

  const cells = useMemo(() => {
    const firstOfMonth = new Date(view.year, view.month, 1);
    const offset = (firstOfMonth.getDay() + 6) % 7;
    const start = new Date(view.year, view.month, 1 - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + index,
      );
      return {
        date,
        iso: isoOf(date),
        inMonth: date.getMonth() === view.month,
      };
    });
  }, [view]);

  const monthLabelRaw = new Date(view.year, view.month, 1).toLocaleDateString(
    "tr-TR",
    { month: "long", year: "numeric" },
  );
  const monthLabel =
    monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1);

  const selectedDateLabel = (() => {
    const date = new Date(`${selectedIso}T00:00:00`);
    const raw = date.toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  })();

  const selectedEvents = eventsByDate.get(selectedIso) ?? [];

  const upcoming = useMemo(() => {
    const todayKey = todayIso();
    return screenings
      .filter(
        (screening) =>
          screening.date >= todayKey &&
          (screening.status === "planlandi" || screening.status === "devam"),
      )
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 4);
  }, [screenings]);

  function goToday() {
    const now = new Date();
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedIso(todayIso());
  }

  const navButtonClass =
    "flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Takvim
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Tarama planınızı aylık görünümde takip edin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={goToday}
            className="h-9 rounded-xl"
          >
            Bugün
          </Button>
          <button
            type="button"
            onClick={() =>
              setView((current) => shiftMonth(current.year, current.month, -1))
            }
            aria-label="Önceki ay"
            className={navButtonClass}
          >
            <ChevronLeft className="size-4" />
          </button>
          <p className="min-w-36 text-center text-sm font-semibold">
            {monthLabel}
          </p>
          <button
            type="button"
            onClick={() =>
              setView((current) => shiftMonth(current.year, current.month, 1))
            }
            aria-label="Sonraki ay"
            className={navButtonClass}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto xl:grid-cols-3">
        <section className={cn(cardClass, "p-3 sm:p-4 xl:col-span-2")}>
          <div className="grid grid-cols-7 gap-1.5">
            {weekdayLabels.map((label) => (
              <div
                key={label}
                className="py-1 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500"
              >
                {label}
              </div>
            ))}
            {cells.map((cell) => {
              const events = eventsByDate.get(cell.iso) ?? [];
              const isToday = cell.iso === todayIso();
              const isSelected = cell.iso === selectedIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedIso(cell.iso)}
                  aria-pressed={isSelected}
                  aria-label={`${formatScreeningDate(cell.iso)}${events.length ? `, ${events.length} tarama` : ""}`}
                  className={cn(
                    "flex h-16 flex-col items-start rounded-xl p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 sm:h-24",
                    isSelected
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "hover:bg-neutral-100 dark:hover:bg-white/5",
                    !cell.inMonth &&
                      !isSelected &&
                      "text-neutral-300 dark:text-neutral-600",
                    cell.inMonth &&
                      !isSelected &&
                      "text-neutral-800 dark:text-neutral-100",
                    isToday &&
                      !isSelected &&
                      "ring-2 ring-blue-600/50 dark:ring-blue-400/60",
                  )}
                >
                  <span className="text-xs font-semibold">
                    {cell.date.getDate()}
                  </span>
                  {events.length > 0 ? (
                    <span className="mt-1 hidden w-full flex-col gap-1 sm:flex">
                      {events.slice(0, 2).map((event) => (
                        <span
                          key={event.id}
                          className={cn(
                            "truncate rounded-md px-1.5 py-0.5 text-[9px] font-medium leading-4",
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                          )}
                        >
                          {event.companyName}
                        </span>
                      ))}
                      {events.length > 2 ? (
                        <span
                          className={cn(
                            "px-1.5 text-[9px] leading-4",
                            isSelected
                              ? "text-white/80"
                              : "text-neutral-400 dark:text-neutral-500",
                          )}
                        >
                          +{events.length - 2} daha
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  {events.length > 0 ? (
                    <span className="mt-auto flex gap-1 sm:hidden">
                      {events.slice(0, 3).map((event) => (
                        <span
                          key={event.id}
                          className={cn(
                            "size-1.5 rounded-full",
                            isSelected
                              ? "bg-white"
                              : "bg-blue-600 dark:bg-blue-400",
                          )}
                        />
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className={cn(cardClass, "p-4 sm:p-5")}>
            <h2 className="text-[15px] font-semibold">Günün Gündemi</h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {selectedDateLabel}
            </p>

            {selectedEvents.length > 0 ? (
              <ul className="mt-3.5 space-y-2">
                {selectedEvents.map((screening) => {
                  const meta = screeningStatusMeta[screening.status];
                  return (
                    <li
                      key={screening.id}
                      onClick={
                        onOpenScreening
                          ? () => onOpenScreening(screening.id)
                          : undefined
                      }
                      title={onOpenScreening ? "Tarama detayını aç" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                        onOpenScreening &&
                          "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                      )}
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        <CalendarDays className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {screening.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          <Clock className="size-3 shrink-0" />
                          {screeningScheduleLabel(screening).timeLabel} •{" "}
                          {screening.companyName}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          meta.chipClass,
                        )}
                      >
                        {meta.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3.5 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                Bu güne planlanmış tarama bulunmuyor.
              </p>
            )}
          </section>

          <section className={cn(cardClass, "p-4 sm:p-5")}>
            <h2 className="text-[15px] font-semibold">Yaklaşan Taramalar</h2>
            {upcoming.length > 0 ? (
              <ul className="mt-3.5 space-y-2">
                {upcoming.map((screening) => {
                  const date = new Date(`${screening.date}T00:00:00`);
                  return (
                    <li
                      key={screening.id}
                      onClick={
                        onOpenScreening
                          ? () => onOpenScreening(screening.id)
                          : undefined
                      }
                      title={onOpenScreening ? "Tarama detayını aç" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-1 py-1",
                        onOpenScreening &&
                          "cursor-pointer transition hover:bg-neutral-50 dark:hover:bg-white/5",
                      )}
                    >
                      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        <span className="text-sm font-bold leading-none">
                          {date.getDate()}
                        </span>
                        <span className="mt-0.5 text-[9px] font-medium uppercase leading-none">
                          {date.toLocaleDateString("tr-TR", { month: "short" })}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {screening.title}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {screening.companyName} •{" "}
                          {screeningScheduleLabel(screening).timeLabel}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3.5 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                Yaklaşan planlanmış tarama bulunmuyor.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
