import { ChevronLeft, ChevronRight } from "lucide-react";

import type { PageSizeSelection } from "@/components/data-list/useListPagination";
import { cn } from "@/lib/utils";

function pageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set(
    [1, total, current - 1, current, current + 1].filter(
      (page) => page >= 1 && page <= total,
    ),
  );
  const sorted = [...pages].sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });

  return items;
}

const pageButtonClass =
  "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 sm:size-8 dark:focus-visible:ring-blue-300/60";

export function Pagination({
  page,
  pageCount,
  pageSize,
  effectivePageSize,
  total,
  itemLabel = "kayıt",
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageCount: number;
  pageSize: PageSizeSelection;
  effectivePageSize?: number;
  total: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSizeSelection) => void;
}) {
  const resolvedPageSize =
    effectivePageSize ?? (pageSize === "auto" ? 6 : pageSize);
  const start = total === 0 ? 0 : (page - 1) * resolvedPageSize + 1;
  const end = Math.min(total, page * resolvedPageSize);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2.5 pt-1">
      <label className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
        Sayfa başına
        <select
          aria-label="Sayfa başına kayıt"
          value={pageSize}
          onChange={(event) =>
            onPageSizeChange(
              event.target.value === "auto"
                ? "auto"
                : Number(event.target.value),
            )
          }
          className="h-8 rounded-full border border-neutral-300 bg-white px-2 text-xs font-medium text-neutral-700 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:shadow-none dark:focus-visible:border-blue-400"
        >
          <option value="auto">Otomatik</option>
          {[6, 9, 12, 20].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
        {start}–{end} / {total} {itemLabel}
      </span>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Önceki sayfa"
          className={cn(
            pageButtonClass,
            page <= 1
              ? "cursor-not-allowed text-neutral-300 dark:text-neutral-600"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/5",
          )}
        >
          <ChevronLeft className="size-4" />
        </button>

        {pageItems(page, pageCount).map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-xs text-neutral-400"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Sayfa ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                pageButtonClass,
                item === page
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/5",
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Sonraki sayfa"
          className={cn(
            pageButtonClass,
            page >= pageCount
              ? "cursor-not-allowed text-neutral-300 dark:text-neutral-600"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-white/5",
          )}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
