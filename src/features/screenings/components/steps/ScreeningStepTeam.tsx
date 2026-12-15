import { Users, Wrench } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import {
  equipmentStatusMeta,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import type { TeamMember } from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

export function ScreeningStepTeam({
  teamMembers,
  equipment,
  selectedTeamNames,
  selectedEquipmentIds,
  selectedEquipmentCount,
  onToggleTeamMember,
  onToggleEquipment,
}: {
  teamMembers: TeamMember[];
  equipment: Equipment[];
  selectedTeamNames: string[];
  selectedEquipmentIds: number[];
  selectedEquipmentCount: number;
  onToggleTeamMember: (member: TeamMember) => void;
  onToggleEquipment: (item: Equipment) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <h2 className="text-[15px] font-semibold">Ekip ve Ekipman</h2>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Sorumlu ekibi ve taramada kullanılacak cihazları seçin. İlk seçilen ekip
        üyesi sorumlu olarak atanır.
      </p>

      <div className="mt-4 grid min-h-0 flex-1 gap-4 xl:grid-cols-2">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Users className="size-4" />
            </span>
            <p className="text-sm font-semibold">Ekip Seçimi</p>
            <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              {selectedTeamNames.length} kişi
            </span>
          </div>
          <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
            {teamMembers.map((member) => {
              const isSelected = selectedTeamNames.includes(member.name);
              const isAvailable = member.status === "aktif";
              return (
                <div
                  key={member.id}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5",
                    !isAvailable && "opacity-55",
                  )}
                >
                  <SelectionCheckbox
                    checked={isSelected}
                    onToggle={() => onToggleTeamMember(member)}
                    label={`${member.name} ekle`}
                    className="shrink-0"
                  />
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                      companyAvatarGradients[
                        member.id % companyAvatarGradients.length
                      ],
                    )}
                  >
                    {companyInitials(member.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {member.name}
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {member.role} • {member.branch}
                    </span>
                  </span>
                  {isSelected && selectedTeamNames[0] === member.name ? (
                    <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      Sorumlu
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold",
                      member.status === "aktif"
                        ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                        : member.status === "izinli"
                          ? "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400"
                          : "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
                    )}
                  >
                    {member.status === "aktif"
                      ? "Aktif"
                      : member.status === "izinli"
                        ? "İzinli"
                        : "Pasif"}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
            {selectedTeamNames.length > 0
              ? `Sorumlu: ${selectedTeamNames[0]}`
              : "Devam etmek için en az bir ekip üyesi seçin."}
          </div>
        </div>

        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
          <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Wrench className="size-4" />
            </span>
            <p className="text-sm font-semibold">Ekipman Seçimi</p>
            <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              {selectedEquipmentIds.length} cihaz
            </span>
          </div>
          <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
            {equipment.map((item) => {
              const isSelected = selectedEquipmentIds.includes(item.id);
              const isAvailable = item.status === "calisir";
              const itemMeta = equipmentStatusMeta[item.status];
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5",
                    !isAvailable && "opacity-55",
                  )}
                >
                  <SelectionCheckbox
                    checked={isSelected}
                    onToggle={() => onToggleEquipment(item)}
                    label={`${item.name} ekle`}
                    className="shrink-0"
                  />
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <Wrench className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {item.name}
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {item.brandModel} • {item.location}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                      itemMeta.chipClass,
                    )}
                  >
                    <span
                      className={cn("size-1.5 rounded-full", itemMeta.dotClass)}
                    />
                    {itemMeta.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
            {selectedEquipmentCount > 0
              ? `${selectedEquipmentCount} cihaz seçildi`
              : "Cihaz seçimi isteğe bağlıdır; yalnızca çalışır durumdaki cihazlar seçilebilir."}
          </div>
        </div>
      </div>
    </div>
  );
}
