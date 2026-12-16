import { useState } from "react";

import {
  FlaskConical,
  Gauge,
  ScanLine,
  Search,
  SearchX,
  Truck,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Input } from "@/components/ui/input";
import {
  equipmentStatusMeta,
  loadEquipmentCategories,
  type Equipment,
  type EquipmentStatus,
} from "@/features/equipment/data/equipment-data";
import { settingsSelectClass } from "@/features/settings/components/SettingsControls";
import { addDaysIso, formatDateTr, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, LucideIcon> = {
  Görüntüleme: ScanLine,
  Laboratuvar: FlaskConical,
  Ölçüm: Gauge,
  "Mobil Araç": Truck,
  Diğer: Wrench,
};

type StatusFilter = "all" | EquipmentStatus;

export function ScreeningStepEquipment({
  equipment,
  selectedEquipmentIds,
  conflicts,
  onToggleEquipment,
  onSelectItems,
  onClearSelection,
}: {
  equipment: Equipment[];
  selectedEquipmentIds: number[];
  conflicts: Record<number, string>;
  onToggleEquipment: (item: Equipment) => void;
  onSelectItems: (items: Equipment[]) => void;
  onClearSelection: () => void;
}) {
  const categories = loadEquipmentCategories();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const query = search.trim().toLocaleLowerCase("tr-TR");
  const filtered = equipment.filter((item) => {
    if (categoryFilter !== "all" && item.category !== categoryFilter) {
      return false;
    }
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }
    if (!query) {
      return true;
    }
    return `${item.name} ${item.brandModel} ${item.serialNo} ${item.location} ${item.category}`
      .toLocaleLowerCase("tr-TR")
      .includes(query);
  });

  const selectableFiltered = filtered.filter(
    (item) =>
      item.status === "calisir" && !selectedEquipmentIds.includes(item.id),
  );
  const selectedItems = equipment.filter((item) =>
    selectedEquipmentIds.includes(item.id),
  );

  const today = todayIso();
  const soonLimit = addDaysIso(today, 30);

  function calibrationState(item: Equipment): "overdue" | "soon" | "ok" {
    if (item.nextCalibration < today) {
      return "overdue";
    }
    if (item.nextCalibration <= soonLimit) {
      return "soon";
    }
    return "ok";
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2">
        <h2 className="text-[15px] font-semibold">Ekipman Seçimi</h2>
        <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {selectedEquipmentIds.length} cihaz
        </span>
      </div>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Taramada kullanılacak cihaz ve araçları seçin. Yalnızca çalışır
        durumdaki cihazlar seçilebilir; kalibrasyon durumu her cihazda
        gösterilir.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cihaz, marka, seri no veya konum ara"
            aria-label="Ekipman ara"
            className="h-9 rounded-xl pl-9 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          aria-label="Kategori filtresi"
          className={cn(settingsSelectClass, "h-9 w-44")}
        >
          <option value="all">Tüm Kategoriler</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category} (
              {equipment.filter((item) => item.category === category).length})
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          aria-label="Durum filtresi"
          className={cn(settingsSelectClass, "h-9 w-44")}
        >
          <option value="all">Tüm Durumlar</option>
          <option value="calisir">Çalışır Durumda</option>
          <option value="bakimda">Bakımda</option>
          <option value="kalibrasyon">Kalibrasyon Bekliyor</option>
        </select>
      </div>

      {selectedItems.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Seçilenler:
          </span>
          {selectedItems.map((item) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 py-0.5 pl-2 pr-1 text-[11px] font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
            >
              {item.name}
              {conflicts[item.id] ? (
                <span className="font-semibold text-amber-600 dark:text-amber-300">
                  (çakışıyor)
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => onToggleEquipment(item)}
                aria-label={`${item.name} seçimini kaldır`}
                className="flex size-4 items-center justify-center rounded-full transition hover:bg-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onClearSelection}
            className="text-[11px] font-medium text-neutral-500 underline-offset-2 transition hover:text-red-600 hover:underline focus-visible:outline-none dark:text-neutral-400 dark:hover:text-red-300"
          >
            Temizle
          </button>
        </div>
      ) : null}

      <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
        <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <Wrench className="size-4" />
          </span>
          <p className="text-sm font-semibold">Cihaz Listesi</p>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {filtered.length} cihaz listeleniyor
          </span>
          {selectableFiltered.length > 0 ? (
            <button
              type="button"
              onClick={() => onSelectItems(selectableFiltered)}
              className="ml-auto text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
            >
              Filtredekileri Seç ({selectableFiltered.length})
            </button>
          ) : null}
        </div>

        <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto overscroll-contain lg:max-h-none lg:min-h-0 dark:divide-white/5">
          {filtered.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <SearchX className="size-8 text-neutral-300 dark:text-neutral-600" />
              <p className="text-sm font-medium">Sonuç bulunamadı</p>
              <p className="max-w-64 text-xs text-neutral-500 dark:text-neutral-400">
                Aramanız veya filtrelerinizle eşleşen cihaz yok.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setStatusFilter("all");
                }}
                className="mt-1 text-xs font-medium text-blue-600 hover:underline focus-visible:outline-none dark:text-blue-300"
              >
                Filtreleri temizle
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = selectedEquipmentIds.includes(item.id);
              const isAvailable = item.status === "calisir";
              const itemMeta = equipmentStatusMeta[item.status];
              const Icon = categoryIcons[item.category] ?? Wrench;
              const calState = calibrationState(item);
              const conflictCompany = conflicts[item.id];
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 transition",
                    !isAvailable && "opacity-55",
                    isSelected && "bg-blue-600/[0.04] dark:bg-blue-400/[0.05]",
                  )}
                >
                  <SelectionCheckbox
                    checked={isSelected}
                    disabled={!isAvailable}
                    onToggle={() => onToggleEquipment(item)}
                    label={`${item.name} ekle`}
                    className="shrink-0"
                  />
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      isSelected
                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25"
                        : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {item.name}
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {item.brandModel} • {item.serialNo} • {item.location}
                    </span>
                  </span>
                  {conflictCompany ? (
                    <span
                      title={`Aynı saatlerde ${conflictCompany} taramasında kullanılıyor`}
                      className="hidden shrink-0 rounded-full bg-amber-600/10 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 sm:inline-flex"
                    >
                      Çakışıyor
                    </span>
                  ) : null}
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                        itemMeta.chipClass,
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          itemMeta.dotClass,
                        )}
                      />
                      {itemMeta.label}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] tabular-nums",
                        calState === "overdue" &&
                          "font-semibold text-red-600 dark:text-red-300",
                        calState === "soon" &&
                          "font-semibold text-amber-600 dark:text-amber-300",
                        calState === "ok" &&
                          "text-neutral-400 dark:text-neutral-500",
                      )}
                    >
                      Kalibrasyon: {formatDateTr(item.nextCalibration)}
                      {calState === "overdue"
                        ? " (gecikmiş)"
                        : calState === "soon"
                          ? " (yaklaşıyor)"
                          : ""}
                    </span>
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
          {selectedEquipmentIds.length > 0 ? (
            <>
              {selectedEquipmentIds.length} cihaz seçildi
              {selectedItems.some((item) => calibrationState(item) !== "ok") ? (
                <span className="font-medium text-amber-600 dark:text-amber-300">
                  {" "}
                  •{" "}
                  {
                    selectedItems.filter(
                      (item) => calibrationState(item) !== "ok",
                    ).length
                  }{" "}
                  cihazın kalibrasyonu yakın veya gecikmiş
                </span>
              ) : null}
            </>
          ) : (
            "Cihaz seçimi isteğe bağlıdır; yalnızca çalışır durumdaki cihazlar seçilebilir."
          )}
        </div>
      </div>
    </div>
  );
}
