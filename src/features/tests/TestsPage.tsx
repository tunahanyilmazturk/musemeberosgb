import { useEffect, useMemo, useRef, useState } from "react";

import {
  Eye,
  FlaskConical,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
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
import { ViewToggle, type ViewMode } from "@/components/data-list/ViewToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { TestCard } from "@/features/tests/components/TestCard";
import { TestDetailPage } from "@/features/tests/components/TestDetailPage";
import {
  TestFormModal,
  type TestFormValues,
} from "@/features/tests/components/TestFormModal";
import { TestPackageFormModal } from "@/features/tests/components/TestPackageFormModal";
import {
  loadTestPackages,
  packageItemCount,
  packageTotalPrice,
  packageTotalQty,
  saveTestPackages,
  type TestPackage,
} from "@/features/tests/data/test-packages-data";
import {
  loadTestCategories,
  loadTests,
  saveTests,
  type ScreeningTest,
  type TestStatus,
} from "@/features/tests/data/tests-data";
import { formatMoney } from "@/lib/format";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | TestStatus;

type TestSortKey = "name" | "category" | "price" | "status";

const testSortColumns: SortColumn<ScreeningTest, TestSortKey>[] = [
  { key: "name", label: "Test", value: (test) => test.name },
  { key: "category", label: "Kategori", value: (test) => test.category },
  { key: "price", label: "Ücret", value: (test) => test.price },
  {
    key: "status",
    label: "Durum",
    value: (test) => (test.status === "aktif" ? "Aktif" : "Pasif"),
  },
];
type TestsTab = "testler" | "paketler";

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "aktif", label: "Aktif" },
  { id: "pasif", label: "Pasif" },
];

const rowActionClass =
  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export function TestsPage({
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  onOpenDetail,
}: InitialSelectionProps & { onOpenDetail?: DetailNavigationRequest } = {}) {
  const [tests, setTests] = useState<ScreeningTest[]>(loadTests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categories] = useState(loadTestCategories);
  const [editingTest, setEditingTest] = useState<ScreeningTest | null>(null);
  const [selectedTest, setSelectedTest] = useState<ScreeningTest | null>(() =>
    initialSelectedId != null
      ? (tests.find((test) => test.id === initialSelectedId) ?? null)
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
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    readStorage("osgbhub-tests-view") === "grid" ? "grid" : "list",
  );
  const [activeTab, setActiveTab] = useState<TestsTab>("testler");
  const [packages, setPackages] = useState<TestPackage[]>(loadTestPackages);
  const [packageFormOpen, setPackageFormOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<TestPackage | null>(
    null,
  );
  const [deletingPackageId, setDeletingPackageId] = useState<number | null>(
    null,
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return tests.filter((test) => {
      if (statusFilter !== "all" && test.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && test.category !== categoryFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return `${test.name} ${test.category}`
        .toLocaleLowerCase("tr-TR")
        .includes(query);
    });
  }, [tests, searchQuery, statusFilter, categoryFilter]);

  const {
    sortedItems: sortedTests,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, testSortColumns);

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
    pagedItems: pagedTests,
  } = useListPagination(sortedTests, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: TestSortKey) {
    toggleSort(key);
    setPage(1);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedTests);

  function changeViewMode(next: ViewMode) {
    setViewMode(next);
    setPage(1);
    writeStorage("osgbhub-tests-view", next);
  }

  function bulkSetStatus(status: TestStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = tests.map((test) =>
      selectedIds.has(test.id) ? { ...test, status } : test,
    );
    setTests(next);
    saveTests(next);
    clearSelection();
    toast.success(`${count} testin durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = tests.filter((test) => !selectedIds.has(test.id));
    setTests(next);
    saveTests(next);
    clearSelection();
    toast.success(`${count} test silindi`);
  }

  function handleSave(values: TestFormValues) {
    const price = Number.parseFloat(values.price.replace(",", ".")) || 0;

    if (editingTest) {
      const updated: ScreeningTest = {
        ...editingTest,
        name: values.name,
        category: values.category,
        price,
        status: values.status,
      };
      const next = tests.map((test) =>
        test.id === updated.id ? updated : test,
      );
      setTests(next);
      saveTests(next);
      setSelectedTest((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Test güncellendi");
    } else {
      const created: ScreeningTest = {
        id: Date.now(),
        name: values.name,
        category: values.category,
        price,
        status: values.status,
      };
      const next = [created, ...tests];
      setTests(next);
      saveTests(next);
      toast.success("Test kaydedildi", {
        description: `${created.name} kataloğa eklendi.`,
      });
    }

    setFormOpen(false);
    setEditingTest(null);
  }

  function handleDelete(test: ScreeningTest) {
    const next = tests.filter((item) => item.id !== test.id);
    setTests(next);
    saveTests(next);
    setSelectedTest(null);
    setFormOpen(false);
    setEditingTest(null);
    toast.success("Test silindi", {
      description: `${test.name} katalogdan kaldırıldı.`,
    });
  }

  function openEdit(test: ScreeningTest) {
    setEditingTest(test);
    setSelectedTest(test);
    setFormOpen(true);
  }

  function handleSavePackage(values: {
    name: string;
    description: string;
    items: TestPackage["items"];
  }) {
    if (editingPackage) {
      const updated: TestPackage = {
        ...editingPackage,
        name: values.name,
        description: values.description,
        items: values.items,
      };
      const next = packages.map((pkg) =>
        pkg.id === updated.id ? updated : pkg,
      );
      setPackages(next);
      saveTestPackages(next);
      toast.success("Test paketi güncellendi");
    } else {
      const created: TestPackage = {
        id: Date.now(),
        name: values.name,
        description: values.description,
        items: values.items,
      };
      const next = [created, ...packages];
      setPackages(next);
      saveTestPackages(next);
      toast.success("Test paketi oluşturuldu", {
        description: `${created.name} (${created.items.length} kalem) kaydedildi.`,
      });
    }
    setPackageFormOpen(false);
    setEditingPackage(null);
  }

  function handleDeletePackage(pkg: TestPackage) {
    if (deletingPackageId !== pkg.id) {
      setDeletingPackageId(pkg.id);
      window.setTimeout(() => setDeletingPackageId(null), 4000);
      return;
    }
    const next = packages.filter((item) => item.id !== pkg.id);
    setPackages(next);
    saveTestPackages(next);
    setDeletingPackageId(null);
    toast.success("Test paketi silindi", {
      description: `${pkg.name} kaldırıldı.`,
    });
  }

  function openNewPackage() {
    setEditingPackage(null);
    setPackageFormOpen(true);
  }

  function openEditPackage(pkg: TestPackage) {
    setEditingPackage(pkg);
    setPackageFormOpen(true);
  }

  if (selectedTest && !formOpen) {
    return (
      <TestDetailPage
        test={selectedTest}
        onOpenScreening={
          onOpenDetail ? (id) => onOpenDetail("screenings", id) : undefined
        }
        onOpenOffer={
          onOpenDetail ? (id) => onOpenDetail("offers", id) : undefined
        }
        onBack={() => setSelectedTest(null)}
        onEdit={openEdit}
        onDelete={handleDelete}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Testler
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            {activeTab === "paketler"
              ? "Test paketlerinizi oluşturun ve yönetin."
              : "Tarama test katalogunuzu ve ücretlerini yönetin."}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            if (activeTab === "paketler") {
              openNewPackage();
            } else {
              setEditingTest(null);
              setFormOpen(true);
            }
          }}
          className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
        >
          <Plus />
          {activeTab === "paketler" ? "Yeni Paket" : "Yeni Test"}
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Testler sekmeleri"
        className="flex shrink-0 gap-1.5 overflow-x-auto"
      >
        {[
          {
            id: "testler" as TestsTab,
            label: "Testler",
            icon: FlaskConical,
            count: tests.length,
          },
          {
            id: "paketler" as TestsTab,
            label: "Test Paketleri",
            icon: Package,
            count: packages.length,
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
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
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                  isActive
                    ? "bg-white/25 text-white"
                    : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "testler" ? (
        <>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleSelectPage}
              disabled={pagedTests.length === 0}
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
                placeholder="Test veya kategori ara..."
                aria-label="Test ara"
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

            <select
              aria-label="Kategori filtresi"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setPage(1);
              }}
              className="h-9 w-full shrink-0 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 sm:w-44 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:shadow-none dark:focus-visible:border-blue-400"
            >
              <option value="all">Tüm kategoriler</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <p className="ml-auto shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
              {filtered.length} test listeleniyor
            </p>

            <ViewToggle view={viewMode} onChange={changeViewMode} />
          </div>

          <BulkActionBar
            key={[...selectedIds].sort((a, b) => a - b).join(",")}
            count={selectedIds.size}
            itemLabel="test"
            onClear={clearSelection}
            onDelete={bulkDelete}
          >
            <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
              Durum:
            </span>
            <button
              type="button"
              onClick={() => bulkSetStatus("aktif")}
              className={bulkActionButtonClass}
            >
              Aktif
            </button>
            <button
              type="button"
              onClick={() => bulkSetStatus("pasif")}
              className={bulkActionButtonClass}
            >
              Pasif
            </button>
          </BulkActionBar>

          <div
            ref={setListContainer}
            className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
          >
            {filtered.length > 0 ? (
              viewMode === "list" ? (
                <div className={cn(cardClass, "overflow-x-auto")}>
                  <table className="w-full min-w-[600px] text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-white/10">
                        <th scope="col" className="w-12 px-4 py-3">
                          <button
                            type="button"
                            onClick={toggleSelectPage}
                            aria-pressed={allPageSelected}
                            aria-label="Sayfadaki tüm testleri seç"
                            className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                          >
                            <CheckboxVisual checked={allPageSelected} />
                          </button>
                        </th>
                        {testSortColumns.map((column) => (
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
                      {pagedTests.map((test) => (
                        <tr
                          key={test.id}
                          className={cn(
                            "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                            selectedIds.has(test.id) &&
                              "bg-blue-600/5 dark:bg-blue-400/5",
                          )}
                        >
                          <td className="w-12 px-4 py-3">
                            <SelectionCheckbox
                              checked={selectedIds.has(test.id)}
                              onToggle={() => toggleSelect(test)}
                              label={`Testi seç: ${test.name}`}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setSelectedTest(test)}
                              title="Detayı görüntüle"
                              className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                            >
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                                <FlaskConical className="size-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                                  {test.name}
                                </span>
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
                              {test.category}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            {formatMoney(test.price)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                                test.status === "aktif"
                                  ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                                  : "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  test.status === "aktif"
                                    ? "bg-blue-600 dark:bg-blue-400"
                                    : "bg-neutral-400 dark:bg-neutral-500",
                                )}
                              />
                              {test.status === "aktif" ? "Aktif" : "Pasif"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedTest(test)}
                                aria-label="Görüntüle"
                                title="Görüntüle"
                                className={rowActionClass}
                              >
                                <Eye className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(test)}
                                aria-label="Testi düzenle"
                                title="Düzenle"
                                className={rowActionClass}
                              >
                                <Pencil className="size-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
                  {pagedTests.map((test) => (
                    <TestCard
                      key={test.id}
                      test={test}
                      selected={selectedIds.has(test.id)}
                      onToggleSelect={toggleSelect}
                      onView={setSelectedTest}
                      onEdit={openEdit}
                    />
                  ))}
                </div>
              )
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <FlaskConical className="size-7" />
                </span>
                <h2 className="mt-4 font-semibold">Test bulunamadı</h2>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                  Arama veya filtrelere uyan test bulunamadı.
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
              itemLabel="test"
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          ) : null}
        </>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2">
          {packages.length > 0 ? (
            <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {packages.map((pkg) => (
                <article
                  key={pkg.id}
                  className={cn(
                    cardClass,
                    "flex flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5 dark:hover:shadow-black/30",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
                      <Package className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">
                        {pkg.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 min-h-8 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                        {pkg.description || "Açıklama yok"}
                      </p>
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {pkg.items.slice(0, 6).map((item) => (
                      <span
                        key={`${item.testId}-${item.name}`}
                        className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                        title={`${item.name} • ${item.qty} adet • ${formatMoney(item.price)}`}
                      >
                        {item.name}
                      </span>
                    ))}
                    {pkg.items.length > 6 ? (
                      <span className="rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        +{pkg.items.length - 6} daha
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[11px] text-neutral-500 dark:border-white/5 dark:text-neutral-400">
                    <span>
                      {packageItemCount(pkg)} kalem •{" "}
                      {packageTotalQty(pkg).toLocaleString("tr-TR")} adet
                    </span>
                    <span className="font-bold text-neutral-800 dark:text-neutral-100">
                      {formatMoney(packageTotalPrice(pkg))}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openEditPackage(pkg)}
                      className="h-9 flex-1 rounded-xl text-[13px]"
                    >
                      <Pencil className="size-3.5" />
                      Düzenle
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleDeletePackage(pkg)}
                      aria-label={`${pkg.name} paketini sil`}
                      className={cn(
                        "flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                        deletingPackageId === pkg.id
                          ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                          : "border-neutral-300 bg-white text-neutral-500 hover:border-red-400 hover:text-red-600 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-red-300",
                      )}
                    >
                      <Trash2 className="size-3.5" />
                      {deletingPackageId === pkg.id ? "Emin misiniz?" : "Sil"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                <Package className="size-7" />
              </span>
              <h2 className="mt-4 font-semibold">Henüz test paketi yok</h2>
              <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                Katalogdaki testlerden paketler oluşturun; teklif ve tarama
                oluştururken paketleri tek tıkla ekleyin.
              </p>
              <Button
                type="button"
                onClick={openNewPackage}
                className="mt-4 h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
              >
                <Plus />
                Yeni Paket
              </Button>
            </div>
          )}
        </div>
      )}

      {packageFormOpen ? (
        <TestPackageFormModal
          initialPackage={editingPackage}
          tests={tests.filter((test) => test.status === "aktif")}
          onClose={() => {
            setPackageFormOpen(false);
            setEditingPackage(null);
          }}
          onSave={handleSavePackage}
        />
      ) : null}

      {formOpen ? (
        <TestFormModal
          initialTest={editingTest}
          onClose={() => {
            setFormOpen(false);
            setEditingTest(null);
          }}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ) : null}
    </div>
  );
}
