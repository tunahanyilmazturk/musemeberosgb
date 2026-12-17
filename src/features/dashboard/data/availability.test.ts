import { describe, it, expect } from "vitest";
import {
  demoScreenings,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { demoTeam } from "@/features/team/data/team-data";
import { availability, todaysSessions } from "./availability";
const day = "2026-12-17";
const member = demoTeam[0];
const shift: Screening = {
  ...demoScreenings[0],
  status: "planlandi",
  assignedTeam: "Başka üye",
  teamMembers: [member.name],
  date: "2026-12-16",
  time: "23:30",
  endDate: day,
  endTime: "01:00",
  durationMinutes: 90,
  extraSessions: [{ date: day, time: "10:00", endDate: day, endTime: "12:00" }],
};
describe("Günlük görev durumu", () => {
  it("gece vardiyasını, aradaki boşluğu ve bitiş saatini ayırır", () => {
    const sessions = todaysSessions([shift], day);
    const at = (time: string) =>
      availability(member, sessions, day + "T" + time).label;
    expect(at("00:30")).toBe("Görevde");
    expect(at("01:00")).toBe("Bugün görevli");
    expect(at("10:00")).toBe("Görevde");
    expect(at("12:00")).toBe("Müsait");
  });
  it("iptal ve tamamlanan taramaları dışarıda tutar ve izni korur", () => {
    expect(
      todaysSessions(
        [
          { ...shift, status: "iptal" },
          { ...shift, status: "tamamlandi" },
        ],
        day,
      ),
    ).toHaveLength(0);
    expect(
      availability(
        { ...member, status: "izinli" },
        todaysSessions([shift], day),
        day + "T10:00",
      ).label,
    ).toBe("İzinli");
  });
});
