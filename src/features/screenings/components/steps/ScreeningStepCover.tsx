import { Settings2 } from "lucide-react";

import type { ScreeningCoverTemplate } from "@/features/screenings/data/screenings-data";
import { settingsTextareaClass } from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export function ScreeningStepCover({
  coverTemplates,
  activeTemplateId,
  coverText,
  onSelectTemplate,
  onCoverTextChange,
  onOpenManager,
}: {
  coverTemplates: ScreeningCoverTemplate[];
  activeTemplateId: string | undefined;
  coverText: string;
  onSelectTemplate: (template: ScreeningCoverTemplate) => void;
  onCoverTextChange: (value: string) => void;
  onOpenManager: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-stretch gap-2">
        <div
          className="flex flex-1 gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Önyazı şablonu"
        >
          {coverTemplates.map((template) => {
            const isActiveOption = activeTemplateId === template.id;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => onSelectTemplate(template)}
                aria-pressed={isActiveOption}
                className={cn(
                  "min-w-44 flex-1 shrink-0 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  isActiveOption
                    ? "border-blue-600 bg-blue-600/5 ring-2 ring-blue-600/25 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/25"
                    : "border-neutral-200 bg-white hover:border-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400/40",
                )}
              >
                <span className="block truncate text-[13px] font-semibold">
                  {template.label}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                  {template.description || "—"}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onOpenManager}
          className="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-blue-600/40 bg-blue-600/5 px-3 text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-400/15"
        >
          <Settings2 className="size-4" />
          <span className="text-center text-[11px] font-semibold leading-4">
            Şablonları
            <br />
            Yönet
          </span>
        </button>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col">
          <label
            htmlFor="screening-create-cover-letter"
            className="mb-1.5 text-[13px] font-medium text-neutral-700 dark:text-neutral-200"
          >
            Önyazı metni
          </label>
          <textarea
            id="screening-create-cover-letter"
            rows={12}
            value={coverText}
            onChange={(event) => onCoverTextChange(event.target.value)}
            placeholder="Önyazı metnini buraya yazın..."
            className={cn(
              settingsTextareaClass,
              "min-h-48 flex-1 resize-none leading-6 lg:min-h-0",
            )}
          />
        </div>
        <div className="mt-2 flex shrink-0 flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <span>
            Metni dilediğiniz gibi düzenleyebilirsiniz. Şablon değiştirirseniz
            metin yeniden oluşur.
          </span>
          <span>{coverText.length} karakter</span>
        </div>
      </div>
    </div>
  );
}
