import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Plus,
} from "lucide-react";
import { useCalendar } from "./useCalendar";
import { calendarDate } from "./data/calendar-data";
import { CalendarGrid } from "./components/CalendarGrid";
import { DayPanel } from "./components/DayPanel";
import "./calendar.css";

export function CalendarPage({
  onOpenScreening,
  onCreateScreening,
}: {
  onOpenScreening?: (id: number) => void;
  onCreateScreening?: (iso: string) => void;
} = {}) {
  const model = useCalendar();
  const { mode, setMode, selected, select, today, move } = model;
  const date = calendarDate(selected);
  const period = mode === "month" ? "ay" : "hafta";
  return (
    <div className="calendar-page animate-in fade-in duration-300">
      <header className="calendar-toolbar">
        <div className="calendar-navigation">
          <h1 aria-live="polite">
            {date.toLocaleDateString("tr-TR", { month: "long" })}{" "}
            <span>{date.getFullYear()}</span>
          </h1>
          <button
            type="button"
            aria-label={"Önceki " + period}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label={"Sonraki " + period}
            onClick={() => move(1)}
          >
            <ChevronRight size={17} />
          </button>
          <button type="button" onClick={() => select(today)}>
            Bugün
          </button>
        </div>
        <div className="calendar-actions">
          <div className="calendar-modes">
            <button
              type="button"
              aria-pressed={mode === "month"}
              onClick={() => setMode("month")}
            >
              <CalendarDays size={16} />
              Ay
            </button>
            <button
              type="button"
              aria-pressed={mode === "week"}
              onClick={() => setMode("week")}
            >
              <Columns3 size={16} />
              Hafta
            </button>
          </div>
          {onCreateScreening && (
            <button
              type="button"
              className="calendar-create bg-gradient-to-r from-blue-600 to-indigo-600"
              onClick={() => onCreateScreening(selected)}
            >
              <Plus size={17} />
              Yeni Tarama
            </button>
          )}
        </div>
      </header>
      <div className="calendar-body">
        <CalendarGrid model={model} />
        <DayPanel
          model={model}
          onOpen={onOpenScreening}
          onCreate={onCreateScreening}
        />
      </div>
    </div>
  );
}
