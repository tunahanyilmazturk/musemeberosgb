import { Check } from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Task } from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

export function TasksCard({
  tasks,
  onToggleTask,
  onCompleteAll,
  onClearCompleted,
}: {
  tasks: Task[];
  onToggleTask: (id: number) => void;
  onCompleteAll?: () => void;
  onClearCompleted?: () => void;
}) {
  const completedTasks = tasks.filter((task) => task.done).length;
  const taskProgress =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  return (
    <section
      className={cn(
        cardClass,
        "flex flex-col overflow-hidden p-3.5 sm:p-4 xl:col-span-2",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Bugünün Görevleri</h2>
        <span className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          %{taskProgress} tamamlandı
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
        <div
          style={{ width: `${taskProgress}%` }}
          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
        />
      </div>

      {(onCompleteAll && completedTasks < tasks.length) ||
      (onClearCompleted && completedTasks > 0) ? (
        <div className="mt-2 flex justify-end gap-3">
          {onCompleteAll && completedTasks < tasks.length ? (
            <button
              type="button"
              onClick={onCompleteAll}
              className="text-[11px] font-semibold text-blue-700 transition hover:underline focus-visible:outline-none dark:text-blue-300"
            >
              Tümünü tamamla
            </button>
          ) : null}
          {onClearCompleted && completedTasks > 0 ? (
            <button
              type="button"
              onClick={onClearCompleted}
              className="text-[11px] font-semibold text-neutral-500 transition hover:text-red-600 hover:underline focus-visible:outline-none dark:text-neutral-400 dark:hover:text-red-300"
            >
              Bitenleri temizle
            </button>
          ) : null}
        </div>
      ) : null}

      {tasks.length === 0 ? (
        <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-center text-xs text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
          Görev yok. Üstteki "Yeni Denetim" ile görev ekleyebilirsiniz.
        </p>
      ) : null}

      <div className="mt-3 space-y-2">
        {tasks.map((task) => (
          <button
            key={task.id}
            type="button"
            onClick={() => onToggleTask(task.id)}
            aria-pressed={task.done}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border px-3 py-1.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
              task.done
                ? "border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-white/5"
                : "border-neutral-200 hover:border-blue-600/30 dark:border-white/10 dark:hover:border-blue-400/30",
            )}
          >
            {task.done ? (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                <Check className="size-3.5" />
              </span>
            ) : (
              <span className="size-6 shrink-0 rounded-full border border-neutral-300 dark:border-white/20" />
            )}
            <span className="flex min-w-0 flex-1 items-baseline gap-2">
              <span
                className={cn(
                  "truncate text-[13px] font-medium",
                  task.done &&
                    "text-neutral-400 line-through dark:text-neutral-500",
                )}
              >
                {task.title}
              </span>
              <span className="hidden shrink-0 truncate text-xs text-neutral-500 dark:text-neutral-400 md:inline">
                {task.meta}
              </span>
            </span>
            <span className="hidden shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500 dark:bg-white/5 dark:text-neutral-400 sm:inline-flex">
              {task.when}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
