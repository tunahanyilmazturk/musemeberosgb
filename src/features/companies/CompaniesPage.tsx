import { useEffect, useMemo, useRef, useState } from "react";

import { Building2, Download, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CompanyCard } from "@/features/companies/components/CompanyCard";
import { CompanyTable } from "@/features/companies/components/CompanyTable";
import {
  BulkActionBar,
  bulkActionButtonClass,
} from "@/components/data-list/BulkActionBar";
import { Pagination } from "@/components/data-list/Pagination";
import { CheckboxVisual } from "@/components/data-list/SelectionCheckbox";
import { useListPagination } from "@/components/data-list/useListPagination";
import { useSort, type SortColumn } from "@/components/data-list/useSort";
import { useSelection } from "@/components/data-list/useSelection";
import { ViewToggle } from "@/components/data-list/ViewToggle";

import { CompanyDetailPage } from "@/features/companies/components/CompanyDetailPage";
import {
  CompanyFormModal,
  type CompanyFormValues,
} from "@/features/companies/components/CompanyFormModal";
import {
  coveragePercent,
  loadCompanies,
  loadCompanySectors,
  statusMeta,
  saveCompanies,
  type Company,
  type CompanyStatus,
} from "@/features/companies/data/companies-data";
import {
  COMPANIES_SETTINGS_KEY,
  defaultCompaniesSettings,
  loadSettings,
  saveSettings,
  type CompaniesSettings,
} from "@/features/settings/data/settings-data";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | CompanyStatus;

type CompanySortKey =
  | "name"
  | "city"
  | "contact"
  | "employees"
  | "coverage"
  | "lastScreening"
  | "status";

const trMonths: Record<string, number> = {
  Oca: 1,
  Şub: 2,
  Mar: 3,
  Nis: 4,
  May: 5,
  Haz: 6,
  Tem: 7,
  Ağu: 8,
  Eyl: 9,
  Eki: 10,
  Kas: 11,
  Ara: 12,
};

function lastScreeningSortValue(label: string): string {
  const match = label.trim().match(/^(\d{1,2})\s+(\S+)\s+(\d{4})$/);
  if (!match) {
    return "";
  }
  const month = trMonths[match[2]];
  if (!month) {
    return "";
  }
  const day = Number(match[1]);
  return `${match[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const companySortColumns: SortColumn<Company, CompanySortKey>[] = [
  { key: "name", label: "Firma", value: (company) => company.name },
  { key: "city", label: "Şehir", value: (company) => company.city },
  { key: "contact", label: "Yetkili", value: (company) => company.contactName },
  {
    key: "employees",
    label: "Çalışan",
    value: (company) => company.employeeCount,
  },
  {
    key: "coverage",
    label: "Tarama Kapsamı",
    value: (company) => coveragePercent(company),
  },
  {
    key: "lastScreening",
    label: "Son Tarama",
    value: (company) => lastScreeningSortValue(company.lastScreening),
  },
  {
    key: "status",
    label: "Durum",
    value: (company) => statusMeta[company.status].label,
  },
];

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "aktif", label: "Aktif" },
  { id: "teklif", label: "Teklif" },
  { id: "pasif", label: "Pasif" },
];

export function CompaniesPage({
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  onOpenDetail,
}: InitialSelectionProps & { onOpenDetail?: DetailNavigationRequest } = {}) {
  const [companies, setCompanies] = useState<Company[]>(loadCompanies);
  const [companiesPrefs] = useState<CompaniesSettings>(() =>
    loadSettings(COMPANIES_SETTINGS_KEY, defaultCompaniesSettings),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [sectors] = useState(loadCompanySectors);
  const [viewMode, setViewMode] = useState<"grid" | "list">(() =>
    companiesPrefs.defaultView === "list" ? "list" : "grid",
  );
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(() =>
    initialSelectedId != null
      ? (companies.find((company) => company.id === initialSelectedId) ?? null)
      : null,
  );
  const initialConsumedRef = useRef(false);
  useEffect(() => {
    if (initialSelectedId != null && !initialConsumedRef.current) {
      initialConsumedRef.current = true;
      onInitialSelectionConsumed?.();
    }
  }, [initialSelectedId, initialSelectionNonce, onInitialSelectionConsumed]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    const filteredCompanies = companies.filter((company) => {
      if (statusFilter === "all") {
        if (companiesPrefs.hidePassive && company.status === "pasif") {
          return false;
        }
      } else if (company.status !== statusFilter) {
        return false;
      }

      if (sectorFilter !== "all" && company.sector !== sectorFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack =
        `${company.name} ${company.contactName} ${company.city} ${company.sector}`.toLocaleLowerCase(
          "tr-TR",
        );
      return haystack.includes(query);
    });

    return filteredCompanies;
  }, [
    companies,
    searchQuery,
    statusFilter,
    sectorFilter,
    companiesPrefs.hidePassive,
  ]);

  const {
    sortedItems: sortedCompanies,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, companySortColumns);

  const [listContainer, setListContainer] = useState<HTMLDivElement | null>(
    null,
  );

  const {
    page: safePage,
    pageCount,
    pageSize,
    effectivePageSize,
    setPage: setCurrentPage,
    setPageSize,
    pagedItems: pagedCompanies,
  } = useListPagination(sortedCompanies, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: string) {
    toggleSort(key as CompanySortKey);
    setCurrentPage(1);
  }

  function handleSortDirection(key: string) {
    return getSortDirection(key as CompanySortKey);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedCompanies);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    sectorFilter !== "all";

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setSectorFilter("all");
  }

  function bulkSetStatus(status: CompanyStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = companies.map((company) =>
      selectedIds.has(company.id) ? { ...company, status } : company,
    );
    setCompanies(next);
    saveCompanies(next);
    clearSelection();
    toast.success(`${count} firmanın durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }

    const count = selectedIds.size;
    const next = companies.filter((company) => !selectedIds.has(company.id));
    setCompanies(next);
    saveCompanies(next);
    if (selectedCompany && selectedIds.has(selectedCompany.id)) {
      setSelectedCompany(null);
    }
    clearSelection();
    toast.success(`${count} firma silindi`);
  }

  function handleOffer(company: Company) {
    toast.info("Teklif oluşturulacak", {
      description: `${company.name} için teklifler modülü yakında (demo).`,
    });
  }

  function changeViewMode(next: "grid" | "list") {
    setViewMode(next);
    setCurrentPage(1);
    saveSettings(COMPANIES_SETTINGS_KEY, {
      ...companiesPrefs,
      defaultView: next,
    });
  }

  function handleExport() {
    const header = [
      "Firma",
      "Sektör",
      "Şehir",
      "Yetkili",
      "Telefon",
      "E-posta",
      "Çalışan",
      "Taranan",
      "Durum",
      "Toplam Tarama",
      "Son Tarama",
    ];
    const rows = filtered.map((company) => [
      company.name,
      company.sector,
      company.city,
      company.contactName,
      company.phone,
      company.email,
      String(company.employeeCount),
      String(company.screenedEmployees),
      statusMeta[company.status].label,
      String(company.screeningCount),
      company.lastScreening,
    ]);
    const escapeCell = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csv =
      "\uFEFF" +
      [header, ...rows].map((row) => row.map(escapeCell).join(";")).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "firmalar.csv";
    link.click();
    URL.revokeObjectURL(url);

    toast.success("CSV indirildi", {
      description: `${filtered.length} firma dışa aktarıldı.`,
    });
  }

  function handleSave(values: CompanyFormValues) {
    const employeeCount = Number.parseInt(values.employeeCount, 10) || 0;

    if (editingCompany) {
      const updated: Company = {
        ...editingCompany,
        name: values.name,
        logo: values.logo?.trim() ? values.logo : undefined,
        sector: values.sector,
        city: values.city,
        contactName: values.contactName,
        phone: values.phone,
        email: values.email,
        employeeCount,
        screenedEmployees: Math.max(
          0,
          Number.parseInt(values.screenedEmployees, 10) || 0,
        ),
        notes: values.notes.trim(),
        status: values.status,
      };
      const next = companies.map((company) =>
        company.id === updated.id ? updated : company,
      );
      setCompanies(next);
      saveCompanies(next);
      setSelectedCompany((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Firma güncellendi");
    } else {
      const created: Company = {
        id: Date.now(),
        name: values.name,
        logo: values.logo?.trim() ? values.logo : undefined,
        sector: values.sector,
        city: values.city,
        contactName: values.contactName,
        phone: values.phone,
        email: values.email,
        employeeCount,
        screenedEmployees: Math.max(
          0,
          Number.parseInt(values.screenedEmployees, 10) || 0,
        ),
        notes: values.notes.trim(),
        status: values.status,
        screeningCount: 0,
        lastScreening: "—",
      };
      const next = [created, ...companies];
      setCompanies(next);
      saveCompanies(next);
      toast.success("Firma kaydedildi", {
        description: `${created.name} listeye eklendi.`,
      });
    }

    setFormOpen(false);
    setEditingCompany(null);
  }

  function handleDelete(company: Company) {
    const next = companies.filter((item) => item.id !== company.id);
    setCompanies(next);
    saveCompanies(next);
    setSelectedCompany(null);
    toast.success("Firma silindi", {
      description: `${company.name} listeden kaldırıldı.`,
    });
  }

  function openEdit(company: Company) {
    setEditingCompany(company);
    setSelectedCompany(company);
    setFormOpen(true);
  }

  if (selectedCompany && !formOpen) {
    return (
      <CompanyDetailPage
        company={selectedCompany}
        onOpenScreening={
          onOpenDetail ? (id) => onOpenDetail("screenings", id) : undefined
        }
        onOpenOffer={
          onOpenDetail ? (id) => onOpenDetail("offers", id) : undefined
        }
        onBack={() => setSelectedCompany(null)}
        onEdit={openEdit}
        onOffer={handleOffer}
        onDelete={handleDelete}
        onUpdate={(updated) => {
          const next = companies.map((item) =>
            item.id === updated.id ? updated : item,
          );
          setCompanies(next);
          saveCompanies(next);
          setSelectedCompany(updated);
        }}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      {/* Başlık */}
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Firmalar
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Müşteri firmalarınızı ve tarama geçmişlerini yönetin.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleExport}
            aria-label="Firmaları CSV olarak dışa aktar"
            className="h-9 rounded-xl"
          >
            <Download />
            <span className="hidden sm:inline">Dışa Aktar</span>
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditingCompany(null);
              setFormOpen(true);
            }}
            className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus />
            Yeni Firma
          </Button>
        </div>
      </div>

      {/* Arama ve filtreler */}
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSelectPage}
          disabled={pagedCompanies.length === 0}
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
              setCurrentPage(1);
            }}
            placeholder="Firma, yetkili veya şehir ara..."
            aria-label="Firma ara"
            className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => {
                setStatusFilter(filter.id);
                setCurrentPage(1);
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

        <select
          aria-label="Sektör filtresi"
          value={sectorFilter}
          onChange={(event) => {
            setSectorFilter(event.target.value);
            setCurrentPage(1);
          }}
          className="h-9 w-full shrink-0 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 sm:w-44 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:shadow-none dark:focus-visible:border-blue-400"
        >
          <option value="all">Tüm sektörler</option>
          {sectors.map((sector) => (
            <option key={sector} value={sector}>
              {sector}
            </option>
          ))}
        </select>

        <p className="ml-auto shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
          {filtered.length} firma listeleniyor
        </p>

        <ViewToggle view={viewMode} onChange={changeViewMode} />
      </div>

      <BulkActionBar
        key={[...selectedIds].sort((a, b) => a - b).join(",")}
        count={selectedIds.size}
        itemLabel="firma"
        onClear={clearSelection}
        onDelete={bulkDelete}
      >
        <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
          Durum:
        </span>
        {(["aktif", "teklif", "pasif"] as CompanyStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => bulkSetStatus(status)}
            className={bulkActionButtonClass}
          >
            {statusMeta[status].label}
          </button>
        ))}
      </BulkActionBar>

      {/* Liste */}
      <div
        ref={setListContainer}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
      >
        {filtered.length > 0 ? (
          viewMode === "list" ? (
            <CompanyTable
              companies={pagedCompanies}
              columns={companySortColumns}
              onSort={handleSort}
              getSortDirection={handleSortDirection}
              selectedIds={selectedIds}
              allPageSelected={allPageSelected}
              onToggleSelect={toggleSelect}
              onToggleSelectPage={toggleSelectPage}
              onView={setSelectedCompany}
              onEdit={openEdit}
              onOffer={handleOffer}
            />
          ) : (
            <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {pagedCompanies.map((company, index) => (
                <CompanyCard
                  key={company.id}
                  company={company}
                  index={index}
                  selected={selectedIds.has(company.id)}
                  onToggleSelect={toggleSelect}
                  onView={setSelectedCompany}
                  onEdit={openEdit}
                  onOffer={handleOffer}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Building2 className="size-7" />
            </span>
            <h2 className="mt-4 font-semibold">
              {hasActiveFilters ? "Firma bulunamadı" : "Henüz firma yok"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {hasActiveFilters
                ? "Arama veya filtrelere uyan firma bulunamadı. Filtreleri temizleyip tekrar deneyin."
                : "İlk firmanızı ekleyerek başlayın; teklif ve tarama süreçlerini buradan takip edin."}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-5 h-9 rounded-xl"
              >
                Filtreleri Temizle
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => {
                  setEditingCompany(null);
                  setFormOpen(true);
                }}
                className="mt-5 h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
              >
                <Plus />
                Yeni Firma Ekle
              </Button>
            )}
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
          itemLabel="firma"
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      {formOpen ? (
        <CompanyFormModal
          initialCompany={editingCompany}
          defaultStatus={
            (companiesPrefs.defaultStatus as CompanyStatus) in
            { aktif: true, teklif: true, pasif: true }
              ? (companiesPrefs.defaultStatus as CompanyStatus)
              : "teklif"
          }
          onClose={() => {
            setFormOpen(false);
            setEditingCompany(null);
          }}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
