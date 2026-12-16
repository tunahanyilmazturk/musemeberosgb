import { useState } from "react";

import { FlaskConical, Pencil, Search } from "lucide-react";

import { BreakdownRow } from "@/components/detail/detail-bits";
import { Input } from "@/components/ui/input";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  screeningPricingTotals,
  type Screening,
  type ScreeningCostSummary,
} from "@/features/screenings/data/screenings-data";
import { loadTests } from "@/features/tests/data/tests-data";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ScreeningTestsTab({
  screening,
  cost,
  onEdit,
  onOpenTest,
}: {
  screening: Screening;
  cost: ScreeningCostSummary;
  onEdit?: () => void;
  onOpenTest?: (testId: number) => void;
}) {
  const [search, setSearch] = useState("");
  const items = screening.testItems ?? [];
  const hasPricedItems = items.length > 0;
  const names = screening.tests ?? items.map((item) => item.name);

  const catalogTests = loadTests();
  const categoryByName = new Map(
    catalogTests.map((test) => [test.name, test.category]),
  );
  const testIdByName = new Map(
    catalogTests.map((test) => [test.name, test.id]),
  );

  const query = search.trim().toLocaleLowerCase("tr-TR");
  const matchesSearch = (name: string) =>
    query === "" || name.toLocaleLowerCase("tr-TR").includes(query);
  const filteredItems = items.filter((item) => matchesSearch(item.name));
  const filteredNames = names.filter((name) => matchesSearch(name));

  const pricingTotals = screeningPricingTotals({
    employeeCount: screening.employeeCount,
    unitPrice: screening.unitPrice ?? 0,
    vatRate: screening.vatRate ?? 20,
    discountRate: screening.discountRate,
    discountType: screening.discountType,
    discountAmount: screening.discountAmount,
  });
  const hasPricing = (screening.unitPrice ?? 0) > 0;
  const hasDiscount = pricingTotals.discountAmount > 0;

  return (
    <section
      role="tabpanel"
      className={cn(
        cardClass,
        "flex min-h-0 flex-1 flex-col overflow-hidden p-4",
      )}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          <FlaskConical className="size-4" />
        </span>
        <h2 className="text-[15px] font-semibold">Tarama Testleri</h2>
        <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {cost.testCount} kalem
        </span>
        <div className="relative ml-auto w-full sm:w-48">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Test ara..."
            aria-label="Test ara"
            className="h-8 rounded-full pl-8 text-xs"
          />
        </div>
        <span className="hidden text-[11px] text-neutral-500 sm:block dark:text-neutral-400">
          {screening.employeeCount.toLocaleString("tr-TR")} çalışan
        </span>
      </div>

      {hasPricedItems ? (
        filteredItems.length > 0 ? (
          <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 dark:border-white/10">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-blue-600 text-white">
                  <th
                    scope="col"
                    className="px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wide"
                  >
                    Test Adı
                  </th>
                  <th
                    scope="col"
                    className="px-3.5 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wide"
                  >
                    Miktar
                  </th>
                  <th
                    scope="col"
                    className="px-3.5 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wide"
                  >
                    Birim Fiyat
                  </th>
                  <th
                    scope="col"
                    className="px-3.5 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wide"
                  >
                    Tutar
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
                {filteredItems.map((row, index) => (
                  <tr
                    key={`${row.name}-${index}`}
                    className={cn(
                      "transition hover:bg-blue-50 dark:hover:bg-blue-400/5",
                      index % 2 === 1 && "bg-neutral-50 dark:bg-white/[0.02]",
                    )}
                  >
                    <td className="px-3.5 py-2.5">
                      {onOpenTest &&
                      testIdByName.get(row.name) !== undefined ? (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenTest(testIdByName.get(row.name)!)
                          }
                          title="Test detayını aç"
                          className="block rounded text-left font-medium transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
                        >
                          {row.name}
                        </button>
                      ) : (
                        <span className="block font-medium">{row.name}</span>
                      )}
                      {categoryByName.get(row.name) ? (
                        <span className="block text-[11px] text-neutral-400 dark:text-neutral-500">
                          {categoryByName.get(row.name)}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
                      {row.qty.toLocaleString("tr-TR")}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
                      {formatMoney(row.price)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums">
                      {formatMoney(row.qty * row.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-3 flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-neutral-300 p-6 text-center dark:border-white/15">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Aramanıza uygun test bulunamadı.
            </p>
          </div>
        )
      ) : names.length > 0 ? (
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 p-3.5 dark:border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {filteredNames.map((name) =>
              onOpenTest && testIdByName.get(name) !== undefined ? (
                <button
                  key={name}
                  type="button"
                  onClick={() => onOpenTest(testIdByName.get(name)!)}
                  title={`Test detayını aç${categoryByName.get(name) ? ` • ${categoryByName.get(name)}` : ""}`}
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:bg-blue-600/15 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:bg-white/10 dark:text-neutral-200 dark:hover:text-blue-300"
                >
                  {name}
                </button>
              ) : (
                <span
                  key={name}
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                  title={categoryByName.get(name)}
                >
                  {name}
                </span>
              ),
            )}
            {filteredNames.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Aramanıza uygun test bulunamadı.
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-3 flex min-h-0 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 p-6 text-center dark:border-white/15">
          <FlaskConical className="size-8 text-neutral-300 dark:text-neutral-600" />
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Bu taramaya henüz test eklenmemiş.
          </p>
          {onEdit ? (
            <button
              type="button"
              onClick={onEdit}
              className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
            >
              <Pencil className="size-3.5" />
              Taramayı Düzenle
            </button>
          ) : null}
        </div>
      )}

      {hasPricedItems ? (
        <div className="mt-3 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
              Açıklamalar
            </p>
            <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
              Birim fiyatlar uygulama başı tutarlardır. Toplam maliyet, miktar
              ile birim fiyatın çarpımıyla hesaplanır; kişi başı tutar toplamın{" "}
              {screening.employeeCount.toLocaleString("tr-TR")} çalışan sayısına
              bölümüdür.
            </p>
          </div>
          <div className="w-full shrink-0 rounded-2xl border border-neutral-200 p-3 dark:border-white/10 sm:w-72">
            <BreakdownRow
              label="Toplam miktar"
              value={cost.totalQty.toLocaleString("tr-TR")}
            />
            <BreakdownRow
              label="Kişi başı"
              value={formatMoney(cost.unitPrice)}
            />
            {hasPricing ? (
              <>
                <BreakdownRow
                  label="Ara toplam"
                  value={formatMoney(pricingTotals.subtotal)}
                />
                {hasDiscount ? (
                  <BreakdownRow
                    label="İndirim"
                    value={`-${formatMoney(pricingTotals.discountAmount)}`}
                  />
                ) : null}
                <BreakdownRow
                  label={`KDV (%${screening.vatRate ?? 20})`}
                  value={formatMoney(pricingTotals.vatAmount)}
                />
              </>
            ) : null}
            <div className="mt-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-white">
              <div className="flex items-end justify-between gap-3">
                <span className="text-sm font-semibold">
                  {hasPricing ? "Genel Toplam (KDV Dahil)" : "Tahmini Toplam"}
                </span>
                <span className="text-base font-bold tracking-tight">
                  {formatMoney(
                    hasPricing ? pricingTotals.grandTotal : cost.total,
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : names.length > 0 ? (
        <p className="mt-3 shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
          Bu tarama için miktar ve birim fiyat bilgisi girilmemiş.
        </p>
      ) : null}
    </section>
  );
}
