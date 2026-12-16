import {
  Activity,
  Bug,
  Droplets,
  FlaskConical,
  HeartPulse,
  Plus,
  ScanLine,
  Search,
  SearchX,
  Siren,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ScreeningSelectedItemRow,
  type ScreeningSelectedItem,
} from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";
import {
  testCategories,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, LucideIcon> = {
  Biyokimya: FlaskConical,
  Hormon: Activity,
  Mikrobiyoloji: Bug,
  Hematoloji: Droplets,
  Portör: Siren,
  Görüntüleme: ScanLine,
  Fonksiyonel: HeartPulse,
  Muayene: Stethoscope,
};

export function ScreeningStepTests({
  filteredTests,
  availableTests,
  selectedItems,
  categoryOf,
  estimatedTotal,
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
}: {
  filteredTests: ScreeningTest[];
  availableTests: ScreeningTest[];
  selectedItems: ScreeningSelectedItem[];
  categoryOf: (name: string) => string;
  estimatedTotal: number;
  estimatedUnitPrice: number;
  testSearch: string;
  testCategory: string;
  bulkQty: string;
  onTestSearchChange: (value: string) => void;
  onTestCategoryChange: (value: string) => void;
  onBulkQtyChange: (value: string) => void;
  onApplyBulkQty: () => void;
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
  const categoryCounts = testCategories.map((category) => ({
    category,
    count: availableTests.filter((test) => test.category === category).length,
  }));
  const hasActiveFilter = testSearch.trim() !== "" || testCategory !== "all";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Test Seçimi</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Soldan ekleyin, sağda her testin miktarını ve fiyatını düzenleyin.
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

      <div className="mt-4 grid gap-4 lg:h-[calc(100%-1rem)] lg:grid-cols-2">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="border-b border-neutral-200 dark:border-white/10">
            <div className="flex items-center gap-2 p-3 pb-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                <Input
                  type="search"
                  value={testSearch}
                  onChange={(event) => onTestSearchChange(event.target.value)}
                  placeholder="Test ara..."
                  aria-label="Test ara"
                  className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
                />
              </div>
              <button
                type="button"
                onClick={onAddAllFilteredTests}
                disabled={filteredTests.length === 0}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
              >
                <Plus className="size-3.5" />
                Tümünü Ekle ({filteredTests.length})
              </button>
            </div>
            <div
              className="flex gap-1 overflow-x-auto px-3 pb-2.5"
              role="group"
              aria-label="Test kategori filtresi"
            >
              <button
                type="button"
                onClick={() => onTestCategoryChange("all")}
                aria-pressed={testCategory === "all"}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                  testCategory === "all"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "bg-neutral-600/10 text-neutral-600 hover:bg-blue-600/10 hover:text-blue-700 dark:bg-white/10 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                Tümü ({availableTests.length})
              </button>
              {categoryCounts.map(({ category, count }) => {
                const isActive = testCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onTestCategoryChange(category)}
                    aria-pressed={isActive}
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                        : "bg-neutral-600/10 text-neutral-600 hover:bg-blue-600/10 hover:text-blue-700 dark:bg-white/10 dark:text-neutral-300 dark:hover:text-blue-300",
                    )}
                  >
                    {category} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto lg:max-h-none lg:min-h-0 dark:divide-white/5">
            {filteredTests.length > 0 ? (
              filteredTests.map((test) => {
                const TestIcon = categoryIcons[test.category] ?? FlaskConical;
                return (
                  <div
                    key={test.id}
                    className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-neutral-50 dark:hover:bg-white/[0.03]"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <TestIcon className="size-4" />
                    </span>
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
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                <SearchX className="size-8 text-neutral-300 dark:text-neutral-600" />
                {hasActiveFilter ? (
                  <>
                    <p className="text-sm font-medium">
                      Aramanıza uygun test bulunamadı
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onTestSearchChange("");
                        onTestCategoryChange("all");
                      }}
                      className="text-xs font-medium text-blue-600 hover:underline focus-visible:outline-none dark:text-blue-300"
                    >
                      Filtreleri temizle
                    </button>
                  </>
                ) : (
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Eklenebilecek test kalmadı; hepsi seçildi.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                {selectedItems.length} test seçili
              </span>
              {selectedItems.length > 0
                ? ` • Kişi başı tahmini: ${formatMoney(estimatedUnitPrice)}`
                : " • Test seçerseniz tahmini maliyet hesaplanır"}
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
            <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto lg:max-h-none lg:min-h-0 dark:divide-white/5">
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
                Henüz test seçilmedi. Soldaki listeden test seçerseniz burada
                miktar ve fiyat düzenleyebilirsiniz.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Tahmini test maliyeti
            </p>
            <p className="text-sm font-bold">{formatMoney(estimatedTotal)}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
        Ekip ve ekipman seçimini bir sonraki adımda yapacaksınız.
      </p>
    </div>
  );
}
