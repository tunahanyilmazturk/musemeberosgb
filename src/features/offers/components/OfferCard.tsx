import { CalendarDays, FileText, Pencil, Users } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { companyAvatarGradients } from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  offerStatusMeta,
  offerTotals,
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
}: {
  offer: Offer;
  index: number;
  currency: string;
  selected?: boolean;
  onToggleSelect?: (offer: Offer) => void;
  onView: (offer: Offer) => void;
  onEdit: (offer: Offer) => void;
}) {
  const meta = offerStatusMeta[offer.status];
  const totals = offerTotals(offer);

  return (
    <article
      className={cn(
        cardClass,
        "relative flex flex-col p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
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
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg shadow-blue-600/20",
            companyAvatarGradients[index % companyAvatarGradients.length],
          )}
        >
          <FileText className="size-5" />
        </span>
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
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {offer.packageName}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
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
        <button
          type="button"
          onClick={() => onEdit(offer)}
          aria-label="Teklifi düzenle"
          title="Düzenle"
          className={actionButtonClass}
        >
          <Pencil className="size-4" />
        </button>
      </div>
    </article>
  );
}
