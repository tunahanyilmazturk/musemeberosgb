import { useEffect, useMemo, useRef, useState } from "react";

import { Eye, Pencil, Plus, Search, Wrench } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  EquipmentFormModal,
  type EquipmentFormValues,
} from "@/features/equipment/components/EquipmentFormModal";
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
import { EquipmentCard } from "@/features/equipment/components/EquipmentCard";
import { EquipmentDetailPage } from "@/features/equipment/components/EquipmentDetailPage";
import {
  daysUntilCalibration,
  equipmentStatusMeta,
  formatCalibrationDate,
  nextCalibrationAfterMaintenance,
  loadEquipment,
  saveEquipment,
  type Equipment,
  type EquipmentStatus,
} from "@/features/equipment/data/equipment-data";
import {
  EQUIPMENT_SETTINGS_KEY,
  defaultEquipmentSettings,
  loadSettings,
  type EquipmentSettings,
} from "@/features/settings/data/settings-data";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | EquipmentStatus;

type EquipmentSortKey =
  "name" | "category" | "location" | "calibration" | "status";

const equipmentSortColumns: SortColumn<Equipment, EquipmentSortKey>[] = [
  { key: "name", label: "Cihaz", value: (item) => item.name },
  { key: "category", label: "Kategori", value: (item) => item.category },
  { key: "location", label: "Konum", value: (item) => item.location },
  {
    key: "calibration",
    label: "Sonraki Kalibrasyon",
    value: (item) => item.nextCalibration,
  },
  {
    key: "status",
    label: "Durum",
    value: (item) => equipmentStatusMeta[item.status].label,
  },
];

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "calisir", label: "Çalışır" },
  { id: "bakimda", label: "Bakımda" },
  { id: "kalibrasyon", label: "Kalibrasyon" },
];

type EquipmentTab = "all" | "mobile" | "other";

export function EquipmentPage({
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  onOpenDetail,
}: InitialSelectionProps & { onOpenDetail?: DetailNavigationRequest } = {}) {
  const [items, setItems] = useState<Equipment[]>(loadEquipment);
  const [prefs] = useState<EquipmentSettings>(() =>
    loadSettings(EQUIPMENT_SETTINGS_KEY, defaultEquipmentSettings),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [activeTab, setActiveTab] = useState<EquipmentTab>("all");
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [selectedItem, setSelectedItem] = useState<Equipment | null>(() =>
    initialSelectedId != null
      ? (items.find((item) => item.id === initialSelectedId) ?? null)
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
    readStorage("osgbhub-equipment-view") === "grid" ? "grid" : "list",
  );

  const reminderDays = Number.parseInt(prefs.calibrationReminderDays, 10) || 30;

  const mobileCount = items.filter(
    (item) => item.category === "Mobil Araç",
  ).length;

  const tabItems = items.filter((item) => {
    if (activeTab === "mobile") {
      return item.category === "Mobil Araç";
    }
    if (activeTab === "other") {
      return item.category !== "Mobil Araç";
    }
    return true;
  });

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return tabItems.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return `${item.name} ${item.brandModel} ${item.serialNo} ${item.location}`
        .toLocaleLowerCase("tr-TR")
        .includes(query);
    });
  }, [tabItems, searchQuery, statusFilter]);

  const {
    sortedItems: sortedEquipment,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, equipmentSortColumns);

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
    pagedItems,
  } = useListPagination(sortedEquipment, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: EquipmentSortKey) {
    toggleSort(key);
    setPage(1);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedItems);

  function changeViewMode(next: ViewMode) {
    setViewMode(next);
    setPage(1);
    writeStorage("osgbhub-equipment-view", next);
  }

  function bulkSetStatus(status: EquipmentStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = items.map((item) =>
      selectedIds.has(item.id) ? { ...item, status } : item,
    );
    setItems(next);
    saveEquipment(next);
    clearSelection();
    toast.success(`${count} ekipmanın durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = items.filter((item) => !selectedIds.has(item.id));
    setItems(next);
    saveEquipment(next);
    clearSelection();
    toast.success(`${count} ekipman silindi`);
  }

  function handleSave(values: EquipmentFormValues) {
    if (editingItem) {
      const updated: Equipment = {
        ...editingItem,
        name: values.name,
        category: values.category,
        brandModel: values.brandModel,
        serialNo: values.serialNo,
        location: values.location,
        status: values.status,
        nextCalibration: values.nextCalibration,
      };
      const next = items.map((item) =>
        item.id === updated.id ? updated : item,
      );
      setItems(next);
      saveEquipment(next);
      setSelectedItem((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Ekipman güncellendi");
    } else {
      const created: Equipment = {
        id: Date.now(),
        name: values.name,
        category: values.category,
        brandModel: values.brandModel,
        serialNo: values.serialNo,
        location: values.location,
        status: values.status,
        nextCalibration: values.nextCalibration,
      };
      const next = [created, ...items];
      setItems(next);
      saveEquipment(next);
      toast.success("Ekipman kaydedildi", {
        description: `${created.name} envantere eklendi.`,
      });
    }

    setFormOpen(false);
    setEditingItem(null);
  }

  function handleDelete(item: Equipment) {
    const next = items.filter((entry) => entry.id !== item.id);
    setItems(next);
    saveEquipment(next);
    setSelectedItem(null);
    setFormOpen(false);
    setEditingItem(null);
    toast.success("Ekipman silindi", {
      description: `${item.name} envanterden kaldırıldı.`,
    });
  }

  function handleMarkMaintained(item: Equipment) {
    const updated: Equipment = {
      ...item,
      nextCalibration: nextCalibrationAfterMaintenance(),
      status: item.status === "kalibrasyon" ? "calisir" : item.status,
    };
    const next = items.map((entry) =>
      entry.id === updated.id ? updated : entry,
    );
    setItems(next);
    saveEquipment(next);
    setSelectedItem((current) =>
      current?.id === updated.id ? updated : current,
    );
    toast.success("Kalibrasyon tamamlandı işaretlendi", {
      description: `${updated.name} için sonraki kalibrasyon ${formatCalibrationDate(updated.nextCalibration)}.`,
    });
  }

  function openEdit(item: Equipment) {
    setEditingItem(item);
    setSelectedItem(item);
    setFormOpen(true);
  }

  if (selectedItem && !formOpen) {
    return (
      <EquipmentDetailPage
        equipment={selectedItem}
        reminderDays={reminderDays}
        onOpenScreening={
          onOpenDetail ? (id) => onOpenDetail("screenings", id) : undefined
        }
        onBack={() => setSelectedItem(null)}
        onEdit={openEdit}
        onDelete={handleDelete}
        onMarkMaintained={handleMarkMaintained}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Ekipmanlar
          </h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Cihaz envanterinizi ve kalibrasyon durumlarını yönetin.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setFormOpen(true);
          }}
          className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
        >
          <Plus />
          Yeni Ekipman
        </Button>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="inline-flex rounded-full border border-neutral-300 bg-white p-1 dark:border-white/10 dark:bg-white/5">
          {(
            [
              ["all", "Tümü", items.length],
              ["mobile", "Mobil Araçlar", mobileCount],
              ["other", "Diğer Ekipmanlar", items.length - mobileCount],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setPage(1);
              }}
              aria-pressed={activeTab === id}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                activeTab === id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white",
              )}
            >
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  activeTab === id
                    ? "bg-white/20 text-white"
                    : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                )}
              >
                {count}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
          {activeTab === "mobile"
            ? "Sahada kullanılan mobil tarama araçları"
            : activeTab === "other"
              ? "Cihaz ve laboratuvar ekipmanları"
              : "Tüm ekipman envanteri"}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSelectPage}
          disabled={pagedItems.length === 0}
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
            placeholder="Cihaz, marka veya seri no ara..."
            aria-label="Ekipman ara"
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

        <p className="ml-auto shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
          {filtered.length} ekipman listeleniyor
        </p>

        <ViewToggle view={viewMode} onChange={changeViewMode} />
      </div>

      <BulkActionBar
        key={[...selectedIds].sort((a, b) => a - b).join(",")}
        count={selectedIds.size}
        itemLabel="ekipman"
        onClear={clearSelection}
        onDelete={bulkDelete}
      >
        <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
          Durum:
        </span>
        {(["calisir", "bakimda", "kalibrasyon"] as EquipmentStatus[]).map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => bulkSetStatus(status)}
              className={bulkActionButtonClass}
            >
              {equipmentStatusMeta[status].label}
            </button>
          ),
        )}
      </BulkActionBar>

      <div
        ref={setListContainer}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2 lg:py-1"
      >
        {filtered.length > 0 ? (
          viewMode === "list" ? (
            <div className={cn(cardClass, "overflow-x-auto")}>
              <table className="w-full min-w-[820px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-white/10">
                    <th scope="col" className="w-12 px-4 py-3">
                      <button
                        type="button"
                        onClick={toggleSelectPage}
                        aria-pressed={allPageSelected}
                        aria-label="Sayfadaki tüm ekipmanları seç"
                        className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                      >
                        <CheckboxVisual checked={allPageSelected} />
                      </button>
                    </th>
                    {equipmentSortColumns.map((column) => (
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
                  {pagedItems.map((item) => {
                    const meta = equipmentStatusMeta[item.status];
                    const daysLeft = daysUntilCalibration(item);
                    const isSoon = daysLeft >= 0 && daysLeft <= reminderDays;
                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                          selectedIds.has(item.id) &&
                            "bg-blue-600/5 dark:bg-blue-400/5",
                        )}
                      >
                        <td className="w-12 px-4 py-3">
                          <SelectionCheckbox
                            checked={selectedIds.has(item.id)}
                            onToggle={() => toggleSelect(item)}
                            label={`Ekipmanı seç: ${item.name}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            title="Detayı görüntüle"
                            className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                              <Wrench className="size-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                                {item.name}
                              </span>
                              <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                {item.brandModel} • {item.serialNo}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
                            {item.category}
                          </span>
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-neutral-600 dark:text-neutral-300">
                          {item.location || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-2">
                            <span className="whitespace-nowrap text-neutral-600 dark:text-neutral-300">
                              {formatCalibrationDate(item.nextCalibration)}
                            </span>
                            {isSoon ? (
                              <span className="inline-flex shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                Yaklaşıyor
                              </span>
                            ) : null}
                            {isSoon || daysLeft < 0 ? (
                              <button
                                type="button"
                                onClick={() => handleMarkMaintained(item)}
                                title="Kalibrasyonu tamamlandı işaretle"
                                aria-label={`${item.name} kalibrasyonunu tamamlandı işaretle`}
                                className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
                              >
                                <Wrench className="size-3.5" />
                              </button>
                            ) : null}
                          </span>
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
                              onClick={() => setSelectedItem(item)}
                              aria-label="Görüntüle"
                              title="Görüntüle"
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
                            >
                              <Eye className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              aria-label="Ekipmanı düzenle"
                              title="Düzenle"
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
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
            <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {pagedItems.map((item) => (
                <EquipmentCard
                  key={item.id}
                  equipment={item}
                  reminderDays={reminderDays}
                  selected={selectedIds.has(item.id)}
                  onToggleSelect={toggleSelect}
                  onView={setSelectedItem}
                  onEdit={openEdit}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Wrench className="size-7" />
            </span>
            <h2 className="mt-4 font-semibold">Ekipman bulunamadı</h2>
            <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              Arama veya filtrelere uyan ekipman bulunamadı.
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
          itemLabel="ekipman"
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      {formOpen ? (
        <EquipmentFormModal
          initialEquipment={editingItem}
          onClose={() => {
            setFormOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ) : null}
    </div>
  );
}
