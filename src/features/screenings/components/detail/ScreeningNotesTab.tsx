import { NotebookPen } from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Screening } from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

export function ScreeningNotesTab({
  screening,
  onNotesChange,
}: {
  screening: Screening;
  onNotesChange: (notes: string) => void;
}) {
  return (
    <section
      role="tabpanel"
      className={cn(
        cardClass,
        "flex min-h-0 flex-1 flex-col overflow-y-auto p-4",
      )}
    >
      <h2 className="flex items-center gap-2 text-[15px] font-semibold">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          <NotebookPen className="size-4" />
        </span>
        Notlar
      </h2>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
          Değişiklikler anında kaydedilir.
        </span>
        <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
          {screening.notes.length} karakter
        </span>
      </div>
      <textarea
        aria-label="Tarama notları"
        value={screening.notes}
        onChange={(event) => onNotesChange(event.target.value)}
        placeholder="Bu tarama için notlarınızı buraya yazın..."
        className="mt-2 min-h-40 flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:focus:border-blue-400"
      />
    </section>
  );
}
