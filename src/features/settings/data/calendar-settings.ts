import { readStorage, writeStorage } from "@/lib/storage";
export type CalendarMode = "month" | "week";
const key = "osgbhub-calendar-view";
export function loadCalendarMode(): CalendarMode {
  return readStorage(key) === "week" ? "week" : "month";
}
export function saveCalendarMode(value: string) {
  writeStorage(key, value);
}
