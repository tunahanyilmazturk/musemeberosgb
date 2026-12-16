import { Calculator, FlaskConical, SlidersHorizontal } from "lucide-react";

import { FormField, SummaryRow } from "@/components/layout/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import {
  ScreeningSelectedItemRow,
  type ScreeningSelectedItem,
} from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import {
  type screeningPricingTotals,
  type ScreeningDiscountType,
} from "@/features/screenings/data/screenings-data";
import {
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const discountPresets = [0, 5, 10, 15, 20];
const discountAmountPresets = [0, 100, 250, 500, 1000];

const presetButtonBase =
  "h-7 w-full whitespace-nowrap rounded-full px-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60";
const presetActive = "bg-blue-600 text-white shadow-lg shadow-blue-600/25";
const presetIdle =
  "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300";

const discountTypeButtonBase =
  "h-6 rounded-full px-2.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60";

export function ScreeningStepPricing({
  currency,
  values,
  categoryOf,
  selectedItems,
  selectedUnitPrice,
  totalQty,
  employeeNumber,
  unitPriceNumber,
  totals,
  discountRate,
  discountType,
  discountAmountValue,
  isDiscountActive,
  onFieldChange,
  onClearTests,
  onBackToTests,
  onUpdateItem,
  onAdjustQty,
  onRemoveTest,
}: {
  currency: string;
  values: ScreeningFormValues;
  categoryOf: (name: string) => string;
  selectedItems: ScreeningSelectedItem[];
  selectedUnitPrice: number;
  totalQty: number;
  employeeNumber: number;
  unitPriceNumber: number;
  totals: ReturnType<typeof screeningPricingTotals>;
  discountRate: number;
  discountType: ScreeningDiscountType;
  discountAmountValue: number;
  isDiscountActive: boolean;
  onFieldChange: <K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) => void;
  onClearTests: () => void;
  onBackToTests: () => void;
  onUpdateItem: (
    name: string,
    patch: Partial<{ qty: string; price: string }>,
  ) => void;
  onAdjustQty: (name: string, delta: number) => void;
  onRemoveTest: (name: string) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <h2 className="text-[15px] font-semibold">Fiyatlandırma</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Seçilen testlerin miktar ve fiyatlarını burada son kez düzenleyin; KDV
        ve indirimi ayarlayın.
      </p>

      <div className="mt-3 grid min-h-0 flex-1 gap-3 md:grid-cols-2">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <FlaskConical className="size-4" />
              </span>
              Seçilen Testler{" "}
              <span className="ml-1 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {selectedItems.length}
              </span>
            </p>
            {selectedItems.length > 0 ? (
              <button
                type="button"
                onClick={onClearTests}
                className="text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
              >
                Seçimi temizle
              </button>
            ) : null}
          </div>

          {selectedItems.length > 0 ? (
            <div className="max-h-80 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain md:max-h-none md:min-h-0 dark:divide-white/5">
              {selectedItems.map((item) => (
                <ScreeningSelectedItemRow
                  key={item.name}
                  item={item}
                  category={categoryOf(item.name)}
                  onUpdateItem={onUpdateItem}
                  onAdjustQty={onAdjustQty}
                  onRemove={onRemoveTest}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Henüz test seçilmedi. Birim fiyatı elle girebilir veya test
                adımından test seçebilirsiniz.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onBackToTests}
                className="mt-3 h-9 rounded-xl"
              >
                Test Seçimine Dön
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {selectedItems.length} test • toplam{" "}
              {totalQty.toLocaleString("tr-TR")} adet
            </p>
            <p className="shrink-0 text-sm font-bold">
              {formatMoney(selectedUnitPrice, currency)}{" "}
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                / kişi
              </span>
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-2.5">
          <div className="rounded-2xl border border-neutral-200 p-3 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <SlidersHorizontal className="size-3.5" />
              </span>
              Fiyat Ayarları
            </h3>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <FormField
                label={
                  selectedItems.length > 0
                    ? "Birim fiyat (₺) — testlerden otomatik"
                    : "Birim fiyat (₺)"
                }
                htmlFor="screening-create-unit-price"
                className="sm:col-span-2"
                error={
                  unitPriceNumber <= 0
                    ? "Birim fiyat 0'dan büyük olmalıdır."
                    : undefined
                }
              >
                <Input
                  id="screening-create-unit-price"
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  disabled={selectedItems.length > 0}
                  value={values.unitPrice ?? ""}
                  onChange={(event) =>
                    onFieldChange("unitPrice", event.target.value)
                  }
                  placeholder="Örn: 850"
                  className={cn(settingsInputClass, "h-9")}
                />
              </FormField>
              <FormField label="KDV oranı" htmlFor="screening-create-vat">
                <select
                  id="screening-create-vat"
                  value={values.vatRate ?? 20}
                  onChange={(event) =>
                    onFieldChange("vatRate", Number(event.target.value))
                  }
                  className={cn(settingsSelectClass, "h-9")}
                >
                  <option value={1}>%1</option>
                  <option value={10}>%10</option>
                  <option value={20}>%20</option>
                </select>
              </FormField>
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="screening-create-discount"
                    className="text-xs font-medium text-neutral-600 dark:text-neutral-300"
                  >
                    İndirim
                  </label>
                  <div
                    className="flex shrink-0 rounded-full border border-neutral-300 bg-white p-0.5 dark:border-white/10 dark:bg-white/5"
                    role="group"
                    aria-label="İndirim türü"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onFieldChange(
                          "discountType",
                          "percent" as ScreeningDiscountType,
                        )
                      }
                      aria-pressed={discountType === "percent"}
                      className={cn(
                        discountTypeButtonBase,
                        discountType === "percent"
                          ? "bg-blue-600 text-white shadow"
                          : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white",
                      )}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onFieldChange(
                          "discountType",
                          "amount" as ScreeningDiscountType,
                        )
                      }
                      aria-pressed={discountType === "amount"}
                      className={cn(
                        discountTypeButtonBase,
                        discountType === "amount"
                          ? "bg-blue-600 text-white shadow"
                          : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white",
                      )}
                    >
                      ₺
                    </button>
                  </div>
                </div>
                <Input
                  id="screening-create-discount"
                  type="number"
                  min={0}
                  max={discountType === "percent" ? 90 : undefined}
                  step={discountType === "percent" ? "1" : "0.01"}
                  inputMode={discountType === "percent" ? "numeric" : "decimal"}
                  value={
                    discountType === "percent"
                      ? discountRate === 0
                        ? ""
                        : discountRate
                      : discountAmountValue === 0
                        ? ""
                        : discountAmountValue
                  }
                  onChange={(event) => {
                    if (discountType === "percent") {
                      onFieldChange(
                        "discountRate",
                        Math.min(
                          90,
                          Math.max(
                            0,
                            Number.parseInt(event.target.value, 10) || 0,
                          ),
                        ),
                      );
                    } else {
                      onFieldChange(
                        "discountAmount",
                        Math.max(
                          0,
                          Number.parseFloat(
                            event.target.value.replace(",", "."),
                          ) || 0,
                        ),
                      );
                    }
                  }}
                  placeholder="0"
                  className={cn(settingsInputClass, "h-9")}
                />
                <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                  {(discountType === "percent"
                    ? discountPresets
                    : discountAmountPresets
                  ).map((preset) => {
                    const isActivePreset =
                      discountType === "percent"
                        ? discountRate === preset
                        : discountAmountValue === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          discountType === "percent"
                            ? onFieldChange("discountRate", preset)
                            : onFieldChange("discountAmount", preset)
                        }
                        aria-pressed={isActivePreset}
                        className={cn(
                          presetButtonBase,
                          discountType === "amount" && "text-[10px]",
                          isActivePreset ? presetActive : presetIdle,
                        )}
                      >
                        {discountType === "percent"
                          ? `%${preset}`
                          : formatMoney(preset, currency)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="mt-2 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
              Test seçiliyse birim fiyat otomatik hesaplanır; değilse elle
              girin.
            </p>
          </div>

          <div className="mt-auto rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Calculator className="size-3.5" />
              </span>
              Fiyat Özeti
            </h3>
            <SummaryRow
              label={`${employeeNumber} kişi × ${formatMoney(unitPriceNumber, currency)}`}
              value={formatMoney(totals.subtotal, currency)}
            />
            {isDiscountActive ? (
              <SummaryRow
                label={
                  discountType === "amount"
                    ? "İndirim"
                    : `İndirim (%${discountRate})`
                }
                value={`-${formatMoney(totals.discountAmount, currency)}`}
              />
            ) : null}
            <SummaryRow
              label={`KDV (%${values.vatRate ?? 20})`}
              value={formatMoney(totals.vatAmount, currency)}
            />
            <SummaryRow
              label="Kişi başı toplam (KDV dahil)"
              value={
                employeeNumber > 0
                  ? formatMoney(totals.grandTotal / employeeNumber, currency)
                  : "—"
              }
            />
            <div className="mt-1.5 rounded-xl bg-blue-600/5 px-3 py-2 dark:bg-blue-400/10">
              <div className="flex items-end justify-between gap-3">
                <span className="text-sm font-semibold">Genel toplam</span>
                <span className="text-xl font-bold tracking-tight">
                  {formatMoney(totals.grandTotal, currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
