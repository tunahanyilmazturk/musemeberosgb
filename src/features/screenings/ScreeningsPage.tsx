import type { Offer } from "@/features/offers/data/offers-data";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  CalendarDays,
  Download,
  Eye,
  FileDown,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { toast } from "sonner";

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
import { useResponsiveView } from "@/components/data-list/useResponsiveView";
import { ViewToggle, type ViewMode } from "@/components/data-list/ViewToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { ScreeningCard } from "@/features/screenings/components/ScreeningCard";
import { ScreeningCreatePage } from "@/features/screenings/components/ScreeningCreatePage";
import {
  downloadScreeningPdf,
  openScreeningPdf,
} from "@/features/screenings/components/screening-pdf";
import { ScreeningDetailPage } from "@/features/screenings/components/ScreeningDetailPage";
import { ScreeningFormModal } from "@/features/screenings/components/ScreeningFormModal";
import {
  allScreeningSessions,
  completeScreening,
  loadScreenings,
  nextScreeningCode,
  saveScreenings,
  sessionsDurationMinutes,
  screeningScheduleLabel,
  screeningStatusMeta,
  type Screening,
  type ScreeningStatus,
} from "@/features/screenings/data/screenings-data";
import {
  OFFERS_SETTINGS_KEY,
  SCREENINGS_SETTINGS_KEY,
  defaultOffersSettings,
  defaultScreeningsSettings,
  loadSettings,
  type OffersSettings,
  type ScreeningsSettings,
} from "@/features/settings/data/settings-data";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { downloadCsv } from "@/lib/csv";
import { addDaysIso, todayIso } from "@/lib/format";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | ScreeningStatus;

type ScreeningPreset = "all" | "today" | "week" | "active";

const SCREENINGS_PRESET_KEY = "osgbhub-screenings-preset";

const screeningPresets: { id: ScreeningPreset; label: string }[] = [
  { id: "all", label: "Tüm tarihler" },
  { id: "today", label: "Bugün" },
  { id: "week", label: "Bu Hafta" },
  { id: "active", label: "Aktif Planlar" },
];

type ScreeningSortKey =
  | "code"
  | "title"
  | "date"
  | "time"
  | "location"
  | "employees"
  | "team"
  | "status";

const screeningSortColumns: SortColumn<Screening, ScreeningSortKey>[] = [
  {
    key: "code",
    label: "Tarama No",
    value: (screening) => screening.code ?? "",
  },
  { key: "title", label: "Tarama", value: (screening) => screening.title },
  {
    key: "date",
    label: "Tarih",
    value: (screening) => `${screening.date}T${screening.time}`,
  },
  { key: "time", label: "Saat", value: (screening) => screening.time },
  { key: "location", label: "Konum", value: (screening) => screening.location },
  {
    key: "employees",
    label: "Çalışan",
    value: (screening) => screening.employeeCount,
  },
  { key: "team", label: "Ekip", value: (screening) => screening.assignedTeam },
  {
    key: "status",
    label: "Durum",
    value: (screening) => screeningStatusMeta[screening.status].label,
  },
];

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "planlandi", label: "Planlandı" },
  { id: "devam", label: "Devam Ediyor" },
  { id: "tamamlandi", label: "Tamamlandı" },
  { id: "iptal", label: "İptal" },
];

const rowActionClass =
  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export type ScreeningCreateRequest = {
  offer?: Offer;
  date: string;
  nonce: number;
};

export function ScreeningsPage({
  onOpenDetail,
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  createRequest,
  onCreateConsumed,
}: {
  onCreateConsumed?: () => void;
  onOpenDetail?: DetailNavigationRequest;
  createRequest?: ScreeningCreateRequest | null;
} & InitialSelectionProps = {}) {
  const [screenings, setScreenings] = useState<Screening[]>(loadScreenings);
  const [prefs] = useState<ScreeningsSettings>(() =>
    loadSettings(SCREENINGS_SETTINGS_KEY, defaultScreeningsSettings),
  );
  const [offersPrefs] = useState<OffersSettings>(() =>
    loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [presetFilter, setPresetFilter] = useState<ScreeningPreset>(() => {
    const saved = readStorage(SCREENINGS_PRESET_KEY);
    return saved === "today" || saved === "week" || saved === "active"
      ? saved
      : "all";
  });
  const [selectedScreening, setSelectedScreening] = useState<Screening | null>(
    () =>
      initialSelectedId != null
        ? (screenings.find((item) => item.id === initialSelectedId) ?? null)
        : null,
  );
  const initialConsumedRef = useRef(false);
  useEffect(() => {
    if (initialSelectedId != null && !initialConsumedRef.current) {
      initialConsumedRef.current = true;
      onInitialSelectionConsumed?.();
    }
  }, [initialSelectedId, initialSelectionNonce, onInitialSelectionConsumed]);
  const [editingScreening, setEditingScreening] = useState<Screening | null>(
    null,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [sourceOffer, setSourceOffer] = useState<Offer>();
  const onCreateConsumedRef = useRef(onCreateConsumed);
  useEffect(() => {
    onCreateConsumedRef.current = onCreateConsumed;
  }, [onCreateConsumed]);
  useEffect(() => {
    if (createRequest) onCreateConsumedRef.current?.();
  }, [createRequest]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialDate, setCreateInitialDate] = useState<
    string | undefined
  >(undefined);

  const [consumedCreateNonce, setConsumedCreateNonce] = useState<number | null>(
    null,
  );

  // Dışarıdan gelen oluşturma isteği (ör. takvimden) yeni nonce ile geldiyse
  // sihirbazı o tarihle aç; render sırasında ayarlama deseni.
  if (createRequest && createRequest.nonce !== consumedCreateNonce) {
    setConsumedCreateNonce(createRequest.nonce);
    setCreateInitialDate(createRequest.date);
    setSourceOffer(createRequest.offer);
    setEditingScreening(null);
    setSelectedScreening(null);
    setCreateOpen(true);
  }
  const [viewMode, setViewMode] = useResponsiveView("osgbhub-screenings-view");

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    const today = todayIso();
    const weekLater = addDaysIso(today, 7);
    return screenings.filter((screening) => {
      if (statusFilter !== "all" && screening.status !== statusFilter) {
        return false;
      }
      if (presetFilter === "today") {
        const happensToday = allScreeningSessions(screening).some(
          (session) => session.date <= today && session.endDate >= today,
        );
        if (!happensToday) {
          return false;
        }
      } else if (presetFilter === "week") {
        if (!(screening.date >= today && screening.date <= weekLater)) {
          return false;
        }
      } else if (presetFilter === "active") {
        if (screening.status !== "planlandi" && screening.status !== "devam") {
          return false;
        }
      }
      if (!query) {
        return true;
      }
      return `${screening.code ?? ""} ${screening.title} ${screening.companyName} ${screening.assignedTeam} ${screening.location}`
        .toLocaleLowerCase("tr-TR")
        .includes(query);
    });
  }, [screenings, searchQuery, statusFilter, presetFilter]);

  function changePreset(preset: ScreeningPreset) {
    setPresetFilter(preset);
    writeStorage(SCREENINGS_PRESET_KEY, preset);
    setPage(1);
  }

  const {
    sortedItems: sortedScreenings,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, screeningSortColumns);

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
    pagedItems: pagedScreenings,
  } = useListPagination(sortedScreenings, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: ScreeningSortKey) {
    toggleSort(key);
    setPage(1);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedScreenings);

  function changeViewMode(next: ViewMode) {
    setViewMode(next);
    setPage(1);
  }

  function bulkSetStatus(status: ScreeningStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = screenings.map((screening) =>
      selectedIds.has(screening.id) ? { ...screening, status } : screening,
    );
    setScreenings(next);
    saveScreenings(next);
    clearSelection();
    toast.success(`${count} taramanın durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = screenings.filter(
      (screening) => !selectedIds.has(screening.id),
    );
    setScreenings(next);
    saveScreenings(next);
    if (selectedScreening && selectedIds.has(selectedScreening.id)) {
      setSelectedScreening(null);
    }
    clearSelection();
    toast.success(`${count} tarama silindi`);
  }

  function handleExportScreenings() {
    downloadCsv(
      "taramalar.csv",
      [
        "Tarama No",
        "Tarama",
        "Firma",
        "Tarih",
        "Saat",
        "Konum",
        "Çalışan",
        "Ekip",
        "Durum",
      ],
      sortedScreenings.map((screening) => [
        screening.code ?? "",
        screening.title,
        screening.companyName,
        screening.date,
        screening.time,
        screening.location,
        screening.employeeCount,
        screening.assignedTeam,
        screeningStatusMeta[screening.status].label,
      ]),
    );
    toast.success("CSV indirildi", {
      description: `${sortedScreenings.length} tarama dışa aktarıldı.`,
    });
  }

  function handleSave(
    values: Parameters<
      React.ComponentProps<typeof ScreeningFormModal>["onSave"]
    >[0],
  ) {
    const companies = loadCompanies();
    const companyId =
      companies.find((company) => company.name === values.companyName)?.id ?? 0;
    const parsedUnitPrice =
      Number.parseFloat((values.unitPrice ?? "").replace(",", ".")) || 0;
    const employeeCount = Number.parseInt(values.employeeCount, 10) || 0;
    const durationMinutes =
      sessionsDurationMinutes([
        {
          date: values.date,
          time: values.time,
          endDate: values.endDate ?? values.date,
          endTime: values.endTime ?? values.time,
        },
        ...(values.extraSessions ?? []),
      ]) ||
      Number.parseInt(values.durationMinutes, 10) ||
      0;

    if (editingScreening) {
      const updated: Screening = {
        ...editingScreening,
        companyId,
        companyName: values.companyName,
        title: values.title,
        type: values.type ?? editingScreening.type,
        tests: values.tests ?? editingScreening.tests ?? [],
        testItems: values.testItems ?? editingScreening.testItems ?? [],
        teamMembers: values.teamMembers ?? editingScreening.teamMembers ?? [],
        equipmentIds:
          values.equipmentIds ?? editingScreening.equipmentIds ?? [],
        equipmentNames:
          values.equipmentNames ?? editingScreening.equipmentNames ?? [],
        date: values.date,
        time: values.time,
        endDate: values.endDate,
        endTime: values.endTime,
        extraSessions: values.extraSessions?.length
          ? values.extraSessions
          : undefined,
        unitPrice:
          parsedUnitPrice > 0 ? parsedUnitPrice : editingScreening.unitPrice,
        vatRate: values.vatRate ?? editingScreening.vatRate,
        discountRate: values.discountRate ?? editingScreening.discountRate,
        discountType: values.discountType ?? editingScreening.discountType,
        discountAmount:
          values.discountAmount ?? editingScreening.discountAmount,
        coverLetter: values.coverLetter?.trim()
          ? values.coverLetter
          : editingScreening.coverLetter,
        conditions: values.conditions?.length
          ? values.conditions
          : editingScreening.conditions,
        location: values.location,
        employeeCount,
        assignedTeam: values.assignedTeam,
        durationMinutes,
        status: values.status,
        notes: values.notes.trim(),
      };
      const next = screenings.map((item) =>
        item.id === updated.id ? updated : item,
      );
      setScreenings(next);
      saveScreenings(next);
      setSelectedScreening((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Tarama güncellendi");
    } else {
      const created: Screening = {
        offerId: sourceOffer?.id,
        offerCode: sourceOffer?.code,
        id: Date.now(),
        code: nextScreeningCode(screenings, values.date),
        companyId,
        companyName: values.companyName,
        title: values.title,
        type: values.type,
        tests: values.tests ?? [],
        testItems: values.testItems ?? [],
        teamMembers: values.teamMembers ?? [],
        equipmentIds: values.equipmentIds ?? [],
        equipmentNames: values.equipmentNames ?? [],
        date: values.date,
        time: values.time,
        endDate: values.endDate,
        endTime: values.endTime,
        extraSessions: values.extraSessions?.length
          ? values.extraSessions
          : undefined,
        unitPrice: parsedUnitPrice > 0 ? parsedUnitPrice : undefined,
        vatRate: values.vatRate,
        discountRate: values.discountRate,
        discountType: values.discountType,
        discountAmount: values.discountAmount,
        coverLetter: values.coverLetter?.trim()
          ? values.coverLetter
          : undefined,
        conditions: values.conditions?.length ? values.conditions : undefined,
        location: values.location,
        employeeCount,
        assignedTeam: values.assignedTeam,
        durationMinutes,
        status: values.status,
        notes: values.notes.trim(),
      };
      const next = [created, ...screenings];
      setScreenings(next);
      saveScreenings(next);
      setSelectedScreening(created);
      toast.success("Tarama kaydedildi", {
        description: `${created.companyName} için tarama planlandı.`,
      });
    }

    setFormOpen(false);
    setEditingScreening(null);
  }

  function handleDelete(screening: Screening) {
    const next = screenings.filter((item) => item.id !== screening.id);
    setScreenings(next);
    saveScreenings(next);
    setSelectedScreening(null);
    toast.success("Tarama silindi", {
      description: `${screening.companyName} taraması kaldırıldı.`,
    });
  }

  function handleComplete(screening: Screening) {
    const result = completeScreening(screenings, screening);
    setScreenings(result.screenings);
    saveScreenings(result.screenings);
    const completed = result.screenings.find(
      (item) => item.id === screening.id,
    );
    if (completed) {
      setSelectedScreening(completed);
    }
    toast.success("Tarama tamamlandı", {
      description: result.companiesUpdated
        ? `${screening.companyName} firma kapsamı güncellendi.`
        : `${screening.companyName} taraması tamamlandı olarak işaretlendi.`,
    });
  }

  async function handleOpenPdf(screening: Screening) {
    try {
      await openScreeningPdf(screening);
    } catch {
      toast.error("PDF oluşturulamadı");
    }
  }

  async function handleDownloadPdf(screening: Screening) {
    try {
      await downloadScreeningPdf(screening);
    } catch {
      toast.error("PDF oluşturulamadı");
    }
  }

  function openEdit(screening: Screening) {
    setEditingScreening(screening);
    setSelectedScreening(screening);
    setFormOpen(true);
  }

  if (createOpen) {
    return (
      <ScreeningCreatePage
        defaultDurationMinutes={
          Number.parseInt(prefs.defaultDuration, 10) || 120
        }
        defaultVatRate={Number.parseInt(offersPrefs.vatRate, 10) || 20}
        currency={offersPrefs.currency}
        paymentDays={offersPrefs.paymentDays}
        initialDate={createInitialDate}
        sourceOffer={sourceOffer}
        onBack={() => {
          setCreateOpen(false);
          setCreateInitialDate(undefined);
          setSourceOffer(undefined);
        }}
        onSave={(values) => {
          handleSave(values);
          setCreateOpen(false);
          setCreateInitialDate(undefined);
          setSourceOffer(undefined);
        }}
      />
    );
  }

  if (selectedScreening && !formOpen) {
    return (
      <ScreeningDetailPage
        screening={selectedScreening}
        onBack={() => setSelectedScreening(null)}
        onEdit={openEdit}
        onComplete={handleComplete}
        onDelete={handleDelete}
        onUpdate={(updated) => {
          const next = screenings.map((item) =>
            item.id === updated.id ? updated : item,
          );
          setScreenings(next);
          saveScreenings(next);
          setSelectedScreening(updated);
        }}
        onOpenCompany={
          onOpenDetail
            ? (companyId) => onOpenDetail("companies", companyId)
            : undefined
        }
        onOpenTeamMember={
          onOpenDetail
            ? (memberId) => onOpenDetail("team", memberId)
            : undefined
        }
        onOpenEquipment={
          onOpenDetail
            ? (equipmentId) => onOpenDetail("equipment", equipmentId)
            : undefined
        }
        onOpenTest={
          onOpenDetail ? (testId) => onOpenDetail("tests", testId) : undefined
        }
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Taramalar
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Mobil sağlık taramalarınızı planlayın ve takip edin.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportScreenings}
            aria-label="Taramaları CSV olarak dışa aktar"
            className="h-9 rounded-xl"
          >
            <Download />
            <span className="hidden sm:inline">Dışa Aktar</span>
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditingScreening(null);
              setCreateInitialDate(undefined);
              setSourceOffer(undefined);
              setCreateOpen(true);
            }}
            className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus />
            Yeni Tarama
          </Button>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSelectPage}
          disabled={pagedScreenings.length === 0}
          aria-pressed={allPageSelected}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
        >
          <CheckboxVisual checked={allPageSelected} />
          {allPageSelected ? "Seçimi kaldır" : "Sayfayı seç"}
        </button>

        <div className="relative min-w-40 max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Tarama, firma veya ekip ara..."
            aria-label="Tarama ara"
            className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
          />
        </div>

        <select
          aria-label="Hızlı filtreler"
          className="h-9 max-w-[48%] rounded-xl border border-neutral-300 bg-white px-2 text-xs dark:border-white/15 dark:bg-neutral-900"
          value={presetFilter}
          onChange={(e) => changePreset(e.target.value as ScreeningPreset)}
        >
          {screeningPresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Durum"
          className="h-9 max-w-[48%] rounded-xl border border-neutral-300 bg-white px-2 text-xs dark:border-white/15 dark:bg-neutral-900"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter);
            setPage(1);
          }}
        >
          {statusFilters.map((filter) => (
            <option key={filter.id} value={filter.id}>
              {filter.id === "all" ? "Tüm durumlar" : filter.label}
            </option>
          ))}
        </select>
        <p className="ml-auto hidden shrink-0 text-xs sm:block text-neutral-500 dark:text-neutral-400">
          {filtered.length} tarama listeleniyor
        </p>

        <ViewToggle view={viewMode} onChange={changeViewMode} />
      </div>

      <BulkActionBar
        key={[...selectedIds].sort((a, b) => a - b).join(",")}
        count={selectedIds.size}
        itemLabel="tarama"
        onClear={clearSelection}
        onDelete={bulkDelete}
      >
        <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
          Durum:
        </span>
        <button
          type="button"
          onClick={() => bulkSetStatus("planlandi")}
          className={bulkActionButtonClass}
        >
          Planlandı
        </button>
        <button
          type="button"
          onClick={() => bulkSetStatus("devam")}
          className={bulkActionButtonClass}
        >
          Devam Ediyor
        </button>
        <button
          type="button"
          onClick={() => bulkSetStatus("tamamlandi")}
          className={bulkActionButtonClass}
        >
          Tamamlandı
        </button>
      </BulkActionBar>

      <div
        ref={setListContainer}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
      >
        {filtered.length > 0 ? (
          viewMode === "list" ? (
            <div className={cn(cardClass, "operation-list overflow-x-auto")}>
              <table className="screenings-table w-full min-w-[700px] table-fixed text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-white/10">
                    <th scope="col" className="w-12 px-4 py-3">
                      <button
                        type="button"
                        onClick={toggleSelectPage}
                        aria-pressed={allPageSelected}
                        aria-label="Sayfadaki tüm taramaları seç"
                        className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                      >
                        <CheckboxVisual checked={allPageSelected} />
                      </button>
                    </th>
                    {screeningSortColumns.map((column) => (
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
                  {pagedScreenings.map((screening) => {
                    const meta = screeningStatusMeta[screening.status];
                    return (
                      <tr
                        key={screening.id}
                        className={cn(
                          "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                          selectedIds.has(screening.id) &&
                            "bg-blue-600/5 dark:bg-blue-400/5",
                        )}
                      >
                        <td className="w-12 px-4 py-3">
                          <SelectionCheckbox
                            checked={selectedIds.has(screening.id)}
                            onToggle={() => toggleSelect(screening)}
                            label={`Taramayı seç: ${screening.title}`}
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-600 dark:text-neutral-300">
                          {screening.code ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedScreening(screening)}
                            title={
                              screening.title + " • " + screening.companyName
                            }
                            className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                              <CalendarDays className="size-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                                {screening.title}
                              </span>
                              <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                {screening.companyName}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {screeningScheduleLabel(screening).dateLabel}
                          <span className="compact-info block text-xs">
                            {screeningScheduleLabel(screening).timeLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {screeningScheduleLabel(screening).timeLabel}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {screening.location || "—"}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {screening.employeeCount.toLocaleString("tr-TR")}
                        </td>
                        <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {screening.assignedTeam || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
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
                              onClick={() => setSelectedScreening(screening)}
                              aria-label="Görüntüle"
                              title="Görüntüle"
                              className={rowActionClass}
                            >
                              <Eye className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleOpenPdf(screening)}
                              aria-label="PDF görüntüle"
                              title="PDF görüntüle"
                              className={rowActionClass}
                            >
                              <FileDown className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDownloadPdf(screening)}
                              aria-label="PDF indir"
                              title="PDF indir"
                              className={rowActionClass}
                            >
                              <Download className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(screening)}
                              aria-label="Taramayı düzenle"
                              title="Düzenle"
                              className={rowActionClass}
                            >
                              <Pencil className="size-4" />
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
            <div className="grid grid-cols-1 gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {pagedScreenings.map((screening) => (
                <ScreeningCard
                  key={screening.id}
                  screening={screening}
                  selected={selectedIds.has(screening.id)}
                  onToggleSelect={toggleSelect}
                  onView={setSelectedScreening}
                  onEdit={openEdit}
                  onPdf={(screening) => void handleOpenPdf(screening)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <CalendarDays className="size-7" />
            </span>
            <h2 className="mt-4 font-semibold">Tarama bulunamadı</h2>
            <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              Arama veya filtrelere uyan tarama bulunamadı.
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
          itemLabel="tarama"
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      {formOpen ? (
        <ScreeningFormModal
          initialScreening={editingScreening}
          defaultDurationMinutes={
            Number.parseInt(prefs.defaultDuration, 10) || 120
          }
          onClose={() => {
            setFormOpen(false);
            setEditingScreening(null);
          }}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
