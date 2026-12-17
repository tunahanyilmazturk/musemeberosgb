import { useEffect, useMemo, useState } from "react";
import {
  loadScreenings,
  type ScreeningStatus,
} from "@/features/screenings/data/screenings-data";
import { loadCalendarMode } from "@/features/settings/data/calendar-settings";
import { todayIso } from "@/lib/format";
import {
  calendarDates,
  calendarSessions,
  movePeriod,
  nextVisits,
  sessionsOn,
} from "./data/calendar-data";

export function useCalendar() {
  const [selected, select] = useState(todayIso);
  const [mode, setMode] = useState(loadCalendarMode);
  const [status, setStatus] = useState<ScreeningStatus | "all">("all");
  const [events] = useState(() => calendarSessions(loadScreenings()));
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const today = todayIso();
  const dates = useMemo(() => calendarDates(selected, mode), [selected, mode]);
  const days = useMemo(
    () =>
      dates.map((iso) => ({
        iso,
        events: sessionsOn(events, iso),
        inPeriod: mode === "week" || iso.slice(0, 7) === selected.slice(0, 7),
      })),
    [dates, events, mode, selected],
  );
  const period = [
    ...new Map(
      days
        .filter((day) => day.inPeriod)
        .flatMap((day) =>
          day.events.map(({ screening }) => [screening.id, screening] as const),
        ),
    ).values(),
  ];
  const selectedEvents = days.find((day) => day.iso === selected)?.events ?? [];
  const upcoming = nextVisits(
    events,
    today + "T" + clock.toTimeString().slice(0, 5),
  );
  return {
    today,
    mode,
    setMode,
    selected,
    select,
    days,
    period,
    status,
    setStatus,
    selectedEvents,
    upcoming,
    move: (step: number) => select(movePeriod(selected, mode, step)),
  };
}
export type CalendarModel = ReturnType<typeof useCalendar>;
