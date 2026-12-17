import { useCardPage } from "../useCardPage";
import { CardPager } from "./CardPager";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronRight, Users } from "lucide-react";
import type { Screening } from "@/features/screenings/data/screenings-data";
import { fieldAgenda } from "../data/agenda";

const views = [
  ["upcoming", "Sıradaki"],
  ["today", "Bugün"],
  ["overdue", "Geciken"],
] as const;
export function AgendaCard({
  screenings,
  now,
  onOpen,
  onCalendar,
}: {
  screenings: Screening[];
  now: string;
  onOpen?: (id: number) => void;
  onCalendar?: () => void;
}) {
  const [view, setView] = useState<(typeof views)[number][0]>("upcoming");
  const groups = fieldAgenda(screenings, now);
  const rows = groups[view];
  const { ref, visible, page, pages, setCurrent } = useCardPage(rows, 43);
  return (
    <section className="overview-card agenda">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Saha programı</h2>
        <div className="flex items-center gap-3">
          <CardPager
            label="Saha programı"
            page={page}
            pages={pages}
            setCurrent={setCurrent}
          />
          {onCalendar && (
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300"
              onClick={onCalendar}
            >
              Takvim
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>
      <div className="agenda-tabs">
        {views.map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => {
              setView(key);
              setCurrent(1);
            }}
            aria-pressed={view === key}
          >
            {label}{" "}
            <span
              className={
                key === "overdue" && groups.overdue.length
                  ? "text-amber-700 dark:text-amber-400"
                  : ""
              }
            >
              {groups[key].length}
            </span>
          </button>
        ))}
      </div>
      <div className="agenda-list card-rows" ref={ref}>
        {visible.map(({ screening: s, session, start, end }, i) => {
          const date = new Date(session.date + "T00:00");
          return (
            <button
              type="button"
              key={s.id + "-" + start + i}
              disabled={!onOpen}
              className="agenda-line"
              onClick={() => onOpen?.(s.id)}
              title={s.title + " · " + s.companyName + " · " + s.location}
            >
              <span className="agenda-date">
                <strong>{date.getDate()}</strong>
                {date.toLocaleDateString("tr-TR", { month: "short" })}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-[13px]">
                  {s.companyName}
                </strong>
                <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {session.time} – {session.endTime} · {s.location || s.title}
                </span>
              </span>
              <span className="agenda-size">
                <Users size={14} />
                {s.employeeCount}
              </span>
              <span className="agenda-member">
                {s.assignedTeam || "Atama yok"}
              </span>
              {start <= now && end > now && (
                <span
                  className="size-2 rounded-full bg-blue-500"
                  title="Planlanan saat aralığında"
                />
              )}
              {onOpen && (
                <ChevronRight className="text-neutral-400" size={15} />
              )}
            </button>
          );
        })}
        {!rows.length && (
          <div className="flex h-full min-h-20 items-center justify-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
            <CalendarDays size={17} />
            {view === "today"
              ? "Bugün tarama planlanmamış."
              : view === "overdue"
                ? "Geciken tarama yok."
                : "Yaklaşan tarama yok."}
          </div>
        )}
      </div>
    </section>
  );
}
