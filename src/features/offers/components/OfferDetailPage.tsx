import { useState } from "react";

import {
  ArrowLeft,
  Calculator,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  Download,
  Eye,
  FileText,
  FlaskConical,
  Mail,
  NotebookPen,
  Pencil,
  Plus,
  ScrollText,
  Tag,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import {
  BreakdownRow,
  InfoItem,
  MetricCard,
} from "@/components/detail/detail-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  enabledOfferConditions,
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  type Offer,
} from "@/features/offers/data/offers-data";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import { loadCompanies } from "@/features/companies/data/companies-data";
import {
  buildOfferTestRows,
  downloadOfferPdf,
  openOfferPdf,
} from "@/features/offers/components/offer-pdf";
import {
  formatScreeningDate,
  loadScreenings,
  screeningStatusMeta,
} from "@/features/screenings/data/screenings-data";
import { loadTests } from "@/features/tests/data/tests-data";
import { formatDateTr, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type DetailTab = "ozet" | "notlar" | "onyazi" | "kosullar" | "testler";

export function OfferDetailPage({
  offer,
  currency,
  paymentDays,
  onBack,
  onEdit,
  onAccept,
  onDelete,
  onUpdate,
  onOpenCompany,
  onOpenTest,
  onOpenScreening,
  onConvert,
}: {
  offer: Offer;
  currency: string;
  paymentDays: string;
  onBack: () => void;
  onEdit: (offer: Offer) => void;
  onAccept: (offer: Offer) => void;
  onDelete: (offer: Offer) => void;
  onUpdate?: (offer: Offer) => void;
  onOpenCompany?: (companyId: number) => void;
  onOpenTest?: (testId: number) => void;
  onConvert?: () => void;
  onOpenScreening?: (screeningId: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newConditionText, setNewConditionText] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("ozet");
  const meta = offerStatusMeta[offer.status];
  const totals = offerTotals(offer);
  const enabledConditions = enabledOfferConditions(offer);
  const testRows = buildOfferTestRows(offer);
  const canAccept = offer.status === "beklemede" || offer.status === "taslak";
  const company = loadCompanies().find(
    (item) => item.name === offer.companyName,
  );
  const testIdByName = new Map(loadTests().map((test) => [test.name, test.id]));
  const screenings = loadScreenings();
  const linked = screenings.find(
    (s) => s.offerId === offer.id && s.status !== "iptal",
  );
  const relatedScreenings = screenings
    .filter(
      (screening) =>
        screening.companyName === offer.companyName ||
        (company != null && screening.companyId === company.id),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const perPersonTotal =
    offer.employeeCount > 0
      ? formatMoney(totals.grandTotal / offer.employeeCount, currency)
      : "—";

  const validity = (() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const validDate = new Date(`${offer.validUntil}T00:00:00`);
    if (Number.isNaN(validDate.getTime())) {
      return { daysLeft: 0, expired: false, percent: 0 };
    }
    const daysLeft = Math.floor(
      (validDate.getTime() - today.getTime()) / 86_400_000,
    );
    const offerDate = offer.offerDate
      ? new Date(`${offer.offerDate}T00:00:00`)
      : null;
    const totalMs =
      offerDate && !Number.isNaN(offerDate.getTime())
        ? validDate.getTime() - offerDate.getTime()
        : 0;
    const elapsedMs =
      totalMs > 0
        ? today.getTime() - (offerDate?.getTime() ?? today.getTime())
        : 0;
    const percent =
      totalMs > 0
        ? Math.min(100, Math.max(0, Math.round((elapsedMs / totalMs) * 100)))
        : daysLeft < 0
          ? 100
          : 0;
    return { daysLeft, expired: daysLeft < 0, percent };
  })();

  async function handleOpenPdf() {
    try {
      setPdfBusy(true);
      await openOfferPdf(offer, { currency, paymentDays });
    } catch {
      toast.error("PDF oluşturulamadı");
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleDownloadPdf() {
    try {
      setPdfBusy(true);
      await downloadOfferPdf(offer, { currency, paymentDays });
    } catch {
      toast.error("PDF oluşturulamadı");
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleCopyCover() {
    try {
      await navigator.clipboard.writeText(offer.coverLetter ?? "");
      toast.success("Önyazı kopyalandı");
    } catch {
      toast.error("Önyazı kopyalanamadı");
    }
  }

  function updateConditions(next: Offer["conditions"]) {
    onUpdate?.({ ...offer, conditions: next });
  }

  function toggleCondition(id: string) {
    updateConditions(
      (offer.conditions ?? []).map((condition) =>
        condition.id === id
          ? { ...condition, enabled: !condition.enabled }
          : condition,
      ),
    );
  }

  function updateConditionText(id: string, text: string) {
    updateConditions(
      (offer.conditions ?? []).map((condition) =>
        condition.id === id ? { ...condition, text } : condition,
      ),
    );
  }

  function deleteCondition(id: string) {
    updateConditions(
      (offer.conditions ?? []).filter((condition) => condition.id !== id),
    );
  }

  function addCondition() {
    const text = newConditionText.trim();
    if (!text) {
      return;
    }
    updateConditions([
      ...(offer.conditions ?? []),
      { id: `condition-${Date.now()}`, text, enabled: true },
    ]);
    setNewConditionText("");
  }

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(offer);
  }

  const tabs: {
    id: DetailTab;
    label: string;
    icon: typeof Calculator;
    badge?: string;
  }[] = [
    { id: "ozet", label: "Hesap Özeti", icon: Calculator },
    ...(testRows.length > 0
      ? [
          {
            id: "testler" as DetailTab,
            label: "Testler",
            icon: FlaskConical,
            badge: String(testRows.length),
          },
        ]
      : []),
    ...(offer.coverLetter?.trim() || activeTab === "onyazi"
      ? [
          {
            id: "onyazi" as DetailTab,
            label: "Önyazı",
            icon: ScrollText,
          },
        ]
      : []),
    ...(enabledConditions.length > 0 || activeTab === "kosullar"
      ? [
          {
            id: "kosullar" as DetailTab,
            label: "Koşullar",
            icon: ClipboardList,
            badge: String(enabledConditions.length),
          },
        ]
      : []),
    { id: "notlar", label: "Notlar", icon: NotebookPen },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col duration-500 lg:min-h-0 lg:flex-1">
      <div className="grid flex-1 gap-3 overflow-y-auto lg:min-h-0 lg:overflow-y-visible lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(
            cardClass,
            "min-h-0 p-4 lg:sticky lg:top-0 lg:h-full lg:overflow-y-auto",
          )}
          aria-label="Teklif profili"
        >
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="mb-3 h-9 w-full rounded-xl"
          >
            <ArrowLeft />
            Tekliflere Dön
          </Button>
          <div className="flex flex-col items-center text-center">
            {onOpenCompany && company ? (
              <button
                type="button"
                onClick={() => onOpenCompany(company.id)}
                title="Firma detayını aç"
                className="group flex w-full flex-col items-center rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60"
              >
                <CompanyLogo
                  name={offer.companyName}
                  logo={company?.logo}
                  index={company?.id ?? 0}
                  className="size-14 rounded-2xl shadow-lg shadow-blue-600/25"
                  textClassName="text-lg font-bold tracking-wide"
                />
                <h1
                  className="mt-2.5 line-clamp-2 w-full text-base font-bold leading-snug tracking-tight transition group-hover:text-blue-700 dark:group-hover:text-blue-300"
                  title={offer.title?.trim() ? offer.title : offer.companyName}
                >
                  {offer.title?.trim() ? offer.title : offer.companyName}
                </h1>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {offer.title?.trim()
                    ? `${offer.companyName} • ${offer.packageName}`
                    : offer.packageName}
                </p>
              </button>
            ) : (
              <>
                <CompanyLogo
                  name={offer.companyName}
                  logo={company?.logo}
                  index={company?.id ?? 0}
                  className="size-14 rounded-2xl shadow-lg shadow-blue-600/25"
                  textClassName="text-lg font-bold tracking-wide"
                />
                <h1
                  className="mt-2.5 line-clamp-2 w-full text-base font-bold leading-snug tracking-tight"
                  title={offer.title?.trim() ? offer.title : offer.companyName}
                >
                  {offer.title?.trim() ? offer.title : offer.companyName}
                </h1>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {offer.title?.trim()
                    ? `${offer.companyName} • ${offer.packageName}`
                    : offer.packageName}
                </p>
              </>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  meta.chipClass,
                )}
              >
                <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
                {meta.label}
              </span>
              {offer.code ? (
                <span className="inline-flex items-center rounded-full bg-neutral-600/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                  {offer.code}
                </span>
              ) : null}
            </div>
          </div>

          {/* Geçerlilik göstergesi */}
          <div className="mt-3 rounded-xl bg-neutral-50 px-3 py-2.5 dark:bg-white/5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium">
              <CalendarDays
                className={cn(
                  "size-3.5",
                  validity.expired
                    ? "text-red-600 dark:text-red-300"
                    : "text-blue-600 dark:text-blue-300",
                )}
              />
              {validity.expired ? (
                <span className="text-red-600 dark:text-red-300">
                  Geçerlilik süresi doldu
                </span>
              ) : (
                <span className="text-neutral-600 dark:text-neutral-300">
                  Geçerliliğe {validity.daysLeft} gün kaldı
                </span>
              )}
              <span className="ml-auto text-neutral-400 dark:text-neutral-500">
                {formatDateTr(offer.validUntil)}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  validity.expired
                    ? "bg-red-500"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600",
                )}
                style={{ width: `${validity.percent}%` }}
              />
            </div>
          </div>

          {/* Genel toplam */}
          <div className="mt-3 rounded-2xl bg-neutral-50 p-3 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Genel toplam
            </p>
            <p className="mt-1 text-lg font-bold leading-tight tracking-tight">
              {formatMoney(totals.grandTotal, currency)}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              KDV dahil tutar
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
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
              label="Test sayısı"
              value={String(offer.tests?.length ?? 0)}
            />
          </div>

          {offer.status === "kabul" &&
            onConvert &&
            (linked ? (
              <Button
                className="mt-3 w-full"
                onClick={() => onOpenScreening?.(linked.id)}
              >
                Taramayı aç · {linked.code}
              </Button>
            ) : (
              <Button
                className="mt-3 w-full"
                onClick={onConvert}
                disabled={!company}
                title={!company ? "Önce teklif firmasını kaydedin" : undefined}
              >
                Taramaya Dönüştür
              </Button>
            ))}
          {/* Aksiyonlar */}
          <div className="mt-3 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                onClick={handleOpenPdf}
                disabled={pdfBusy}
                className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-2 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
              >
                <Eye />
                {pdfBusy ? "Hazırlanıyor" : "PDF Gör"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadPdf}
                disabled={pdfBusy}
                className="h-9 rounded-xl px-2 disabled:opacity-50"
              >
                <Download />
                {pdfBusy ? "Hazırlanıyor" : "PDF İndir"}
              </Button>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => onEdit(offer)}
              className="h-9 w-full rounded-xl"
            >
              <Pencil />
              Düzenle
            </Button>
            <a
              href={`mailto:${company?.email ?? ""}?subject=${encodeURIComponent(
                `Teklifimiz${offer.code ? ` (${offer.code})` : ""} - ${offer.companyName}`,
              )}&body=${encodeURIComponent(
                [
                  `Sayın ${company?.contactName || offer.companyName} yetkilisi,`,
                  "",
                  `${offer.companyName} için hazırladığımız teklifimiz ekte bilgilerinize sunulmuştur.`,
                  offer.code ? `Teklif No: ${offer.code}` : "",
                  `Kişi sayısı: ${offer.employeeCount.toLocaleString("tr-TR")}`,
                  `Genel toplam: ${formatMoney(totals.grandTotal, currency)}`,
                  `Geçerlilik tarihi: ${formatDateTr(offer.validUntil)}`,
                  "",
                  "Sorularınız için bize ulaşabilirsiniz. İyi çalışmalar dileriz.",
                ]
                  .filter(Boolean)
                  .join("\n"),
              )}`}
              className="inline-flex h-9 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 shadow-sm transition hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-neutral-100 dark:hover:bg-white/10 [&_svg]:size-4 [&_svg]:shrink-0"
            >
              <Mail />
              E-posta ile Gönder
            </a>
            {canAccept ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => onAccept(offer)}
                className="h-9 w-full rounded-xl"
              >
                <Check />
                Kabul Edildi İşaretle
              </Button>
            ) : null}
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-3 border-t border-red-200 pt-3 dark:border-red-400/20">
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
                "mt-2 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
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
        <div className="flex min-h-0 flex-col gap-3">
          <div
            role="tablist"
            aria-label="Teklif detay sekmeleri"
            className="flex shrink-0 gap-1.5 overflow-x-auto"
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
                  {tab.badge ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                        isActive
                          ? "bg-white/25 text-white"
                          : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                      )}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeTab === "ozet" ? (
            <div
              role="tabpanel"
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
            >
              <div className="grid shrink-0 grid-cols-2 gap-2.5 xl:grid-cols-4">
                <MetricCard
                  icon={Wallet}
                  label="Genel Toplam"
                  value={formatMoney(totals.grandTotal, currency)}
                  sub="KDV dahil tutar"
                  highlight
                />
                <MetricCard
                  icon={Users}
                  label="Kişi Başı Toplam"
                  value={perPersonTotal}
                  sub={`${offer.employeeCount.toLocaleString("tr-TR")} kişi için`}
                />
                <MetricCard
                  icon={Tag}
                  label="Birim Fiyat"
                  value={formatMoney(offer.unitPrice, currency)}
                  sub={`KDV %${offer.vatRate} hariç`}
                />
                <MetricCard
                  icon={CalendarDays}
                  label="Geçerlilik"
                  value={formatDateTr(offer.validUntil)}
                  sub={
                    validity.expired
                      ? "Süresi doldu"
                      : `${validity.daysLeft} gün kaldı`
                  }
                  danger={validity.expired}
                />
              </div>

              <div className="grid shrink-0 gap-3 xl:grid-cols-2">
                <section className={cn(cardClass, "p-4")}>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Calculator className="size-4" />
                    </span>
                    Hesap Özeti
                  </h2>
                  <div className="mt-2">
                    <BreakdownRow
                      label={`${offer.employeeCount} kişi × ${formatMoney(offer.unitPrice, currency)}`}
                      value={formatMoney(totals.subtotal, currency)}
                    />
                    {totals.discountAmount > 0 ? (
                      <BreakdownRow
                        label={
                          (offer.discountType ?? "percent") === "amount"
                            ? "İndirim"
                            : `İndirim (%${offer.discountRate ?? 0})`
                        }
                        value={`-${formatMoney(totals.discountAmount, currency)}`}
                      />
                    ) : null}
                    <BreakdownRow
                      label={`KDV (%${offer.vatRate})`}
                      value={formatMoney(totals.vatAmount, currency)}
                    />
                    <BreakdownRow
                      label="Kişi başı toplam (KDV dahil)"
                      value={perPersonTotal}
                    />
                    <div className="mt-1.5 rounded-xl bg-blue-600/5 px-3 py-2 dark:bg-blue-400/10">
                      <div className="flex items-end justify-between gap-3">
                        <span className="text-sm font-semibold">
                          Genel toplam
                        </span>
                        <span className="text-lg font-bold tracking-tight">
                          {formatMoney(totals.grandTotal, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className={cn(cardClass, "p-4")}>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <FileText className="size-4" />
                    </span>
                    Teklif Bilgileri
                  </h2>
                  <div className="mt-2">
                    <BreakdownRow label="Paket" value={offer.packageName} />
                    <BreakdownRow
                      label="Teklif türü"
                      value={
                        offer.offerType ? offerTypeLabels[offer.offerType] : "—"
                      }
                    />
                    <BreakdownRow
                      label="Teklif tarihi"
                      value={formatDateTr(offer.offerDate ?? "")}
                    />
                    <BreakdownRow
                      label="Geçerlilik"
                      value={formatDateTr(offer.validUntil)}
                    />
                    <BreakdownRow
                      label="Ödeme vadesi"
                      value={`${paymentDays} gün`}
                    />
                    <BreakdownRow
                      label="Durum"
                      value={offerStatusMeta[offer.status].label}
                    />
                  </div>
                </section>
              </div>

              <div className="grid shrink-0 gap-3 xl:grid-cols-2">
                <section className={cn(cardClass, "p-4")}>
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <ClipboardList className="size-4" />
                    </span>
                    <h2 className="text-[15px] font-semibold">
                      Teklif Koşulları
                    </h2>
                    <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      {enabledConditions.length} madde
                    </span>
                    {enabledConditions.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab("kosullar")}
                        className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
                      >
                        Tümünü Gör
                      </button>
                    ) : null}
                  </div>
                  {enabledConditions.length > 0 ? (
                    <ol className="mt-3 flex flex-col gap-2">
                      {enabledConditions.slice(0, 3).map((condition, index) => (
                        <li
                          key={condition.id}
                          className="flex items-start gap-2.5 rounded-xl bg-neutral-50 px-3 py-2.5 dark:bg-white/5"
                        >
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                            {index + 1}
                          </span>
                          <p className="line-clamp-2 flex-1 text-[13px] leading-5 text-neutral-700 dark:text-neutral-200">
                            {condition.text}
                          </p>
                        </li>
                      ))}
                      {enabledConditions.length > 3 ? (
                        <p className="pl-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                          +{enabledConditions.length - 3} madde daha
                        </p>
                      ) : null}
                    </ol>
                  ) : (
                    <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                      Seçili koşul maddesi bulunmuyor.
                    </p>
                  )}
                </section>

                <section className={cn(cardClass, "p-4")}>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-semibold">
                      Pakete Dahil Testler ({offer.tests?.length ?? 0})
                    </h2>
                    {testRows.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab("testler")}
                        className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
                      >
                        Tablo ile Gör
                      </button>
                    ) : null}
                  </div>
                  {offer.tests && offer.tests.length > 0 ? (
                    <div className="mt-3 flex max-h-28 flex-wrap content-start gap-1.5 overflow-y-auto pr-1">
                      {offer.tests.map((testName) => {
                        const testId = testIdByName.get(testName);
                        return onOpenTest && testId !== undefined ? (
                          <button
                            key={testName}
                            type="button"
                            onClick={() => onOpenTest(testId)}
                            title="Test detayını aç"
                            className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition hover:bg-blue-600/15 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:bg-white/10 dark:text-neutral-200 dark:hover:text-blue-300"
                          >
                            {testName}
                          </button>
                        ) : (
                          <span
                            key={testName}
                            className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                          >
                            {testName}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                      Pakete dahil test bulunmuyor.
                    </p>
                  )}
                </section>
              </div>

              <section className={cn(cardClass, "shrink-0 p-4")}>
                <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                  Firmanın Taramaları
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {relatedScreenings.length} kayıt
                  </span>
                </h2>
                {relatedScreenings.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {relatedScreenings.map((screening) => {
                      const screeningMeta =
                        screeningStatusMeta[screening.status];
                      return (
                        <li
                          key={screening.id}
                          onClick={
                            onOpenScreening
                              ? () => onOpenScreening(screening.id)
                              : undefined
                          }
                          title={
                            onOpenScreening ? "Tarama detayını aç" : undefined
                          }
                          className={cn(
                            "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                            onOpenScreening &&
                              "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                          )}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                            <CalendarDays className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium">
                              {screening.title}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {formatScreeningDate(screening.date)} •{" "}
                              {screening.time}
                              {screening.endTime
                                ? `–${screening.endTime}`
                                : ""}{" "}
                              •{" "}
                              {screening.employeeCount.toLocaleString("tr-TR")}{" "}
                              kişi
                            </span>
                          </span>
                          {onOpenScreening ? (
                            <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                          ) : null}
                          <span
                            className={cn(
                              "hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold sm:inline-flex",
                              screeningMeta.chipClass,
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                screeningMeta.dotClass,
                              )}
                            />
                            {screeningMeta.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                    Bu firma için kayıtlı tarama bulunmuyor.
                  </p>
                )}
              </section>
            </div>
          ) : null}

          {activeTab === "testler" ? (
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
                <h2 className="text-[15px] font-semibold">
                  Pakete Dahil Testler
                </h2>
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {testRows.length} kalem
                </span>
                <span className="ml-auto hidden text-[11px] text-neutral-500 sm:block dark:text-neutral-400">
                  Miktar = kapsanan çalışan sayısı
                </span>
              </div>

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
                    {testRows.map((row, index) => (
                      <tr
                        key={`${row.name}-${index}`}
                        className={cn(
                          "transition hover:bg-blue-50 dark:hover:bg-blue-400/5",
                          index % 2 === 1 &&
                            "bg-neutral-50 dark:bg-white/[0.02]",
                        )}
                      >
                        <td className="px-3.5 py-2.5 font-medium">
                          {onOpenTest &&
                          testIdByName.get(row.name) !== undefined ? (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenTest(testIdByName.get(row.name)!)
                              }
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
                          {formatMoney(row.price, currency)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums">
                          {formatMoney(row.total, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                    Açıklamalar
                  </p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                    Birim fiyatlar kişi başı tutarlardır; tablodaki miktar,
                    kapsanan {offer.employeeCount.toLocaleString("tr-TR")}{" "}
                    çalışan sayısıdır. KDV oranı %{offer.vatRate} olarak
                    uygulanmıştır.
                  </p>
                </div>
                <div className="w-full shrink-0 rounded-2xl border border-neutral-200 p-3 dark:border-white/10 sm:w-72">
                  <BreakdownRow
                    label="Ara Toplam"
                    value={formatMoney(totals.subtotal, currency)}
                  />
                  {totals.discountAmount > 0 ? (
                    <BreakdownRow
                      label={
                        (offer.discountType ?? "percent") === "amount"
                          ? "İndirim"
                          : `İndirim (%${offer.discountRate ?? 0})`
                      }
                      value={`-${formatMoney(totals.discountAmount, currency)}`}
                    />
                  ) : null}
                  <BreakdownRow
                    label={`KDV (%${offer.vatRate})`}
                    value={formatMoney(totals.vatAmount, currency)}
                  />
                  <div className="mt-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-white">
                    <div className="flex items-end justify-between gap-3">
                      <span className="text-sm font-semibold">
                        Genel Toplam
                      </span>
                      <span className="text-base font-bold tracking-tight">
                        {formatMoney(totals.grandTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "onyazi" ? (
            <section
              role="tabpanel"
              className={cn(
                cardClass,
                "flex min-h-0 flex-1 flex-col overflow-y-auto p-4",
              )}
            >
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <ScrollText className="size-4" />
                </span>
                <h2 className="text-[15px] font-semibold">Önyazı</h2>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {(offer.coverLetter ?? "").trim().length} karakter
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyCover}
                  className="ml-auto h-9 rounded-xl px-3.5"
                >
                  <Copy className="size-4" />
                  Kopyala
                </Button>
              </div>
              <textarea
                aria-label="Önyazı metni"
                value={offer.coverLetter ?? ""}
                onChange={(event) =>
                  onUpdate?.({ ...offer, coverLetter: event.target.value })
                }
                placeholder="Önyazı metnini buraya yazın..."
                className="mt-3 min-h-40 flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-7 text-neutral-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:focus:border-blue-400"
              />
              <p className="mt-2 shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
                Değişiklikler anında kaydedilir.
              </p>
            </section>
          ) : null}

          {activeTab === "kosullar" ? (
            <section
              role="tabpanel"
              className={cn(
                cardClass,
                "flex min-h-0 flex-1 flex-col overflow-y-auto p-4",
              )}
            >
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <ClipboardList className="size-4" />
                </span>
                Teklif Koşulları
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {enabledConditions.length} madde
                </span>
              </h2>
              {(offer.conditions ?? []).length > 0 ? (
                <ol className="mt-4 flex flex-col gap-2.5">
                  {(offer.conditions ?? []).map((condition, index) => (
                    <li
                      key={condition.id}
                      className={cn(
                        "flex items-start gap-2.5 rounded-xl bg-neutral-50 p-2.5 transition dark:bg-white/5",
                        !condition.enabled && "opacity-60",
                      )}
                    >
                      <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-[11px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        {index + 1}
                      </span>
                      <SelectionCheckbox
                        checked={condition.enabled}
                        onToggle={() => toggleCondition(condition.id)}
                        label={`${index + 1}. koşul maddesini ${condition.enabled ? "kaldır" : "seç"}`}
                        className="mt-2 shrink-0"
                      />
                      <textarea
                        rows={2}
                        value={condition.text}
                        onChange={(event) =>
                          updateConditionText(condition.id, event.target.value)
                        }
                        aria-label={`${index + 1}. koşul maddesi`}
                        placeholder="Koşul maddesi yazın..."
                        className="max-h-40 min-h-14 flex-1 resize-none rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm leading-5 text-neutral-800 outline-none transition [field-sizing:content] focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-blue-400"
                      />
                      <button
                        type="button"
                        onClick={() => deleteCondition(condition.id)}
                        aria-label={`${index + 1}. maddeyi sil`}
                        title="Maddeyi sil"
                        className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Henüz koşul maddesi yok. Aşağıdan yeni madde ekleyebilirsiniz.
                </p>
              )}
              <div className="mt-3 flex shrink-0 items-center gap-2">
                <Input
                  value={newConditionText}
                  onChange={(event) => setNewConditionText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCondition();
                    }
                  }}
                  placeholder="Yeni koşul maddesi yazın... (Enter ile ekleyin)"
                  aria-label="Yeni koşul maddesi"
                  className="h-9 flex-1"
                />
                <Button
                  type="button"
                  onClick={addCondition}
                  disabled={!newConditionText.trim()}
                  className="h-9 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
                >
                  <Plus className="size-4" />
                  Madde Ekle
                </Button>
              </div>
            </section>
          ) : null}

          {activeTab === "notlar" ? (
            <section
              role="tabpanel"
              className={cn(
                cardClass,
                "flex min-h-0 flex-1 flex-col overflow-y-auto p-4",
              )}
            >
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <NotebookPen className="size-4" />
                </span>
                Notlar
              </h2>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Değişiklikler anında kaydedilir.
                </span>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
                  {(offer.notes ?? "").length} karakter
                </span>
              </div>
              <textarea
                aria-label="Teklif notları"
                value={offer.notes ?? ""}
                onChange={(event) =>
                  onUpdate?.({ ...offer, notes: event.target.value })
                }
                placeholder="Bu teklif için notlarınızı buraya yazın..."
                className="mt-2 min-h-40 flex-1 resize-none rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:focus:border-blue-400"
              />
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
