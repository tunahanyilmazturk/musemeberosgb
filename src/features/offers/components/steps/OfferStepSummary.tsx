import {
  Building2,
  Calculator,
  Check,
  ClipboardList,
  ScrollText,
  X,
} from "lucide-react";

import { SummaryRow } from "@/components/layout/FormField";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import {
  offerStatusMeta,
  offerTypeLabels,
  type DiscountType,
  type OfferCondition,
  type offerTotals,
} from "@/features/offers/data/offers-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export type OfferSummaryCheck = { label: string; ok: boolean };

export function OfferStepSummary({
  values,
  currency,
  paymentDays,
  employeeNumber,
  unitPriceNumber,
  totals,
  discountType,
  discountRate,
  isDiscountActive,
  selectedTestNames,
  enabledConditions,
  coverText,
  onJumpToStep,
  summaryChecks,
}: {
  values: OfferFormValues;
  currency: string;
  paymentDays: string;
  employeeNumber: number;
  unitPriceNumber: number;
  totals: ReturnType<typeof offerTotals>;
  discountType: DiscountType;
  discountRate: number;
  isDiscountActive: boolean;
  selectedTestNames: string[];
  enabledConditions: OfferCondition[];
  coverText: string;
  onJumpToStep: (index: number) => void;
  summaryChecks: OfferSummaryCheck[];
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-stretch gap-2">
        <div className="flex min-w-56 flex-1 items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-white shadow-lg shadow-blue-600/25">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
              Genel Toplam
            </p>
            <p className="mt-0.5 truncate text-xs text-white/75">
              {employeeNumber.toLocaleString("tr-TR")} kişi ×{" "}
              {formatMoney(unitPriceNumber, currency)} • KDV dahil
            </p>
          </div>
          <p className="shrink-0 text-xl font-bold tracking-tight">
            {formatMoney(totals.grandTotal, currency)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {summaryChecks.map((check, index) => (
            <button
              type="button"
              title={check.label + " adımını düzenle"}
              onClick={() => onJumpToStep(index)}
              key={check.label}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium",
                check.ok
                  ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                  : "border border-dashed border-neutral-300 text-neutral-500 dark:border-white/15 dark:text-neutral-400",
              )}
            >
              {check.ok ? (
                <Check className="size-3.5" />
              ) : (
                <X className="size-3.5" />
              )}
              {check.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2.5 grid min-h-0 flex-1 gap-3 overflow-y-auto md:grid-cols-2 lg:overflow-visible">
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Building2 className="size-3.5" />
              </span>
              Teklif Bilgileri
              <span
                className={cn(
                  "ml-auto whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  offerStatusMeta[values.status].chipClass,
                )}
              >
                {offerStatusMeta[values.status].label}
              </span>
            </h3>
            <div className="mt-2">
              <SummaryRow
                compact
                label="Teklif başlığı"
                value={values.title ?? ""}
              />
              <SummaryRow
                compact
                label="Teklif türü"
                value={offerTypeLabels[values.offerType ?? "ise-giris"]}
              />
              <SummaryRow
                compact
                label="Teklif tarihi"
                value={formatDateTr(values.offerDate ?? "")}
              />
              <SummaryRow compact label="Firma" value={values.companyName} />
              {selectedTestNames.length === 0 ? (
                <SummaryRow compact label="Paket" value={values.packageName} />
              ) : null}
              {selectedTestNames.length > 0 ? (
                <SummaryRow
                  compact
                  label={`Paket içeriği (${selectedTestNames.length} test)`}
                  value={
                    selectedTestNames.length <= 3
                      ? selectedTestNames.join(", ")
                      : `${selectedTestNames.slice(0, 3).join(", ")} +${selectedTestNames.length - 3} daha`
                  }
                />
              ) : null}
              <SummaryRow
                compact
                label="Kişi sayısı"
                value={employeeNumber.toLocaleString("tr-TR")}
              />
              <SummaryRow
                compact
                label="Geçerlilik"
                value={formatDateTr(values.validUntil)}
              />
              <SummaryRow
                compact
                label="Ödeme vadesi"
                value={`${paymentDays} gün`}
              />
            </div>
          </div>

          <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Calculator className="size-3.5" />
              </span>
              Fiyat Özeti
            </h3>
            <div className="mt-2">
              <SummaryRow
                compact
                label="Birim fiyat"
                value={formatMoney(unitPriceNumber, currency)}
              />
              <SummaryRow
                compact
                label="Ara toplam"
                value={formatMoney(totals.subtotal, currency)}
              />
              {isDiscountActive ? (
                <SummaryRow
                  compact
                  label={
                    discountType === "amount"
                      ? "İndirim"
                      : `İndirim (%${discountRate})`
                  }
                  value={`-${formatMoney(totals.discountAmount, currency)}`}
                />
              ) : null}
              <SummaryRow
                compact
                label={`KDV (%${values.vatRate})`}
                value={formatMoney(totals.vatAmount, currency)}
              />
              <SummaryRow
                compact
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
                  <span className="text-lg font-bold tracking-tight">
                    {formatMoney(totals.grandTotal, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-3">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
            <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
              <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <ClipboardList className="size-4" />
              </span>
              <p className="text-sm font-semibold">Teklif Koşulları</p>
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                {enabledConditions.length} madde
              </span>
            </div>
            {enabledConditions.length > 0 ? (
              <ol className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                {enabledConditions.map((condition, index) => (
                  <li
                    key={condition.id}
                    className="flex items-start gap-2.5 px-4 py-2.5"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      {index + 1}
                    </span>
                    <p className="flex-1 text-[13px] leading-5 text-neutral-700 dark:text-neutral-200">
                      {condition.text}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="flex flex-1 items-center justify-center px-4 py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
                Seçili koşul maddesi bulunmuyor.
              </p>
            )}
          </div>

          <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <ScrollText className="size-3.5" />
              </span>
              Önyazı
              <span className="ml-auto text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
                {coverText.trim().length} karakter
              </span>
            </h3>
            {coverText.trim() ? (
              <div className="mt-2.5 max-h-36 overflow-y-auto whitespace-pre-line rounded-xl bg-neutral-50 p-3 text-[13px] leading-6 text-neutral-700 dark:bg-white/5 dark:text-neutral-200">
                {coverText}
              </div>
            ) : (
              <p className="mt-2.5 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                Önyazı metni boş.
              </p>
            )}
          </div>

          {values.notes.trim() ? (
            <div className="shrink-0 rounded-xl bg-neutral-50 p-3.5 dark:bg-white/5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Notlar
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                {values.notes}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
