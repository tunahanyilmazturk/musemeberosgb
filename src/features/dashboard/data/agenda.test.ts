import { it, expect } from "vitest";
import { fieldAgenda } from "./agenda";
import {
  demoScreenings,
  type Screening,
} from "@/features/screenings/data/screenings-data";
const shift: Screening = {
  ...demoScreenings[0],
  date: "2026-12-17",
  time: "11:00",
  endDate: "2026-12-17",
  endTime: "12:00",
  status: "planlandi",
  extraSessions: [],
};
it("geçmiş oturum ile devam eden ve yaklaşan vardiyaları ayırır", () => {
  const list = fieldAgenda(
    [
      {
        ...shift,
        id: 2,
        extraSessions: [
          {
            date: "2026-12-18",
            time: "10:00",
            endDate: "2026-12-18",
            endTime: "11:00",
          },
        ],
      },
      { ...shift, id: 1 },
      { ...shift, id: 3, status: "iptal" },
      { ...shift, id: 4, status: "tamamlandi" },
    ],
    "2026-12-17T12:00",
  );
  expect(list.today).toHaveLength(2);
  expect(list.overdue.map((item) => item.screening.id)).toEqual([1]);
  expect(list.upcoming.map((item) => item.screening.id)).toEqual([2]);
});
it("dünden devam eden taramayı günün planında gösterir", () => {
  const list = fieldAgenda(
    [{ ...shift, date: "2026-12-16" }],
    "2026-12-17T09:00",
  );
  expect(list.today).toHaveLength(1);
  expect(list.upcoming).toHaveLength(1);
  expect(list.overdue).toHaveLength(0);
});
