import { useMemo } from "react";

import { CalendarDays, FileDown, Pencil, Trash2, Users } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  type Offer,
} from "@/features/offers/data/offers-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const actionButtonClass =
  "flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export function OfferCard({
  offer,
  index,
  currency,
  selected = false,
  onToggleSelect,
  onView,
  onEdit,
  onPdf,
  onDelete,
  deleting = false,
}: {
  offer: Offer;
  index: number;
  currency: string;
  selected?: boolean;
  onToggleSelect?: (offer: Offer) => void;
  onView: (offer: Offer) => void;
  onEdit: (offer: Offer) => void;
  onPdf?: (offer: Offer) => void;
  onDelete?: (offer: Offer) => void;
  deleting?: boolean;
}) {
  const meta = offerStatusMeta[offer.status];
  const totals = offerTotals(offer);
  const offerTitle =
    offer.title?.trim() ||
    `${offer.companyName} ${offer.offerType ? offerTypeLabels[offer.offerType] : ""} Teklifi`;
  const offerTypeLabel = offer.offerType
    ? offerTypeLabels[offer.offerType]
    : null;
  const company = useMemo(
    () => loadCompanies().find((item) => item.name === offer.companyName),
    [offer.companyName],
  );

  return (
    <article
      className={cn(
        cardClass,
        "relative flex min-w-0 flex-col p-3 sm:p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
        selected &&
          "border-blue-600 ring-2 ring-blue-600/30 dark:border-blue-400 dark:ring-blue-400/30",
      )}
    >
      {onToggleSelect ? (
        <SelectionCheckbox
          checked={selected}
          onToggle={() => onToggleSelect(offer)}
          label={`Teklifi seç: ${offer.companyName}`}
          className="absolute -left-1.5 -top-1.5 z-10 size-6 shadow-md"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <CompanyLogo
          name={offer.companyName}
          logo={company?.logo}
          index={company?.id ?? index}
          className="size-11 rounded-2xl shadow-lg shadow-blue-600/20"
          textClassName="text-sm font-bold"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate">
            <button
              type="button"
              onClick={() => onView(offer)}
              title="Detayı görüntüle"
              className="block w-full truncate rounded text-left text-[15px] font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
            >
              {offer.companyName}
            </button>
          </h3>
          <div className="mt-0.5 flex flex-col items-start sm:flex-row sm:items-center gap-1.5">
            <p className="min-w-0 max-w-full sm:flex-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
              {company?.sector ?? "—"}
            </p>
            {offerTypeLabel ? (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                  offer.offerType === "ise-giris"
                    ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                    : "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
                )}
              >
                {offerTypeLabel}
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-col items-start gap-1 sm:flex-row sm:items-center">
            <p
              title={offerTitle}
              className="min-w-0 max-w-full sm:flex-1 truncate text-[11px] font-medium text-neutral-600 dark:text-neutral-300"
            >
              {offerTitle}
            </p>
            {offer.code ? (
              <span className="shrink-0 font-mono text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                {offer.code}
              </span>
            ) : null}
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
            meta.chipClass,
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
          {meta.label}
        </span>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-3.5" />
          {offer.employeeCount.toLocaleString("tr-TR")} kişi
        </span>
        <span>{formatMoney(offer.unitPrice, currency)} / kişi</span>
      </div>

      <div className="mt-3.5 flex items-end justify-between gap-2 border-t border-neutral-100 pt-3 dark:border-white/5">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          <CalendarDays className="size-3.5" />
          {formatDateTr(offer.validUntil)}
        </span>
        <span className="text-base font-bold tracking-tight">
          {formatMoney(totals.grandTotal, currency)}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onView(offer)}
          className="h-9 flex-1 rounded-xl text-[13px]"
        >
          Görüntüle
        </Button>
        {onPdf ? (
          <button
            type="button"
            onClick={() => onPdf(offer)}
            aria-label="PDF görüntüle"
            title="PDF görüntüle"
            className={actionButtonClass}
          >
            <FileDown className="size-4" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onEdit(offer)}
          aria-label="Teklifi düzenle"
          title="Düzenle"
          className={actionButtonClass}
        >
          <Pencil className="size-4" />
        </button>
        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(offer)}
            aria-label={deleting ? "Silmek için tekrar tıkla" : "Teklifi sil"}
            title={deleting ? "Emin misiniz? Tekrar tıklayın" : "Sil"}
            className={cn(
              actionButtonClass,
              deleting &&
                "border-red-600 bg-red-600 text-white hover:border-red-600 hover:bg-red-600 hover:text-white dark:border-red-500 dark:bg-red-600 dark:hover:border-red-500 dark:hover:bg-red-600",
            )}
          >
            <Trash2 className="size-4" />
          </button>
        ) : null}
      </div>
    </article>
  );
}
