import {
  screeningStatusMeta,
  type ScreeningStatus,
} from "@/features/screenings/data/screenings-data";
import { calendarDate, dayTime } from "../data/calendar-data";
import type { CalendarModel } from "../useCalendar";
const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const filters = ["all", "planlandi", "devam", "tamamlandi", "iptal"] as const;
function statusLabel(status: ScreeningStatus | "all") {
  if (status === "all") return "Tümü";
  if (status === "iptal") return "İptal";
  return screeningStatusMeta[status].label;
}
export function CalendarGrid({ model }: { model: CalendarModel }) {
  const { mode, days, period, today, selected, select, status, setStatus } =
    model;
  const week = mode === "week";
  return (
    <section
      className="calendar-sheet calendar-surface"
      aria-label={week ? "Haftalık takvim" : "Aylık takvim"}
    >
      <div className="calendar-filters" aria-label="Takvim durum filtreleri">
        {filters.map((key) => (
          <button
            type="button"
            key={key}
            data-status={key}
            aria-pressed={status === key}
            onClick={() => setStatus(status === key ? "all" : key)}
          >
            {key !== "all" && <span className="calendar-dot" />}
            {statusLabel(key)}
            <b>
              {key === "all"
                ? period.length
                : period.filter((s) => s.status === key).length}
            </b>
          </button>
        ))}
      </div>
      {!week && (
        <div className="calendar-weekdays">
          {weekdays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      )}
      <div
        className={week ? "calendar-week" : "calendar-month"}
        style={{
          gridTemplateRows:
            "repeat(" + (week ? 7 : days.length / 7) + ", minmax(0,1fr))",
        }}
      >
        {days.map(({ iso, events, inPeriod }, index) => {
          const date = calendarDate(iso);
          const matching = events.filter(
            ({ screening }) => status === "all" || screening.status === status,
          );
          const limit = week ? 2 : 1;
          const label = date.toLocaleDateString("tr-TR", { dateStyle: "full" });
          const dayAriaLabel =
            matching.length > 0
              ? label + ", " + matching.length + " vardiya"
              : label;
          return (
            <button
              key={iso}
              type="button"
              className="calendar-day"
              onClick={() => select(iso)}
              aria-current={iso === today ? "date" : undefined}
              aria-pressed={selected === iso}
              data-outside={!inPeriod}
              data-weekend={index % 7 >= 5}
              aria-label={dayAriaLabel}
              title={[
                label,
                ...matching.map(
                  (event) =>
                    dayTime(event, iso) + " · " + event.screening.companyName,
                ),
              ].join("\n")}
            >
              <span className="cal-number">
                <b>{date.getDate()}</b>
                {week && (
                  <span>
                    {date.toLocaleDateString("tr-TR", { month: "short" })} ·{" "}
                    {weekdays[index]}
                  </span>
                )}
                {matching.length > limit && (
                  <small>+{matching.length - limit}</small>
                )}
              </span>
              {matching.length > 0 && (
                <span className="cal-events">
                  {matching.slice(0, limit).map((event, i) => (
                    <span
                      key={i}
                      data-status={event.screening.status}
                      className="cal-event"
                    >
                      <strong>{event.screening.companyName}</strong>
                      <span>
                        {week
                          ? dayTime(event, iso)
                          : event.session.date < iso
                            ? "Devam"
                            : event.session.time}
                      </span>
                      {week && (
                        <span className="cal-team">
                          {event.screening.assignedTeam}
                        </span>
                      )}
                    </span>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
