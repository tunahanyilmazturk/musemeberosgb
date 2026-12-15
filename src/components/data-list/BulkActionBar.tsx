import { useState, type ReactNode } from "react";

import { Trash2, X } from "lucide-react";

import { cn } from "@/lib/utils";

export function BulkActionBar({
  count,
  itemLabel = "kayıt",
  onClear,
  onDelete,
  children,
}: {
  count: number;
  itemLabel?: string;
  onClear: () => void;
  onDelete: () => void;
  children?: ReactNode;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (count === 0) {
    return null;
  }

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete();
  }

  return (
    <div className="animate-in fade-in slide-in-from-top-1 flex shrink-0 flex-wrap items-center gap-2 rounded-2xl border border-blue-600/25 bg-blue-600/10 px-3.5 py-2.5 duration-300">
      <span className="text-[13px] font-semibold text-blue-700 dark:text-blue-300">
        {count} {itemLabel} seçildi
      </span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {children}
        <button
          type="button"
          onClick={handleDelete}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
            confirmDelete
              ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
              : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
          )}
        >
          <Trash2 className="size-3.5" />
          {confirmDelete ? "Onaylamak için tekrar tıklayın" : "Toplu Sil"}
        </button>
        <button
          type="button"
          onClick={onClear}
          aria-label="Seçimi temizle"
          title="Seçimi temizle"
          className="flex size-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}

export const bulkActionButtonClass =
  "h-8 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:border-blue-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60";
