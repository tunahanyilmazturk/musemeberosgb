import {
  allScreeningSessions,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import {
  teamStatusMeta,
  type TeamMember,
} from "@/features/team/data/team-data";
export function todaysSessions(screenings: Screening[], day: string) {
  return screenings
    .filter((s) => s.status === "planlandi" || s.status === "devam")
    .flatMap((screening) =>
      allScreeningSessions(screening)
        .filter(
          (session) =>
            session.date <= day &&
            session.endDate + "T" + session.endTime > day + "T00:00",
        )
        .map((session) => ({ screening, session })),
    );
}
export function availability(
  member: TeamMember,
  sessions: ReturnType<typeof todaysSessions>,
  now: string,
) {
  if (member.status !== "aktif") return teamStatusMeta[member.status];
  let upcoming = false;
  for (const { screening, session } of sessions) {
    if (
      screening.assignedTeam !== member.name &&
      !screening.teamMembers?.includes(member.name)
    )
      continue;
    if (session.endDate + "T" + session.endTime <= now) continue;
    if (session.date + "T" + session.time <= now)
      return { label: "Görevde", dotClass: "bg-blue-500" };
    upcoming = true;
  }
  return upcoming
    ? { label: "Bugün görevli", dotClass: "bg-amber-500" }
    : { label: "Müsait", dotClass: "bg-emerald-500" };
}
