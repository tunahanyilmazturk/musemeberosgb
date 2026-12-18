import { useScreeningMoney } from "@/features/screenings/useScreeningMoney";
import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ScreeningSelectedItemRow,
  type ScreeningSelectedItem,
} from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import { TestPackagePicker } from "@/features/tests/components/TestPackagePicker";
import type { TestPackage } from "@/features/tests/data/test-packages-data";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";
import {
  loadTestCategories,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";

import { cn } from "@/lib/utils";

export function ScreeningStepTests({
  currency,
  filteredTests,
  selectedItems,
  categoryOf,
  estimatedUnitPrice,
  testSearch,
  testCategory,
  bulkQty,
  onTestSearchChange,
  onTestCategoryChange,
  onBulkQtyChange,
  onApplyBulkQty,
  onToggleTest,
  onRemoveTest,
  onAddAllFilteredTests,
  onClearTests,
  onUpdateItem,
  onAdjustQty,
  testPackages,
  onApplyTestPackage,
}: {
  currency: string;
  filteredTests: ScreeningTest[];
  testPackages: TestPackage[];
  onApplyTestPackage: (pkg: TestPackage) => void;
  selectedItems: ScreeningSelectedItem[];
  estimatedUnitPrice: number;
  testSearch: string;
  testCategory: string;
  bulkQty: string;
  onTestSearchChange: (value: string) => void;
  onTestCategoryChange: (value: string) => void;
  onBulkQtyChange: (value: string) => void;
  onApplyBulkQty: () => void;
  categoryOf: (name: string) => string;
  onToggleTest: (test: ScreeningTest) => void;
  onRemoveTest: (name: string) => void;
  onAddAllFilteredTests: () => void;
  onClearTests: () => void;
  onUpdateItem: (
    name: string,
    patch: Partial<{ qty: string; price: string }>,
  ) => void;
  onAdjustQty: (name: string, delta: number) => void;
}) {
  const formatMoney = useScreeningMoney();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Test Seçimi</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Testleri tek tek veya paket hâlinde ekleyin.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="screening-create-bulk-qty"
            className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
          >
            Toplu miktar
          </label>
          <Input
            id="screening-create-bulk-qty"
            type="number"
            min={1}
            max={9999}
            step="1"
            inputMode="numeric"
            value={bulkQty}
            onChange={(event) => onBulkQtyChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                onApplyBulkQty();
              }
            }}
            aria-label="Toplu miktar"
            className={cn(
              settingsInputClass,
              "h-9 w-24 rounded-xl text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            )}
          />
          <Button
            type="button"
            variant="outline"
            onClick={onApplyBulkQty}
            className="h-9 rounded-xl px-3.5"
          >
            Uygula
          </Button>
        </div>
      </div>

      <TestPackagePicker
        currency={currency}
        packages={testPackages}
        onApplyPackage={onApplyTestPackage}
      />

      <div className="mt-4 grid min-h-56 flex-1 gap-3 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 p-2 dark:border-white/10">
            <div className="relative min-w-28 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
              <Input
                type="search"
                value={testSearch}
                onChange={(event) => onTestSearchChange(event.target.value)}
                placeholder="Test ara..."
                aria-label="Test ara"
                className="h-9 rounded-xl border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
              />
            </div>
            <select
              aria-label="Test kategori filtresi"
              value={testCategory}
              onChange={(event) => onTestCategoryChange(event.target.value)}
              className="h-9 min-w-24 flex-1 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25  dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:shadow-none dark:focus-visible:border-blue-400"
            >
              <option value="all">Tüm kategoriler</option>
              {loadTestCategories().map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <button
              type="button"
              title="Filtredeki tüm testleri ekle"
              onClick={onAddAllFilteredTests}
              disabled={filteredTests.length === 0}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
            >
              <Plus className="size-3.5" />
              Tümü ({filteredTests.length})
            </button>
          </div>

          <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain lg:max-h-none lg:min-h-0 dark:divide-white/5">
            {filteredTests.length > 0 ? (
              filteredTests.map((test) => (
                <div
                  key={test.id}
                  className="flex items-center gap-3 px-3.5 py-2.5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {test.name}
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {test.category} • {formatMoney(test.price)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleTest(test)}
                    aria-label={`${test.name} ekle`}
                    className="flex h-8 shrink-0 items-center gap-1 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
                  >
                    <Plus className="size-3.5" />
                    Ekle
                  </button>
                </div>
              ))
            ) : (
              <p className="px-4 py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                {testSearch.trim() !== "" || testCategory !== "all"
                  ? "Aramanıza uygun test bulunamadı."
                  : "Eklenebilecek test kalmadı; hepsi seçildi."}
              </p>
            )}
          </div>

          <div className="border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                {selectedItems.length} test seçili
              </span>
              {selectedItems.length > 0
                ? ` • Otomatik birim fiyat: ${formatMoney(estimatedUnitPrice)}`
                : " • Test seçerseniz birim fiyat otomatik dolar"}
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3.5 py-3 dark:border-white/10">
            <p className="text-[13px] font-semibold">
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
            <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain lg:max-h-none lg:min-h-0 dark:divide-white/5">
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
            <div className="flex flex-1 items-center justify-center px-4 py-10">
              <p className="max-w-56 text-center text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                Eklediğiniz testlerin adet ve fiyatlarını burada
                düzenleyebilirsiniz.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Birim fiyat (kişi başı)
            </p>
            <p className="text-sm font-bold">
              {formatMoney(estimatedUnitPrice)}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
        Sonraki adımda tarama tarihini, saatlerini ve konumunu belirleyin.
      </p>
    </div>
  );
}
