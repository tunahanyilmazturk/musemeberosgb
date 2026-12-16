import {
  CalendarDays,
  Check,
  ClipboardList,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import type { OfferCondition } from "@/features/offers/data/offers-data";
import {
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

const conditionActionButton =
  "flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300";

const regenerateButton =
  "flex h-9 items-center gap-1.5 rounded-xl border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-medium text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-400/15";

export function OfferStepConditions({
  status,
  paymentDays,
  conditions,
  conditionsEdited,
  newConditionText,
  onStatusChange,
  onNewConditionTextChange,
  onToggleCondition,
  onUpdateConditionText,
  onDeleteCondition,
  onAddCondition,
  onSetAllConditionsEnabled,
  onRegenerateConditions,
}: {
  status: OfferFormValues["status"];
  paymentDays: string;
  conditions: OfferCondition[];
  conditionsEdited: boolean;
  newConditionText: string;
  onStatusChange: (status: OfferFormValues["status"]) => void;
  onNewConditionTextChange: (value: string) => void;
  onToggleCondition: (id: string) => void;
  onUpdateConditionText: (id: string, text: string) => void;
  onDeleteCondition: (id: string) => void;
  onAddCondition: () => void;
  onSetAllConditionsEnabled: (enabled: boolean) => void;
  onRegenerateConditions: () => void;
}) {
  const enabledCount = conditions.filter(
    (condition) => condition.enabled && condition.text.trim(),
  ).length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <div className="w-40">
          <label htmlFor="offer-create-status" className="sr-only">
            Teklif durumu
          </label>
          <select
            id="offer-create-status"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as OfferFormValues["status"])
            }
            className={cn(settingsSelectClass, "h-9")}
          >
            <option value="taslak">Taslak</option>
            <option value="beklemede">Beklemede</option>
            <option value="kabul">Kabul Edildi</option>
            <option value="reddedildi">Reddedildi</option>
          </select>
        </div>
        <span className="flex h-9 items-center gap-1.5 rounded-xl bg-neutral-100 px-3 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
          <CalendarDays className="size-3.5" />
          Ödeme vadesi
          <strong className="font-semibold text-neutral-900 dark:text-white">
            {paymentDays} gün
          </strong>
        </span>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {enabledCount} / {conditions.length} madde seçili
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSetAllConditionsEnabled(true)}
            className={conditionActionButton}
          >
            <Check className="size-3.5" />
            Tümünü Seç
          </button>
          <button
            type="button"
            onClick={() => onSetAllConditionsEnabled(false)}
            className={conditionActionButton}
          >
            <X className="size-3.5" />
            Seçimi Temizle
          </button>
          <button
            type="button"
            onClick={onRegenerateConditions}
            className={regenerateButton}
          >
            <RefreshCw className="size-3.5" />
            Otomatik Yenile
          </button>
        </div>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
        <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <ClipboardList className="size-4" />
          </span>
          <p className="text-sm font-semibold">Teklif Koşulları</p>
          <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            {enabledCount} / {conditions.length}
          </span>
          <span className="ml-auto text-[11px] text-neutral-500 dark:text-neutral-400">
            {conditionsEdited
              ? "Manuel olarak düzenlendi"
              : "Teklife göre otomatik oluşturuldu"}
          </span>
        </div>

        <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain lg:max-h-none lg:min-h-0 dark:divide-white/5">
          {conditions.length > 0 ? (
            conditions.map((condition, index) => (
              <div
                key={condition.id}
                className={cn(
                  "flex items-start gap-3 px-4 py-3 transition",
                  !condition.enabled && "bg-neutral-50/70 dark:bg-white/[0.02]",
                )}
              >
                <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-600/10 text-[11px] font-bold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                  {index + 1}
                </span>
                <SelectionCheckbox
                  checked={condition.enabled}
                  onToggle={() => onToggleCondition(condition.id)}
                  label={`${index + 1}. koşul maddesini ${condition.enabled ? "kaldır" : "seç"}`}
                  className="mt-2 shrink-0"
                />
                <textarea
                  rows={2}
                  value={condition.text}
                  onChange={(event) =>
                    onUpdateConditionText(condition.id, event.target.value)
                  }
                  aria-label={`${index + 1}. koşul maddesi`}
                  placeholder="Koşul maddesi yazın..."
                  className={cn(
                    settingsTextareaClass,
                    "max-h-40 min-h-14 flex-1 resize-none px-3 py-2 text-sm leading-5 [field-sizing:content]",
                    !condition.enabled && "opacity-60",
                  )}
                />
                <button
                  type="button"
                  onClick={() => onDeleteCondition(condition.id)}
                  aria-label={`${index + 1}. maddeyi sil`}
                  title="Maddeyi sil"
                  className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <p className="text-sm font-medium">Henüz koşul maddesi yok</p>
              <p className="mt-1 max-w-md text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                Teklif bilgilerinize göre otomatik maddeler oluşturabilir veya
                aşağıdan kendi maddenizi ekleyebilirsiniz.
              </p>
              <button
                type="button"
                onClick={onRegenerateConditions}
                className={cn("mt-3", regenerateButton)}
              >
                <RefreshCw className="size-3.5" />
                Otomatik Maddeleri Oluştur
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
          <Input
            value={newConditionText}
            onChange={(event) => onNewConditionTextChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onAddCondition();
              }
            }}
            placeholder="Yeni koşul maddesi yazın... (Enter ile ekleyin)"
            aria-label="Yeni koşul maddesi"
            className={cn(settingsInputClass, "h-9 flex-1")}
          />
          <Button
            type="button"
            onClick={onAddCondition}
            disabled={!newConditionText.trim()}
            className="h-9 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
          >
            <Plus className="size-4" />
            Madde Ekle
          </Button>
        </div>
      </div>
    </div>
  );
}
