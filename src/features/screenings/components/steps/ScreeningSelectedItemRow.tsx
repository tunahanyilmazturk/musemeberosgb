import { useScreeningMoney } from "@/features/screenings/useScreeningMoney";
import { Minus, Plus, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";

import { cn } from "@/lib/utils";

export type ScreeningSelectedItem = {
  name: string;
  qty: string;
  price: string;
};

export function ScreeningSelectedItemRow({
  item,
  category,
  onUpdateItem,
  onAdjustQty,
  onRemove,
}: {
  item: ScreeningSelectedItem;
  category: string;
  onUpdateItem: (
    name: string,
    patch: Partial<{ qty: string; price: string }>,
  ) => void;
  onAdjustQty: (name: string, delta: number) => void;
  onRemove: (name: string) => void;
}) {
  const formatMoney = useScreeningMoney();
  const qty = Number.parseInt(item.qty, 10) || 0;
  const price = Number.parseFloat(item.price.replace(",", ".")) || 0;

  return (
    <div
      className="flex flex-wrap items-center gap-1.5 px-2.5 py-2"
      title={item.name}
    >
      <span className="min-w-24 flex-1">
        <span className="block truncate text-[13px] font-medium">
          {item.name}
        </span>
        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
          {category}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1" title="Miktar">
        <button
          type="button"
          onClick={() => onAdjustQty(item.name, -1)}
          disabled={qty <= 1}
          aria-label={`${item.name} miktarını azalt`}
          className="flex size-7 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          <Minus className="size-3.5" />
        </button>
        <Input
          type="number"
          min={1}
          max={9999}
          step="1"
          inputMode="numeric"
          value={item.qty}
          onChange={(event) =>
            onUpdateItem(item.name, { qty: event.target.value })
          }
          aria-label={`${item.name} miktarı`}
          className={cn(
            settingsInputClass,
            "h-8 w-10 rounded-lg px-1 text-center text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          )}
        />
        <button
          type="button"
          onClick={() => onAdjustQty(item.name, 1)}
          disabled={qty >= 9999}
          aria-label={`${item.name} miktarını artır`}
          className="flex size-7 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          <Plus className="size-3.5" />
        </button>
      </span>
      <Input
        type="number"
        min={0}
        step="0.01"
        inputMode="decimal"
        value={item.price}
        onChange={(event) =>
          onUpdateItem(item.name, { price: event.target.value })
        }
        aria-label={`${item.name} fiyatı`}
        title="Birim fiyat"
        className={cn(
          settingsInputClass,
          "h-8 w-16 shrink-0 rounded-lg px-1.5 text-right text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        )}
      />
      <span className="min-w-16 shrink-0 text-right text-[12px] font-semibold">
        {formatMoney(qty * price)}
      </span>
      <button
        type="button"
        onClick={() => onRemove(item.name)}
        aria-label={`${item.name} testini kaldır`}
        className="flex size-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
