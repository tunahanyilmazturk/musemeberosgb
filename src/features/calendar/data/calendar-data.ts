import {
  allScreeningSessions,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import type { CalendarMode } from "@/features/settings/data/calendar-settings";
import { addDaysIso } from "@/lib/format";

export const calendarDate = (iso: string) => new Date(iso + "T12:00:00");
const mondayOffset = (iso: string) => (calendarDate(iso).getDay() + 6) % 7;
const monthStart = (iso: string) => iso.slice(0, 7) + "-01";
export function movePeriod(iso: string, mode: CalendarMode, step: number) {
  if (mode === "week") return addDaysIso(iso, step * 7);
  const date = calendarDate(iso);
  const target = new Date(date.getFullYear(), date.getMonth() + step, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  const month = String(target.getMonth() + 1).padStart(2, "0");
  const day = String(Math.min(date.getDate(), lastDay)).padStart(2, "0");
  return `${target.getFullYear()}-${month}-${day}`;
}
export function calendarDates(iso: string, mode: CalendarMode) {
  const first = mode === "week" ? iso : monthStart(iso);
  const offset = mondayOffset(first);
  const last = calendarDate(addDaysIso(movePeriod(first, "month", 1), -1));
  const count =
    mode === "week" ? 7 : Math.ceil((offset + last.getDate()) / 7) * 7;
  return Array.from({ length: count }, (_, i) => addDaysIso(first, i - offset));
}

export function calendarSessions(screenings: Screening[]) {
  return screenings
    .flatMap((screening) =>
      allScreeningSessions(screening).map((session) => ({
        screening,
        session,
        start: session.date + "T" + session.time,
        end: session.endDate + "T" + session.endTime,
      })),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
}
export type CalendarSession = ReturnType<typeof calendarSessions>[number];
export function sessionsOn(events: CalendarSession[], iso: string) {
  return events.filter(
    (event) => event.session.date <= iso && event.end > iso + "T00:00",
  );
}
export function dayTime({ session }: CalendarSession, iso: string) {
  const start = session.date < iso ? "00:00" : session.time;
  const end = session.endDate > iso ? "24:00" : session.endTime;
  return start + " – " + end;
}
export function nextVisits(events: CalendarSession[], now: string) {
  const seen = new Set<number>();
  return events
    .filter(({ screening, end }) => {
      if (
        end <= now ||
        seen.has(screening.id) ||
        !["planlandi", "devam"].includes(screening.status)
      )
        return false;
      seen.add(screening.id);
      return true;
    })
    .slice(0, 4);
}
