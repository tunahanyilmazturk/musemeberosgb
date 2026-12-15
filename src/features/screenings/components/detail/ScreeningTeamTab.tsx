import { Users, Wrench } from "lucide-react";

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
import { cn } from "@/lib/utils";

export function ScreeningTeamTab({ screening }: { screening: Screening }) {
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
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-2.5",
                    isLead
                      ? "border-blue-600/30 bg-blue-600/5 dark:border-blue-400/30 dark:bg-blue-400/5"
                      : "border-neutral-200 dark:border-white/10",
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
                  </div>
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
          <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
            Bu taramaya ekip üyesi atanmamış.
          </p>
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
        </div>
        {equipmentRows.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {equipmentRows.map(({ name, item }) => (
              <li
                key={name}
                className="flex items-center gap-2.5 rounded-xl border border-neutral-200 p-2.5 dark:border-white/10"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-600/10 text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                  <Wrench className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{name}</p>
                  <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {item
                      ? `${item.category} • ${item.brandModel}`
                      : "Ekipman kaydı bulunamadı"}
                  </p>
                </div>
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
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
            Bu taramaya ekipman atanmamış.
          </p>
        )}
      </section>
    </div>
  );
}
