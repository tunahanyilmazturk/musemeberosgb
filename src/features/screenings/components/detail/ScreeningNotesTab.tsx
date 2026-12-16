import { Check, NotebookPen, Plus } from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Screening } from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

const quickNotes = [
  "Tesis ziyareti planlandı.",
  "Ekipman listesi kontrol edildi.",
  "Sonuç raporu işverenle paylaşıldı.",
  "Takip taraması önerildi.",
];

export function ScreeningNotesTab({
  screening,
  onNotesChange,
}: {
  screening: Screening;
  onNotesChange: (notes: string) => void;
}) {
  const wordCount =
    screening.notes.trim() === ""
      ? 0
      : screening.notes.trim().split(/\s+/).length;

  function appendQuickNote(note: string) {
    const current = screening.notes.trim();
    onNotesChange(current ? `${current}\n${note}` : note);
  }

  return (
    <section
      role="tabpanel"
      className={cn(
        cardClass,
        "flex min-h-0 flex-1 flex-col overflow-hidden p-4",
      )}
    >
      <h2 className="flex items-center gap-2 text-[15px] font-semibold">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          <NotebookPen className="size-4" />
        </span>
        Notlar
      </h2>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          <Check className="size-3.5" />
          Değişiklikler anında kaydedilir.
        </span>
        <span className="text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
          {wordCount.toLocaleString("tr-TR")} kelime •{" "}
          {screening.notes.length.toLocaleString("tr-TR")} karakter
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
          Hızlı notlar:
        </span>
        {quickNotes.map((note) => (
          <button
            key={note}
            type="button"
            onClick={() => appendQuickNote(note)}
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-blue-600/40 bg-blue-600/[0.05] px-2.5 py-1 text-[11px] font-medium text-blue-700 transition hover:border-blue-600 hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:text-blue-300 dark:hover:border-blue-300"
          >
            <Plus className="size-3" />
            {note}
          </button>
        ))}
      </div>

      <textarea
        aria-label="Tarama notları"
        value={screening.notes}
        onChange={(event) => onNotesChange(event.target.value)}
        placeholder="Bu tarama için notlarınızı buraya yazın... (örn. vardiya düzeni, tesis giriş bilgileri, dikkat edilecek hususlar)"
        className="mt-2.5 min-h-40 flex-1 resize-none overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:focus:border-blue-400"
      />
    </section>
  );
}
