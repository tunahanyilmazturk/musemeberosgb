import {
  CalendarDays,
  Check,
  ListPlus,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import panorama from "@/assets/field-day.webp";
import { DEMO_DISPLAY_NAME } from "@/features/auth/auth.constants";

export function WelcomeHeader({
  username,
  onAddTask,
  onCreateScreening,
  layoutEditMode,
  onToggleLayout,
  now,
}: {
  username: string;
  onAddTask: () => void;
  onCreateScreening?: () => void;
  layoutEditMode: boolean;
  onToggleLayout: () => void;
  now: Date;
}) {
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";
  return (
    <section className="day-cover">
      <img src={panorama} alt="" fetchPriority="high" />
      <div className="relative min-w-0">
        <p className="flex items-center gap-2 text-xs font-semibold text-blue-100">
          <CalendarDays size={15} />
          {now.toLocaleDateString("tr-TR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        <h1 className="truncate font-extrabold tracking-[-0.045em]">
          {greeting}, {username === "demo" ? DEMO_DISPLAY_NAME : username}
        </h1>
        <div className="flex gap-2">
          {onCreateScreening && (
            <button
              type="button"
              onClick={onCreateScreening}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md shadow-blue-950/20 hover:brightness-110"
            >
              <Plus size={16} />
              Yeni Tarama
            </button>
          )}
          <button
            type="button"
            onClick={onAddTask}
            className="border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20"
          >
            <ListPlus size={16} />
            Yeni Görev
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onToggleLayout}
        aria-label="Kart düzenleme modu"
        title={layoutEditMode ? "Düzenlemeyi bitir" : "Kartları düzenle"}
        aria-pressed={layoutEditMode}
        className="absolute top-3 right-3 border border-white/25 bg-slate-950/45 backdrop-blur-md hover:bg-slate-950/70 aria-pressed:bg-blue-600"
      >
        {layoutEditMode ? <Check size={16} /> : <SlidersHorizontal size={16} />}
      </button>
    </section>
  );
}
