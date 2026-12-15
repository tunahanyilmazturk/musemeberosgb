import { Eye, FlaskConical, Pencil } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { ScreeningTest } from "@/features/tests/data/tests-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function TestCard({
  test,
  selected = false,
  onToggleSelect,
  onView,
  onEdit,
}: {
  test: ScreeningTest;
  selected?: boolean;
  onToggleSelect?: (test: ScreeningTest) => void;
  onView: (test: ScreeningTest) => void;
  onEdit: (test: ScreeningTest) => void;
}) {
  return (
    <article
      className={cn(
        cardClass,
        "relative flex flex-col p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
        selected &&
          "border-blue-600 ring-2 ring-blue-600/30 dark:border-blue-400 dark:ring-blue-400/30",
      )}
    >
      {onToggleSelect ? (
        <SelectionCheckbox
          checked={selected}
          onToggle={() => onToggleSelect(test)}
          label={`Testi seç: ${test.name}`}
          className="absolute -left-1.5 -top-1.5 z-10 size-6 shadow-md"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
          <FlaskConical className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate">
            <button
              type="button"
              onClick={() => onView(test)}
              title="Detayı görüntüle"
              className="block w-full truncate rounded text-left text-[15px] font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
            >
              {test.name}
            </button>
          </h3>
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {test.category}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
            test.status === "aktif"
              ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
              : "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              test.status === "aktif"
                ? "bg-blue-600 dark:bg-blue-400"
                : "bg-neutral-400 dark:bg-neutral-500",
            )}
          />
          {test.status === "aktif" ? "Aktif" : "Pasif"}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2 border-t border-neutral-100 pt-3.5 dark:border-white/5">
        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
          Birim ücret
        </span>
        <span className="text-lg font-bold tracking-tight">
          {formatMoney(test.price)}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        {onView ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => onView(test)}
            className="h-9 flex-1 rounded-xl text-[13px]"
          >
            <Eye />
            Detay
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(test)}
          className="h-9 flex-1 rounded-xl text-[13px]"
        >
          <Pencil />
          Düzenle
        </Button>
      </div>
    </article>
  );
}
