import {
  allScreeningSessions,
  type Screening,
} from "@/features/screenings/data/screenings-data";
export function fieldAgenda(screenings: Screening[], now: string) {
  const day = now.slice(0, 10);
  const sessions = screenings
    .filter((s) => s.status === "planlandi" || s.status === "devam")
    .flatMap((screening) =>
      allScreeningSessions(screening).map((session) => ({
        screening,
        session,
        start: session.date + "T" + session.time,
        end: session.endDate + "T" + session.endTime,
      })),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
  const lastByScreening = new Map(
    sessions.map((item) => [item.screening.id, item]),
  );
  return {
    upcoming: sessions.filter((item) => item.end > now),
    today: sessions.filter(
      (item) => item.start.slice(0, 10) <= day && item.end > day + "T00:00",
    ),
    overdue: [...lastByScreening.values()]
      .filter((item) => item.end <= now)
      .sort((a, b) => b.end.localeCompare(a.end)),
  };
}
