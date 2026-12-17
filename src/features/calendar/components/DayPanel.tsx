import {
  ArrowUpRight,
  CalendarPlus,
  ChevronRight,
  Clock3,
  MapPin,
  Users,
} from "lucide-react";
import { screeningStatusMeta } from "@/features/screenings/data/screenings-data";
import scene from "@/assets/field-day.webp";
import { calendarDate, dayTime } from "../data/calendar-data";
import type { CalendarModel } from "../useCalendar";
export function DayPanel({
  model,
  onOpen,
  onCreate,
}: {
  model: CalendarModel;
  onOpen?: (id: number) => void;
  onCreate?: (iso: string) => void;
}) {
  const { selected, upcoming, today, status } = model;
  const selectedEvents = model.selectedEvents.filter(
    (event) => status === "all" || event.screening.status === status,
  );
  const date = calendarDate(selected);
  const count = new Set(selectedEvents.map((event) => event.screening.id)).size;
  return (
    <aside className="cal-side">
      <section className="calendar-surface cal-agenda">
        <header className="cal-cover">
          <img src={scene} alt="" />
          <div>
            <p>
              {selected === today ? "Bugün · " : ""}
              {date.toLocaleDateString("tr-TR", { weekday: "long" })}
            </p>
            <h2>
              {date.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
              })}
            </h2>
            <p>
              {count} tarama · {selectedEvents.length} vardiya
            </p>
          </div>
        </header>
        <div key={selected + status} className="cal-details" aria-live="polite">
          {selectedEvents.length ? (
            selectedEvents.map((event, i) => {
              const s = event.screening;
              return (
                <button
                  type="button"
                  key={i}
                  className="cal-visit"
                  disabled={!onOpen}
                  onClick={() => onOpen?.(s.id)}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Clock3 size={14} />
                      {dayTime(event, selected)}
                    </span>
                    <span data-status={s.status} className="cal-status">
                      {screeningStatusMeta[s.status].label}
                    </span>
                  </span>
                  <strong className="mt-2 flex items-center justify-between gap-1 text-sm">
                    {s.companyName}
                    {onOpen && <ArrowUpRight size={16} />}
                  </strong>
                  <span className="block">{s.title}</span>
                  {s.location && (
                    <span className="cal-note">
                      <MapPin size={13} />
                      {s.location}
                    </span>
                  )}
                  <span className="cal-note">
                    <Users size={13} />
                    {s.employeeCount} kişi · {s.assignedTeam || "Ekip atanmadı"}
                  </span>
                </button>
              );
            })
          ) : model.selectedEvents.length ? (
            <div className="cal-empty">
              <p>Bu tarihte filtreye uyan tarama yok.</p>
              <button type="button" onClick={() => model.setStatus("all")}>
                Tüm taramaları göster
              </button>
            </div>
          ) : (
            <div className="cal-empty">
              <p>Bu gün için tarama planlanmamış.</p>
              {onCreate && (
                <button type="button" onClick={() => onCreate(selected)}>
                  <CalendarPlus size={16} />
                  Bu güne tarama ekle
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      <section className="calendar-surface cal-upcoming">
        <h2>Yaklaşan taramalar</h2>
        {upcoming.length === 0 && (
          <p className="py-3 text-sm">Yaklaşan tarama yok.</p>
        )}
        {upcoming.map(({ screening: s, session }) => {
          const when = calendarDate(session.date);
          return (
            <button
              type="button"
              key={s.id}
              onClick={() => onOpen?.(s.id)}
              disabled={!onOpen}
              title={s.title + " · " + s.location}
            >
              <span className="cal-stamp">
                <strong>{when.getDate()}</strong>
                {when.toLocaleDateString("tr-TR", { month: "short" })}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-[13px]">
                  {s.companyName}
                </strong>
                <span className="cal-note truncate">
                  {session.time} · {s.location || s.title}
                </span>
              </span>
              {onOpen && <ChevronRight size={15} />}
            </button>
          );
        })}
      </section>
    </aside>
  );
}
