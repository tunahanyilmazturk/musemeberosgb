import { useScreeningMoney } from "@/features/screenings/useScreeningMoney";
import { FlaskConical, Pencil } from "lucide-react";

import { BreakdownRow } from "@/components/detail/detail-bits";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  screeningPricingTotals,
  type Screening,
  type ScreeningCostSummary,
} from "@/features/screenings/data/screenings-data";
import { loadTests } from "@/features/tests/data/tests-data";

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
  const formatMoney = useScreeningMoney();
  const items = screening.testItems ?? [];
  const hasPricedItems = items.length > 0;
  const names = screening.tests ?? items.map((item) => item.name);

  const testIdByName = new Map(loadTests().map((test) => [test.name, test.id]));

  const pricingTotals = screeningPricingTotals({
    employeeCount: screening.employeeCount,
    unitPrice: screening.unitPrice ?? 0,
    vatRate: screening.vatRate ?? 20,
    discountRate: screening.discountRate,
    discountType: screening.discountType,
    discountAmount: screening.discountAmount,
  });
  const hasPricing = (screening.unitPrice ?? 0) > 0;

  return (
    <section
      role="tabpanel"
      className={cn(
        cardClass,
        "flex min-h-0 flex-1 flex-col overflow-hidden p-4",
      )}
    >
      <div className="flex shrink-0 items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          <FlaskConical className="size-4" />
        </span>
        <h2 className="text-[15px] font-semibold">Tarama Testleri</h2>
        <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {cost.testCount} kalem
        </span>
        <span className="ml-auto hidden text-[11px] text-neutral-500 sm:block dark:text-neutral-400">
          {hasPricing
            ? "Miktar = kapsanan çalışan sayısı"
            : `${screening.employeeCount.toLocaleString("tr-TR")} çalışan`}
        </span>
      </div>

      {hasPricedItems ? (
        <div className="mt-3 min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl border border-neutral-200 dark:border-white/10">
          <table className="w-full min-w-[540px] text-left text-[13px]">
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
              {items.map((row, index) => (
                <tr
                  key={`${row.name}-${index}`}
                  className={cn(
                    "transition hover:bg-blue-50 dark:hover:bg-blue-400/5",
                    index % 2 === 1 && "bg-neutral-50 dark:bg-white/[0.02]",
                  )}
                >
                  <td className="px-3.5 py-2.5 font-medium">
                    {onOpenTest && testIdByName.get(row.name) !== undefined ? (
                      <button
                        type="button"
                        onClick={() => onOpenTest(testIdByName.get(row.name)!)}
                        title="Test detayını aç"
                        className="rounded text-left transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
                      >
                        {row.name}
                      </button>
                    ) : (
                      row.name
                    )}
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
      ) : names.length > 0 ? (
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 p-3.5 dark:border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {names.map((name) =>
              onOpenTest && testIdByName.get(name) !== undefined ? (
                <button
                  key={name}
                  type="button"
                  onClick={() => onOpenTest(testIdByName.get(name)!)}
                  title="Test detayını aç"
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:bg-blue-600/15 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:bg-white/10 dark:text-neutral-200 dark:hover:text-blue-300"
                >
                  {name}
                </button>
              ) : (
                <span
                  key={name}
                  className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                >
                  {name}
                </span>
              ),
            )}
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
            {hasPricing ? (
              <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                Birim fiyatlar kişi başı tutarlardır; tablodaki miktar, kapsanan{" "}
                {screening.employeeCount.toLocaleString("tr-TR")} çalışan
                sayısıdır. KDV oranı %{screening.vatRate ?? 20} olarak
                uygulanmıştır.
              </p>
            ) : (
              <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                Birim fiyatlar uygulama başı tutarlardır. Toplam maliyet, miktar
                ile birim fiyatın çarpımıyla hesaplanır; kişi başı tutar
                toplamın {screening.employeeCount.toLocaleString("tr-TR")}{" "}
                çalışan sayısına bölümüdür.
              </p>
            )}
          </div>
          <div className="w-full shrink-0 rounded-2xl border border-neutral-200 p-3 dark:border-white/10 sm:w-72">
            {hasPricing ? (
              <>
                <BreakdownRow
                  label="Ara Toplam"
                  value={formatMoney(pricingTotals.subtotal)}
                />
                {pricingTotals.discountAmount > 0 ? (
                  <BreakdownRow
                    label={
                      (screening.discountType ?? "percent") === "amount"
                        ? "İndirim"
                        : `İndirim (%${screening.discountRate ?? 0})`
                    }
                    value={`-${formatMoney(pricingTotals.discountAmount)}`}
                  />
                ) : null}
                <BreakdownRow
                  label={`KDV (%${screening.vatRate ?? 20})`}
                  value={formatMoney(pricingTotals.vatAmount)}
                />
                <div className="mt-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-white">
                  <div className="flex items-end justify-between gap-3">
                    <span className="text-sm font-semibold">Genel Toplam</span>
                    <span className="text-base font-bold tracking-tight">
                      {formatMoney(pricingTotals.grandTotal)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <BreakdownRow
                  label="Toplam miktar"
                  value={cost.totalQty.toLocaleString("tr-TR")}
                />
                <BreakdownRow
                  label="Kişi başı"
                  value={formatMoney(cost.unitPrice)}
                />
                <div className="mt-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-white">
                  <div className="flex items-end justify-between gap-3">
                    <span className="text-sm font-semibold">
                      Tahmini Toplam
                    </span>
                    <span className="text-base font-bold tracking-tight">
                      {formatMoney(cost.total)}
                    </span>
                  </div>
                </div>
              </>
            )}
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
