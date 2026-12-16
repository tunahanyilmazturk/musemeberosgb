import {
  ChevronRight,
  FlaskConical,
  Gauge,
  Pencil,
  ScanLine,
  Truck,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import {
  equipmentStatusMeta,
  loadEquipment,
} from "@/features/equipment/data/equipment-data";
import type { Screening } from "@/features/screenings/data/screenings-data";
import { loadTeam, teamStatusMeta } from "@/features/team/data/team-data";
import { addDaysIso, formatDateTr, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

const equipmentCategoryIcons: Record<string, LucideIcon> = {
  Görüntüleme: ScanLine,
  Laboratuvar: FlaskConical,
  Ölçüm: Gauge,
  "Mobil Araç": Truck,
  Diğer: Wrench,
};

export function ScreeningTeamTab({
  screening,
  onEdit,
  onOpenTeamMember,
  onOpenEquipment,
}: {
  screening: Screening;
  onEdit?: () => void;
  onOpenTeamMember?: (memberId: number) => void;
  onOpenEquipment?: (equipmentId: number) => void;
}) {
  const team = loadTeam();
  const equipment = loadEquipment();
  const teamNames = screening.teamMembers ?? [];
  const equipmentNames = screening.equipmentNames ?? [];
  const memberRows = teamNames.map((name) => ({
    name,
    member: team.find((item) => item.name === name) ?? null,
  }));
  const equipmentRows = equipmentNames.map((name) => ({
    name,
    item:
      equipment.find(
        (entry) =>
          (screening.equipmentIds ?? []).includes(entry.id) &&
          entry.name === name,
      ) ??
      equipment.find((entry) => entry.name === name) ??
      null,
  }));

  const todayKey = todayIso();
  const soonLimit = addDaysIso(todayKey, 30);
  const urgentEquipment = equipmentRows.filter(
    ({ item }) =>
      item && item.nextCalibration && item.nextCalibration <= soonLimit,
  ).length;

  function calibrationClass(iso: string): string {
    if (iso < todayKey) {
      return "font-semibold text-red-600 dark:text-red-300";
    }
    if (iso <= soonLimit) {
      return "font-semibold text-amber-600 dark:text-amber-300";
    }
    return "text-neutral-400 dark:text-neutral-500";
  }

  return (
    <div
      role="tabpanel"
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
    >
      <section className={cn(cardClass, "p-4")}>
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <Users className="size-4" />
          </span>
          <h2 className="text-[15px] font-semibold">Ekip Üyeleri</h2>
          <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            {memberRows.length} kişi
          </span>
          {screening.assignedTeam ? (
            <span className="ml-auto truncate text-[11px] text-neutral-500 dark:text-neutral-400">
              Sorumlu:{" "}
              <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                {screening.assignedTeam}
              </span>
            </span>
          ) : null}
        </div>
        {memberRows.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {memberRows.map(({ name, member }) => {
              const isLead = name === screening.assignedTeam;
              return (
                <li
                  key={name}
                  onClick={
                    member && onOpenTeamMember
                      ? () => onOpenTeamMember(member.id)
                      : undefined
                  }
                  onKeyDown={
                    member && onOpenTeamMember
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onOpenTeamMember(member.id);
                          }
                        }
                      : undefined
                  }
                  tabIndex={member && onOpenTeamMember ? 0 : undefined}
                  role={member && onOpenTeamMember ? "button" : undefined}
                  title={
                    member && onOpenTeamMember
                      ? "Ekip üyesi detayını aç"
                      : undefined
                  }
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isLead
                      ? "border-blue-600/30 bg-blue-600/5 dark:border-blue-400/30 dark:bg-blue-400/5"
                      : "border-neutral-200 dark:border-white/10",
                    member && member.status !== "aktif" && "opacity-60",
                    member &&
                      onOpenTeamMember &&
                      "cursor-pointer hover:border-blue-600/40 dark:hover:border-blue-400/40",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                      companyAvatarGradients[
                        Math.abs(member?.id ?? name.length * 7) %
                          companyAvatarGradients.length
                      ],
                    )}
                  >
                    {companyInitials(name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[13px] font-semibold">
                      {name}
                      {isLead ? (
                        <span className="shrink-0 rounded-full bg-blue-600/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          Sorumlu
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {member
                        ? `${member.role} • ${member.branch}`
                        : "Ekip kaydı bulunamadı"}
                    </p>
                    {member ? (
                      <p className="truncate text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                        {member.phone}
                      </p>
                    ) : null}
                  </div>
                  {member && onOpenTeamMember ? (
                    <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                  ) : null}
                  {member ? (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        teamStatusMeta[member.status].chipClass,
                      )}
                    >
                      {teamStatusMeta[member.status].label}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 rounded-xl bg-neutral-50 p-3 dark:bg-white/5">
            <p className="text-[13px] text-neutral-500 dark:text-neutral-400">
              Bu taramaya ekip üyesi atanmamış.
            </p>
            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
              >
                <Pencil className="size-3.5" />
                Ekip Ata
              </button>
            ) : null}
          </div>
        )}
      </section>

      <section className={cn(cardClass, "p-4")}>
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            <Wrench className="size-4" />
          </span>
          <h2 className="text-[15px] font-semibold">Ekipmanlar</h2>
          <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
            {equipmentRows.length} cihaz
          </span>
          {urgentEquipment > 0 ? (
            <span className="rounded-full bg-amber-600/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
              {urgentEquipment} kalibrasyon uyarısı
            </span>
          ) : null}
        </div>
        {equipmentRows.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {equipmentRows.map(({ name, item }) => {
              const EquipmentIcon =
                equipmentCategoryIcons[item?.category ?? ""] ?? Wrench;
              return (
                <li
                  key={name}
                  onClick={
                    item && onOpenEquipment
                      ? () => onOpenEquipment(item.id)
                      : undefined
                  }
                  onKeyDown={
                    item && onOpenEquipment
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onOpenEquipment(item.id);
                          }
                        }
                      : undefined
                  }
                  tabIndex={item && onOpenEquipment ? 0 : undefined}
                  role={item && onOpenEquipment ? "button" : undefined}
                  title={
                    item && onOpenEquipment ? "Ekipman detayını aç" : undefined
                  }
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border border-neutral-200 p-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:focus-visible:ring-blue-300/60",
                    item &&
                      onOpenEquipment &&
                      "cursor-pointer hover:border-blue-600/40 dark:hover:border-blue-400/40",
                  )}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <EquipmentIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{name}</p>
                    <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {item
                        ? `${item.category} • ${item.brandModel}`
                        : "Ekipman kaydı bulunamadı"}
                    </p>
                    {item ? (
                      <p className="truncate text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                        {item.serialNo} • {item.location} •{" "}
                        <span
                          className={calibrationClass(item.nextCalibration)}
                        >
                          Kalibrasyon: {formatDateTr(item.nextCalibration)}
                        </span>
                      </p>
                    ) : null}
                  </div>
                  {item && onOpenEquipment ? (
                    <ChevronRight className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />
                  ) : null}
                  {item ? (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        equipmentStatusMeta[item.status].chipClass,
                      )}
                    >
                      {equipmentStatusMeta[item.status].label}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 rounded-xl bg-neutral-50 p-3 dark:bg-white/5">
            <p className="text-[13px] text-neutral-500 dark:text-neutral-400">
              Bu taramaya ekipman atanmamış.
            </p>
            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
              >
                <Pencil className="size-3.5" />
                Ekipman Seç
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
