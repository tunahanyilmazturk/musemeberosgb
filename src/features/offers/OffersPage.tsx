import { useEffect, useMemo, useRef, useState } from "react";

import {
  Download,
  Eye,
  FileDown,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  BulkActionBar,
  bulkActionButtonClass,
} from "@/components/data-list/BulkActionBar";
import { Pagination } from "@/components/data-list/Pagination";
import {
  CheckboxVisual,
  SelectionCheckbox,
} from "@/components/data-list/SelectionCheckbox";
import { SortableHeader } from "@/components/data-list/SortableHeader";
import { useListPagination } from "@/components/data-list/useListPagination";
import { useSort, type SortColumn } from "@/components/data-list/useSort";
import { useSelection } from "@/components/data-list/useSelection";
import { ViewToggle, type ViewMode } from "@/components/data-list/ViewToggle";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { OfferCard } from "@/features/offers/components/OfferCard";
import { OfferCreatePage } from "@/features/offers/components/OfferCreatePage";
import { OfferDetailPage } from "@/features/offers/components/OfferDetailPage";
import { OfferFormModal } from "@/features/offers/components/OfferFormModal";
import { openOfferPdf } from "@/features/offers/components/offer-pdf";
import {
  loadOffers,
  nextOfferCode,
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  saveOffers,
  type Offer,
  type OfferStatus,
} from "@/features/offers/data/offers-data";
import {
  OFFERS_SETTINGS_KEY,
  defaultOffersSettings,
  loadSettings,
  type OffersSettings,
} from "@/features/settings/data/settings-data";
import { addDaysIso, formatDateTr, formatMoney, todayIso } from "@/lib/format";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { downloadCsv } from "@/lib/csv";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | OfferStatus;

type OfferSortKey =
  | "code"
  | "title"
  | "company"
  | "type"
  | "employees"
  | "unitPrice"
  | "total"
  | "validUntil"
  | "status";

const offerSortColumns: SortColumn<Offer, OfferSortKey>[] = [
  { key: "code", label: "Teklif No", value: (offer) => offer.code ?? "" },
  {
    key: "title",
    label: "Başlık",
    value: (offer) =>
      offer.title?.trim() ||
      `${offer.companyName} ${offer.offerType ? offerTypeLabels[offer.offerType] : ""} Teklifi`,
  },
  { key: "company", label: "Firma", value: (offer) => offer.companyName },
  {
    key: "type",
    label: "Teklif Türü",
    value: (offer) => (offer.offerType ? offerTypeLabels[offer.offerType] : ""),
  },
  { key: "employees", label: "Kişi", value: (offer) => offer.employeeCount },
  { key: "unitPrice", label: "Birim Fiyat", value: (offer) => offer.unitPrice },
  {
    key: "total",
    label: "Genel Toplam",
    value: (offer) => offerTotals(offer).grandTotal,
  },
  {
    key: "validUntil",
    label: "Geçerlilik",
    value: (offer) => offer.validUntil,
  },
  {
    key: "status",
    label: "Durum",
    value: (offer) => offerStatusMeta[offer.status].label,
  },
];

type OfferPreset = "all" | "expiring" | "expired";

const OFFERS_PRESET_KEY = "osgbhub-offers-preset";

const offerPresets: { id: OfferPreset; label: string }[] = [
  { id: "all", label: "Tüm Teklifler" },
  { id: "expiring", label: "Süresi Dolmak Üzere" },
  { id: "expired", label: "Süresi Dolmuş" },
];

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "taslak", label: "Taslak" },
  { id: "beklemede", label: "Beklemede" },
  { id: "kabul", label: "Kabul Edildi" },
  { id: "reddedildi", label: "Reddedildi" },
];

const rowActionClass =
  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export function OffersPage({
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  onOpenDetail,
}: InitialSelectionProps & { onOpenDetail?: DetailNavigationRequest } = {}) {
  const [offers, setOffers] = useState<Offer[]>(loadOffers);
  const [prefs] = useState<OffersSettings>(() =>
    loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [presetFilter, setPresetFilter] = useState<OfferPreset>(() => {
    const saved = readStorage(OFFERS_PRESET_KEY);
    return saved === "expiring" || saved === "expired" ? saved : "all";
  });
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(() =>
    initialSelectedId != null
      ? (offers.find((offer) => offer.id === initialSelectedId) ?? null)
      : null,
  );
  const initialConsumedRef = useRef(false);
  useEffect(() => {
    if (initialSelectedId != null && !initialConsumedRef.current) {
      initialConsumedRef.current = true;
      onInitialSelectionConsumed?.();
    }
  }, [initialSelectedId, initialSelectionNonce, onInitialSelectionConsumed]);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    readStorage("osgbhub-offers-view") === "grid" ? "grid" : "list",
  );

  const currency = prefs.currency;

  const companiesByName = useMemo(
    () =>
      new Map(
        loadCompanies().map((company) => [company.name, company] as const),
      ),
    [],
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    const today = todayIso();
    const weekLater = addDaysIso(today, 7);
    return offers.filter((offer) => {
      if (statusFilter !== "all" && offer.status !== statusFilter) {
        return false;
      }
      if (
        presetFilter === "expiring" &&
        !(
          offer.status === "beklemede" &&
          offer.validUntil >= today &&
          offer.validUntil <= weekLater
        )
      ) {
        return false;
      }
      if (
        presetFilter === "expired" &&
        !(
          offer.validUntil < today &&
          offer.status !== "kabul" &&
          offer.status !== "reddedildi"
        )
      ) {
        return false;
      }
      if (!query) {
        return true;
      }
      return `${offer.code ?? ""} ${offer.title ?? ""} ${offer.companyName} ${offer.packageName} ${offer.offerType ? offerTypeLabels[offer.offerType] : ""}`
        .toLocaleLowerCase("tr-TR")
        .includes(query);
    });
  }, [offers, searchQuery, statusFilter, presetFilter]);

  function changePreset(preset: OfferPreset) {
    setPresetFilter(preset);
    writeStorage(OFFERS_PRESET_KEY, preset);
    setPage(1);
  }

  const {
    sortedItems: sortedOffers,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, offerSortColumns);

  const [listContainer, setListContainer] = useState<HTMLDivElement | null>(
    null,
  );

  const {
    page: safePage,
    pageCount,
    pageSize,
    effectivePageSize,
    setPage,
    setPageSize,
    pagedItems: pagedOffers,
  } = useListPagination(sortedOffers, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: OfferSortKey) {
    toggleSort(key);
    setPage(1);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedOffers);

  function changeViewMode(next: ViewMode) {
    setViewMode(next);
    setPage(1);
    writeStorage("osgbhub-offers-view", next);
  }

  function bulkSetStatus(status: OfferStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = offers.map((offer) =>
      selectedIds.has(offer.id) ? { ...offer, status } : offer,
    );
    setOffers(next);
    saveOffers(next);
    clearSelection();
    toast.success(`${count} teklifin durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = offers.filter((offer) => !selectedIds.has(offer.id));
    setOffers(next);
    saveOffers(next);
    if (selectedOffer && selectedIds.has(selectedOffer.id)) {
      setSelectedOffer(null);
    }
    clearSelection();
    toast.success(`${count} teklif silindi`);
  }

  function handleExportOffers() {
    downloadCsv(
      "teklifler.csv",
      [
        "Teklif No",
        "Başlık",
        "Firma",
        "Teklif Türü",
        "Kişi",
        "Birim Fiyat",
        "Genel Toplam",
        "Geçerlilik",
        "Durum",
      ],
      sortedOffers.map((offer) => [
        offer.code ?? "",
        offer.title?.trim() ||
          `${offer.companyName} ${offer.offerType ? offerTypeLabels[offer.offerType] : ""} Teklifi`,
        offer.companyName,
        offer.offerType ? offerTypeLabels[offer.offerType] : "",
        offer.employeeCount,
        offer.unitPrice,
        offerTotals(offer).grandTotal,
        offer.validUntil,
        offerStatusMeta[offer.status].label,
      ]),
    );
    toast.success("CSV indirildi", {
      description: `${sortedOffers.length} teklif dışa aktarıldı.`,
    });
  }

  function handleSave(
    values: Parameters<
      React.ComponentProps<typeof OfferFormModal>["onSave"]
    >[0],
  ) {
    const employeeCount = Number.parseInt(values.employeeCount, 10) || 0;
    const unitPrice =
      Number.parseFloat(values.unitPrice.replace(",", ".")) || 0;

    if (editingOffer) {
      const updated: Offer = {
        ...editingOffer,
        title: values.title?.trim() ? values.title.trim() : editingOffer.title,
        companyName: values.companyName,
        packageName: values.packageName,
        employeeCount,
        unitPrice,
        vatRate: values.vatRate,
        discountRate: values.discountRate ?? editingOffer.discountRate ?? 0,
        discountType: values.discountType ?? editingOffer.discountType,
        discountAmount:
          values.discountAmount ?? editingOffer.discountAmount ?? 0,
        tests: values.tests ?? editingOffer.tests ?? [],
        offerType: values.offerType ?? editingOffer.offerType,
        offerDate: values.offerDate ?? editingOffer.offerDate,
        coverLetter: values.coverLetter?.trim()
          ? values.coverLetter.trim()
          : editingOffer.coverLetter,
        conditions: values.conditions ?? editingOffer.conditions ?? [],
        validUntil: values.validUntil,
        status: values.status,
        notes: values.notes.trim(),
      };
      const next = offers.map((offer) =>
        offer.id === updated.id ? updated : offer,
      );
      setOffers(next);
      saveOffers(next);
      setSelectedOffer((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Teklif güncellendi");
    } else {
      const created: Offer = {
        id: Date.now(),
        code: nextOfferCode(offers, values.offerDate),
        title: values.title?.trim() ? values.title.trim() : undefined,
        companyName: values.companyName,
        packageName: values.packageName,
        employeeCount,
        unitPrice,
        vatRate: values.vatRate,
        discountRate: values.discountRate ?? 0,
        discountType: values.discountType,
        discountAmount: values.discountAmount ?? 0,
        tests: values.tests ?? [],
        offerType: values.offerType,
        offerDate: values.offerDate,
        coverLetter: values.coverLetter?.trim()
          ? values.coverLetter.trim()
          : undefined,
        conditions: values.conditions ?? [],
        validUntil: values.validUntil,
        status: values.status,
        notes: values.notes.trim(),
      };
      const next = [created, ...offers];
      setOffers(next);
      saveOffers(next);
      setSelectedOffer(created);
      toast.success("Teklif kaydedildi", {
        description: `${created.companyName} için teklif oluşturuldu.`,
      });
    }

    setFormOpen(false);
    setEditingOffer(null);
  }

  function handleDelete(offer: Offer) {
    const next = offers.filter((item) => item.id !== offer.id);
    setOffers(next);
    saveOffers(next);
    setSelectedOffer(null);
    toast.success("Teklif silindi", {
      description: `${offer.companyName} teklifi kaldırıldı.`,
    });
  }

  async function handleOpenPdf(offer: Offer) {
    try {
      await openOfferPdf(offer, {
        currency,
        paymentDays: prefs.paymentDays,
      });
    } catch {
      toast.error("PDF oluşturulamadı");
    }
  }

  function handleRowDelete(offer: Offer) {
    if (deletingId === offer.id) {
      setDeletingId(null);
      handleDelete(offer);
      return;
    }
    setDeletingId(offer.id);
    window.setTimeout(() => {
      setDeletingId((current) => (current === offer.id ? null : current));
    }, 4000);
  }

  function handleAccept(offer: Offer) {
    const updated = { ...offer, status: "kabul" as OfferStatus };
    const next = offers.map((item) =>
      item.id === updated.id ? updated : item,
    );
    setOffers(next);
    saveOffers(next);
    setSelectedOffer(updated);
    toast.success("Teklif kabul edildi", {
      description: `${offer.companyName} teklifi kabul edildi olarak işaretlendi.`,
    });
  }

  function openEdit(offer: Offer) {
    setEditingOffer(offer);
    setSelectedOffer(offer);
    setFormOpen(true);
  }

  if (createOpen) {
    return (
      <OfferCreatePage
        defaultVatRate={Number.parseInt(prefs.vatRate, 10) || 20}
        currency={currency}
        paymentDays={prefs.paymentDays}
        onBack={() => setCreateOpen(false)}
        onSave={(values) => {
          handleSave(values);
          setCreateOpen(false);
        }}
      />
    );
  }

  if (selectedOffer && !formOpen) {
    return (
      <OfferDetailPage
        offer={selectedOffer}
        currency={currency}
        paymentDays={prefs.paymentDays}
        onOpenCompany={
          onOpenDetail ? (id) => onOpenDetail("companies", id) : undefined
        }
        onOpenTest={
          onOpenDetail ? (id) => onOpenDetail("tests", id) : undefined
        }
        onOpenScreening={
          onOpenDetail ? (id) => onOpenDetail("screenings", id) : undefined
        }
        onBack={() => setSelectedOffer(null)}
        onEdit={openEdit}
        onAccept={handleAccept}
        onDelete={handleDelete}
        onUpdate={(updated) => {
          const next = offers.map((offer) =>
            offer.id === updated.id ? updated : offer,
          );
          setOffers(next);
          saveOffers(next);
          setSelectedOffer(updated);
        }}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Teklifler
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Firmalara sunulan tarama tekliflerini yönetin.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportOffers}
            aria-label="Teklifleri CSV olarak dışa aktar"
            className="h-9 rounded-xl"
          >
            <Download />
            <span className="hidden sm:inline">Dışa Aktar</span>
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditingOffer(null);
              setCreateOpen(true);
            }}
            className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus />
            Yeni Teklif
          </Button>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSelectPage}
          disabled={pagedOffers.length === 0}
          aria-pressed={allPageSelected}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
        >
          <CheckboxVisual checked={allPageSelected} />
          {allPageSelected ? "Seçimi kaldır" : "Sayfayı seç"}
        </button>

        <div className="relative w-full max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Başlık, firma veya paket ara..."
            aria-label="Teklif ara"
            className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
          />
        </div>

        <div
          className="flex gap-1.5 overflow-x-auto"
          aria-label="Hızlı filtreler"
        >
          {offerPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => changePreset(preset.id)}
              aria-pressed={presetFilter === preset.id}
              title="Kaydedilmiş hızlı filtre"
              className={cn(
                "h-8 shrink-0 rounded-full px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/40 dark:focus-visible:ring-amber-300/60",
                presetFilter === preset.id
                  ? "bg-amber-600 text-white shadow-lg shadow-amber-600/25"
                  : "border border-amber-600/30 bg-amber-50 text-amber-800 hover:border-amber-600/60 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200 dark:hover:border-amber-300/50",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => {
                setStatusFilter(filter.id);
                setPage(1);
              }}
              aria-pressed={statusFilter === filter.id}
              className={cn(
                "h-8 shrink-0 rounded-full px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                statusFilter === filter.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <p className="ml-auto shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
          {filtered.length} teklif listeleniyor
        </p>

        <ViewToggle view={viewMode} onChange={changeViewMode} />
      </div>

      <BulkActionBar
        key={[...selectedIds].sort((a, b) => a - b).join(",")}
        count={selectedIds.size}
        itemLabel="teklif"
        onClear={clearSelection}
        onDelete={bulkDelete}
      >
        <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
          Durum:
        </span>
        <button
          type="button"
          onClick={() => bulkSetStatus("kabul")}
          className={bulkActionButtonClass}
        >
          Kabul Edildi
        </button>
        <button
          type="button"
          onClick={() => bulkSetStatus("beklemede")}
          className={bulkActionButtonClass}
        >
          Beklemede
        </button>
      </BulkActionBar>

      <div
        ref={setListContainer}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
      >
        {filtered.length > 0 ? (
          viewMode === "list" ? (
            <div className={cn(cardClass, "overflow-x-auto")}>
              <table className="w-full min-w-[1080px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-white/10">
                    <th scope="col" className="w-12 px-4 py-3">
                      <button
                        type="button"
                        onClick={toggleSelectPage}
                        aria-pressed={allPageSelected}
                        aria-label="Sayfadaki tüm teklifleri seç"
                        className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                      >
                        <CheckboxVisual checked={allPageSelected} />
                      </button>
                    </th>
                    {offerSortColumns.map((column) => (
                      <SortableHeader
                        key={column.key}
                        label={column.label}
                        direction={getSortDirection(column.key)}
                        onSort={() => handleSort(column.key)}
                      />
                    ))}
                    <th scope="col" className="px-4 py-3 text-right">
                      <span className="sr-only">İşlemler</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
                  {pagedOffers.map((offer) => {
                    const meta = offerStatusMeta[offer.status];
                    const offerTitle =
                      offer.title?.trim() ||
                      `${offer.companyName} ${offer.offerType ? offerTypeLabels[offer.offerType] : ""} Teklifi`;
                    const offerTypeLabel = offer.offerType
                      ? offerTypeLabels[offer.offerType]
                      : "—";
                    return (
                      <tr
                        key={offer.id}
                        className={cn(
                          "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                          selectedIds.has(offer.id) &&
                            "bg-blue-600/5 dark:bg-blue-400/5",
                        )}
                      >
                        <td className="w-12 px-4 py-3">
                          <SelectionCheckbox
                            checked={selectedIds.has(offer.id)}
                            onToggle={() => toggleSelect(offer)}
                            label={`Teklifi seç: ${offer.companyName}`}
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-600 dark:text-neutral-300">
                          {offer.code ?? "—"}
                        </td>
                        <td className="max-w-[220px] px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedOffer(offer)}
                            title={offerTitle}
                            className="block w-full truncate text-left font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
                          >
                            {offerTitle}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedOffer(offer)}
                            title="Detayı görüntüle"
                            className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                          >
                            <CompanyLogo
                              name={offer.companyName}
                              logo={
                                companiesByName.get(offer.companyName)?.logo
                              }
                              index={
                                companiesByName.get(offer.companyName)?.id ??
                                offer.id
                              }
                              className="size-9 rounded-xl"
                              textClassName="text-xs font-bold"
                            />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                                {offer.companyName}
                              </span>
                              <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                {companiesByName.get(offer.companyName)
                                  ?.sector ?? "—"}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          {offer.offerType ? (
                            <span
                              className={cn(
                                "inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                                offer.offerType === "ise-giris"
                                  ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                                  : "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
                              )}
                            >
                              {offerTypeLabel}
                            </span>
                          ) : (
                            <span className="text-neutral-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {offer.employeeCount.toLocaleString("tr-TR")}
                        </td>
                        <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {formatMoney(offer.unitPrice, currency)}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {formatMoney(offerTotals(offer).grandTotal, currency)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {formatDateTr(offer.validUntil)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                              meta.chipClass,
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                meta.dotClass,
                              )}
                            />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedOffer(offer)}
                              aria-label="Görüntüle"
                              title="Görüntüle"
                              className={rowActionClass}
                            >
                              <Eye className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleOpenPdf(offer)}
                              aria-label="PDF görüntüle"
                              title="PDF görüntüle"
                              className={rowActionClass}
                            >
                              <FileDown className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(offer)}
                              aria-label="Teklifi düzenle"
                              title="Düzenle"
                              className={rowActionClass}
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRowDelete(offer)}
                              aria-label={
                                deletingId === offer.id
                                  ? "Silmek için tekrar tıkla"
                                  : "Teklifi sil"
                              }
                              title={
                                deletingId === offer.id
                                  ? "Emin misiniz? Tekrar tıklayın"
                                  : "Sil"
                              }
                              className={cn(
                                rowActionClass,
                                deletingId === offer.id &&
                                  "border-red-600 bg-red-600 text-white hover:border-red-600 hover:bg-red-600 hover:text-white dark:border-red-500 dark:bg-red-600 dark:hover:border-red-500 dark:hover:bg-red-600",
                              )}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {pagedOffers.map((offer, index) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  index={index}
                  currency={currency}
                  selected={selectedIds.has(offer.id)}
                  onToggleSelect={toggleSelect}
                  onView={setSelectedOffer}
                  onEdit={openEdit}
                  onPdf={(offer) => void handleOpenPdf(offer)}
                  onDelete={handleRowDelete}
                  deleting={deletingId === offer.id}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <FileText className="size-7" />
            </span>
            <h2 className="mt-4 font-semibold">
              {searchQuery || statusFilter !== "all"
                ? "Teklif bulunamadı"
                : "Henüz teklif yok"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {searchQuery || statusFilter !== "all"
                ? "Arama veya filtrelere uyan teklif bulunamadı."
                : "İlk teklifi oluşturarak başlayın."}
            </p>
          </div>
        )}
      </div>

      {filtered.length > 0 ? (
        <Pagination
          page={safePage}
          pageCount={pageCount}
          pageSize={pageSize}
          effectivePageSize={effectivePageSize}
          total={filtered.length}
          itemLabel="teklif"
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      {formOpen ? (
        <OfferFormModal
          initialOffer={editingOffer}
          defaultVatRate={Number.parseInt(prefs.vatRate, 10) || 20}
          currency={currency}
          onClose={() => {
            setFormOpen(false);
            setEditingOffer(null);
          }}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
