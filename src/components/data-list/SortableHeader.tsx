import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import type { SortDirection } from "@/components/data-list/useSort";
import { cn } from "@/lib/utils";

const headerCellClass =
  "px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400";

export function SortableHeader({
  label,
  direction,
  onSort,
  className,
}: {
  label: string;
  direction: SortDirection | null;
  onSort: () => void;
  className?: string;
}) {
  const ariaSort =
    direction === "asc"
      ? "ascending"
      : direction === "desc"
        ? "descending"
        : "none";

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(headerCellClass, className)}
    >
      <button
        type="button"
        onClick={(event) => {
          onSort();
          // Fareyle tıklamada odak halkası başlık altında koyu çizgi gibi
          // görünmesin diye odağı bırak; klavye odağı (detail === 0) korunur.
          if (event.detail > 0) {
            event.currentTarget.blur();
          }
        }}
        aria-label={`${label} sütununa göre sırala`}
        className="group inline-flex items-center gap-1 rounded-md uppercase tracking-wide transition hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
      >
        {label}
        {direction === "asc" ? (
          <ArrowUp className="size-3.5 shrink-0 text-blue-600 dark:text-blue-300" />
        ) : direction === "desc" ? (
          <ArrowDown className="size-3.5 shrink-0 text-blue-600 dark:text-blue-300" />
        ) : (
          <ArrowUpDown className="size-3.5 shrink-0 text-neutral-300 transition group-hover:text-neutral-500 dark:text-neutral-600 dark:group-hover:text-neutral-300" />
        )}
      </button>
    </th>
  );
}
