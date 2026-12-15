import { useRef, type MouseEvent } from "react";

import {
  Building2,
  CalendarDays,
  Check,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

const sidebarIcons = [
  LayoutDashboard,
  Building2,
  Stethoscope,
  CalendarDays,
  Users,
];

const chartBars = [38, 55, 42, 68, 52, 80, 64, 92, 74, 100, 84, 96];
const maxBarIndex = chartBars.indexOf(Math.max(...chartBars));

const tasks = [
  { done: true, title: "A Blok periyodik kontrolü", when: "Bugün" },
  { done: false, title: "Yüksekte çalışma eğitimi", when: "Yarın" },
];

export function LoginPreview() {
  const previewRef = useRef<HTMLDivElement>(null);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const preview = previewRef.current;
    if (!preview) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    preview.style.transform = `perspective(1200px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`;
  }

  function handleLeave() {
    if (previewRef.current) {
      previewRef.current.style.transform = "";
    }
  }

  return (
    <div
      className="relative mt-8 hidden lg:block"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-[36px] bg-blue-600/10 blur-2xl dark:bg-blue-500/15"
      />
      <div
        ref={previewRef}
        className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl shadow-neutral-900/10 transition-transform duration-300 ease-out will-change-transform dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:shadow-black/40 lg:[transform:perspective(1200px)_rotateY(-7deg)_rotateX(3deg)]"
      >
        {/* Tarayıcı çubuğu */}
        <div className="flex items-center gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
          <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
          <span className="mx-3 flex flex-1 items-center justify-center gap-1.5 rounded-md bg-neutral-100 px-3 py-1 font-mono text-[11px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
            <Lock className="size-3" />
            app.osgbhub.com/panel
          </span>
          <ShieldCheck className="size-4 text-blue-600 dark:text-blue-400" />
        </div>

        <div className="flex">
          {/* Mini yan menü */}
          <div className="hidden flex-col items-center gap-1.5 border-r border-neutral-200 px-2.5 py-4 dark:border-white/10 sm:flex">
            <span className="mb-2 flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700">
              <ShieldCheck className="size-4 text-white" />
            </span>
            {sidebarIcons.map((Icon, index) => (
              <span
                key={index}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg",
                  index === 0
                    ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                    : "text-neutral-400 dark:text-neutral-500",
                )}
              >
                <Icon className="size-4" />
              </span>
            ))}
          </div>

          {/* Panel içeriği */}
          <div className="min-w-0 flex-1 space-y-3.5 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Güvenlik Özeti</p>
                <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                  Bu ay • Tüm şubeler
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                </span>
                Canlı
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Açık denetim
                </p>
                <p className="mt-1 text-lg font-bold leading-none">
                  12{" "}
                  <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                    -3 bu hafta
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Eğitim tamamlama
                </p>
                <p className="mt-1 text-lg font-bold leading-none">%86</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                  <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" />
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  Risk seviyesi
                </p>
                <p className="mt-1 flex items-center gap-1 text-lg font-bold leading-none">
                  Düşük
                  <ShieldCheck className="size-4 text-blue-600 dark:text-blue-400" />
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium">Denetim aktivitesi</p>
                <p className="text-[10px] text-neutral-400 dark:text-neutral-500">
                  Son 12 ay
                </p>
              </div>
              <div className="mt-3 flex h-16 items-end gap-1.5 sm:gap-2">
                {chartBars.map((height, index) => (
                  <div
                    key={index}
                    style={{ height: `${height}%` }}
                    className={cn(
                      "flex-1 rounded-t-md",
                      index === maxBarIndex
                        ? "bg-gradient-to-t from-blue-600 to-indigo-500"
                        : "bg-blue-500/50 dark:bg-blue-400/40",
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.title}
                  className="flex items-center gap-2.5 rounded-lg border border-neutral-200 px-3 py-2 dark:border-white/10"
                >
                  {task.done ? (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Check className="size-3" />
                    </span>
                  ) : (
                    <span className="size-5 shrink-0 rounded-full border border-neutral-300 dark:border-white/20" />
                  )}
                  <span className="flex-1 truncate text-xs font-medium">
                    {task.title}
                  </span>
                  <span className="shrink-0 text-[10px] text-neutral-400 dark:text-neutral-500">
                    {task.when}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
