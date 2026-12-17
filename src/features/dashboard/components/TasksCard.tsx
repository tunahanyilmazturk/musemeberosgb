import { useCardPage } from "../useCardPage";
import { CardPager } from "./CardPager";
import { Check, ListChecks } from "lucide-react";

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
  const { ref, visible, page, pages, setCurrent } = useCardPage(tasks, 31);
  const completedTasks = tasks.filter((task) => task.done).length;
  const taskProgress =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);

  return (
    <section className="overview-card overview-tasks">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2">
          <ListChecks className="text-blue-500" size={19} />
          Görevler
        </h2>
        <div className="flex items-center gap-2">
          <CardPager
            label="Görevler"
            page={page}
            pages={pages}
            setCurrent={setCurrent}
          />
          <span className="rounded-full bg-blue-600/10 px-2 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            %{taskProgress} <span className="hidden sm:inline">tamamlandı</span>
          </span>
        </div>
      </div>

      <div className="mt-2 h-1 shrink-0 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
        <div
          style={{ width: `${taskProgress}%` }}
          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
        />
      </div>

      {(onCompleteAll && completedTasks < tasks.length) ||
      (onClearCompleted && completedTasks > 0) ? (
        <div className="mt-1 flex justify-end gap-3">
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
          Görev yok. Üstteki "Yeni Görev" ile görev ekleyebilirsiniz.
        </p>
      ) : null}

      <div className="task-list card-rows" ref={ref}>
        {visible.map((task) => (
          <button
            key={task.id}
            title={task.title}
            type="button"
            onClick={() => onToggleTask(task.id)}
            aria-pressed={task.done}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-1 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
              task.done ? "text-neutral-500" : "hover:bg-blue-500/5",
            )}
          >
            {task.done ? (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                <Check className="size-3.5" />
              </span>
            ) : (
              <span className="size-5 shrink-0 rounded-full border border-neutral-300 dark:border-white/20" />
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
              <span className="hidden min-w-0 truncate text-xs text-neutral-500 dark:text-neutral-400 xl:inline">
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
