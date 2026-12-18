import { CalendarClock, Eye, MapPin, Pencil, Wrench } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  daysUntilCalibration,
  equipmentStatusMeta,
  formatCalibrationDate,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import { cn } from "@/lib/utils";

export function EquipmentCard({
  equipment,
  reminderDays,
  selected = false,
  onToggleSelect,
  onView,
  onEdit,
}: {
  equipment: Equipment;
  reminderDays: number;
  selected?: boolean;
  onToggleSelect?: (equipment: Equipment) => void;
  onView: (equipment: Equipment) => void;
  onEdit: (equipment: Equipment) => void;
}) {
  const meta = equipmentStatusMeta[equipment.status];
  const daysLeft = daysUntilCalibration(equipment);
  const isSoon = daysLeft >= 0 && daysLeft <= reminderDays;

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
          onToggle={() => onToggleSelect(equipment)}
          label={`Ekipmanı seç: ${equipment.name}`}
          className="absolute -left-1.5 -top-1.5 z-10 size-6 shadow-md"
        />
      ) : null}

      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
          <Wrench className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate">
            <button
              type="button"
              onClick={() => onView(equipment)}
              title="Detayı görüntüle"
              className="block w-full truncate rounded text-left text-[15px] font-semibold transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
            >
              {equipment.name}
            </button>
          </h3>
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {equipment.brandModel} • {equipment.serialNo}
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

      <div className="mt-3.5 space-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <p className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{equipment.location || "—"}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <CalendarClock className="size-3.5 shrink-0" />
          <span className="truncate">
            Sonraki kalibrasyon:{" "}
            {formatCalibrationDate(equipment.nextCalibration)}
          </span>
          {daysLeft < 0 ? (
            <span className="rounded-full bg-red-500/10 px-2 py-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
              {-daysLeft} gün gecikti
            </span>
          ) : isSoon ? (
            <span className="inline-flex shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
              {daysLeft === 0 ? "Bugün" : daysLeft + " gün kaldı"}
            </span>
          ) : null}
        </p>
      </div>

      <div className="mt-3.5 border-t border-neutral-100 pt-3 dark:border-white/5">
        <span className="inline-flex rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
          {equipment.category}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        {onView ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => onView(equipment)}
            className="h-9 flex-1 rounded-xl text-[13px]"
          >
            <Eye />
            Detay
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(equipment)}
          className="h-9 flex-1 rounded-xl text-[13px]"
        >
          <Pencil />
          Düzenle
        </Button>
      </div>
    </article>
  );
}
