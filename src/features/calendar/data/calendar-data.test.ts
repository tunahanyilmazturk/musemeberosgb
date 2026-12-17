import { it, expect } from "vitest";
import {
  demoScreenings,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import {
  movePeriod,
  calendarDates,
  calendarSessions,
  dayTime,
  sessionsOn,
  nextVisits,
} from "./calendar-data";

it("ay değişiminde geçerli son günü seçer", () => {
  expect(movePeriod("2028-01-31", "month", 1)).toBe("2028-02-29");
  expect(movePeriod("2026-01-24", "month", -1)).toBe("2025-12-24");
  expect(movePeriod("2026-12-28", "week", 1)).toBe("2027-01-04");
});
it("pazartesi ile başlar ve yalnızca gereken haftaları gösterir", () => {
  expect(calendarDates("2026-08-01", "month")).toHaveLength(42);
  expect(calendarDates("2026-12-31", "month")).toHaveLength(35);
  expect(calendarDates("2021-02-01", "month")).toHaveLength(28);
  expect(calendarDates("2026-12-31", "week")[0]).toBe("2026-12-28");
});
const event: Screening = {
  ...demoScreenings[0],
  date: "2026-12-17",
  time: "22:00",
  endDate: "2026-12-18",
  endTime: "00:00",
  status: "planlandi",
  extraSessions: [
    {
      date: "2026-12-19",
      time: "22:00",
      endDate: "2026-12-20",
      endTime: "02:00",
    },
  ],
};
it("gece yarısında biten vardiyayı ertesi güne taşımaz", () => {
  const events = calendarSessions([event]);
  expect(sessionsOn(events, "2026-12-18")).toHaveLength(0);
  expect(dayTime(events[1], "2026-12-20")).toBe("00:00 – 02:00");
  expect(dayTime(events[1], "2026-12-19")).toBe("22:00 – 24:00");
});
it("sonraki vardiyayı bulur ve iptalleri yaklaşanlara eklemez", () => {
  const events = calendarSessions([
    event,
    { ...event, id: 909, status: "iptal" },
  ]);
  const visits = nextVisits(events, "2026-12-18T08:00");
  expect(visits).toHaveLength(1);
  expect(visits[0].session.date).toBe("2026-12-19");
});
