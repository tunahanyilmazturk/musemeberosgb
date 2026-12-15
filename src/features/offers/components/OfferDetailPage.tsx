import { useState } from "react";

import {
  ArrowLeft,
  Calculator,
  Check,
  FileText,
  NotebookPen,
  Pencil,
  ScrollText,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  type Offer,
} from "@/features/offers/data/offers-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type DetailTab = "ozet" | "notlar" | "onyazi";

function InfoItem({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-xl bg-neutral-50 p-3 dark:bg-white/5", className)}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium">{value}</p>
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-2 text-sm",
        bold &&
          "border-t border-neutral-200 pt-3 text-base dark:border-white/10",
      )}
    >
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className={bold ? "font-bold" : "font-medium"}>{value}</span>
    </div>
  );
}

export function OfferDetailPage({
  offer,
  currency,
  paymentDays,
  onBack,
  onEdit,
  onAccept,
  onDelete,
}: {
  offer: Offer;
  currency: string;
  paymentDays: string;
  onBack: () => void;
  onEdit: (offer: Offer) => void;
  onAccept: (offer: Offer) => void;
  onDelete: (offer: Offer) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("ozet");
  const meta = offerStatusMeta[offer.status];
  const totals = offerTotals(offer);
  const canAccept = offer.status === "beklemede" || offer.status === "taslak";

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(offer);
  }

  const tabs: { id: DetailTab; label: string; icon: typeof Calculator }[] = [
    { id: "ozet", label: "Hesap Özeti", icon: Calculator },
    ...(offer.coverLetter?.trim()
      ? [
          {
            id: "onyazi" as DetailTab,
            label: "Önyazı",
            icon: ScrollText,
          },
        ]
      : []),
    { id: "notlar", label: "Notlar", icon: NotebookPen },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      {/* Geri düğmesi */}
      <div className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 rounded-xl"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Tekliflere Dön</span>
        </Button>
      </div>

      <div className="grid flex-1 gap-4 overflow-y-auto [scrollbar-width:none] lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "h-fit p-5 lg:sticky lg:top-0")}
          aria-label="Teklif profili"
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
              <FileText className="size-10" />
            </span>
            <h1
              className="mt-3.5 w-full truncate text-lg font-bold tracking-tight"
              title={offer.title?.trim() ? offer.title : offer.companyName}
            >
              {offer.title?.trim() ? offer.title : offer.companyName}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {offer.title?.trim()
                ? `${offer.companyName} • ${offer.packageName}`
                : offer.packageName}
            </p>
            <span
              className={cn(
                "mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                meta.chipClass,
              )}
            >
              <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
              {meta.label}
            </span>
          </div>

          {/* Genel toplam */}
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Genel toplam
            </p>
            <p className="mt-1.5 text-xl font-bold leading-tight tracking-tight">
              {formatMoney(totals.grandTotal, currency)}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              KDV dahil tutar
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoItem
              label="Kişi sayısı"
              value={offer.employeeCount.toLocaleString("tr-TR")}
            />
            <InfoItem
              label="Birim fiyat"
              value={formatMoney(offer.unitPrice, currency)}
            />
            <InfoItem label="KDV" value={`%${offer.vatRate}`} />
            <InfoItem
              label="Geçerlilik"
              value={formatDateTr(offer.validUntil)}
            />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => onEdit(offer)}
              className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
            >
              <Pencil />
              Düzenle
            </Button>
            {canAccept ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => onAccept(offer)}
                className="h-10 w-full rounded-xl"
              >
                <Check />
                Kabul Edildi İşaretle
              </Button>
            ) : null}
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-5 border-t border-red-200 pt-4 dark:border-red-400/20">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Tehlikeli Bölge
            </p>
            <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
              Teklifi silmek bu kaydı kaldırır. Bu işlem geri alınamaz (demo).
            </p>
            <button
              type="button"
              onClick={handleDelete}
              className={cn(
                "mt-3 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                confirmDelete
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
              )}
            >
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Teklifi Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-h-0 flex-col gap-4">
          <div
            role="tablist"
            aria-label="Teklif detay sekmeleri"
            className="flex shrink-0 gap-1.5 overflow-x-auto [scrollbar-width:none]"
          >
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                  )}
                >
                  <tab.icon className="size-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "ozet" ? (
            <div role="tabpanel" className="flex flex-col gap-4">
              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Hesap Özeti</h2>
                <div className="mt-3.5 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                  <BreakdownRow
                    label={`${offer.employeeCount} kişi × ${formatMoney(offer.unitPrice, currency)}`}
                    value={formatMoney(totals.subtotal, currency)}
                  />
                  {(offer.discountRate ?? 0) > 0 ? (
                    <BreakdownRow
                      label={`İskonto (%${offer.discountRate})`}
                      value={`-${formatMoney(totals.discountAmount, currency)}`}
                    />
                  ) : null}
                  <BreakdownRow
                    label={`KDV (%${offer.vatRate})`}
                    value={formatMoney(totals.vatAmount, currency)}
                  />
                  <BreakdownRow
                    label="Genel toplam"
                    value={formatMoney(totals.grandTotal, currency)}
                    bold
                  />
                </div>
              </section>

              <section className={cn(cardClass, "p-4 sm:p-5")}>
                <h2 className="text-[15px] font-semibold">Koşullar</h2>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <InfoItem label="Paket" value={offer.packageName} />
                  <InfoItem
                    label="Kişi sayısı"
                    value={offer.employeeCount.toLocaleString("tr-TR")}
                  />
                  <InfoItem
                    label="Birim fiyat"
                    value={formatMoney(offer.unitPrice, currency)}
                  />
                  <InfoItem label="KDV oranı" value={`%${offer.vatRate}`} />
                  <InfoItem
                    label="Teklif tarihi"
                    value={formatDateTr(offer.offerDate ?? "")}
                  />
                  <InfoItem
                    label="Teklif türü"
                    value={
                      offer.offerType ? offerTypeLabels[offer.offerType] : "—"
                    }
                  />
                  <InfoItem
                    label="Geçerlilik"
                    value={formatDateTr(offer.validUntil)}
                  />
                  <InfoItem label="Ödeme vadesi" value={`${paymentDays} gün`} />
                </div>
              </section>

              {offer.tests && offer.tests.length > 0 ? (
                <section className={cn(cardClass, "p-4 sm:p-5")}>
                  <h2 className="text-[15px] font-semibold">
                    Pakete Dahil Testler ({offer.tests.length})
                  </h2>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {offer.tests.map((testName) => (
                      <span
                        key={testName}
                        className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                      >
                        {testName}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}

          {activeTab === "onyazi" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">Önyazı</h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                {offer.coverLetter}
              </p>
            </section>
          ) : null}

          {activeTab === "notlar" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">Notlar</h2>
              {offer.notes ? (
                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                  {offer.notes}
                </p>
              ) : (
                <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Bu teklif için not bulunmuyor.
                </p>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
