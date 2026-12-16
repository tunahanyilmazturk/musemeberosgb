import { useState } from "react";

import { ChevronRight } from "lucide-react";

import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { loadTeam, teamStatusMeta } from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

export function TeamCard({
  onOpenMember,
}: {
  onOpenMember?: (memberId: number) => void;
} = {}) {
  const [members] = useState(loadTeam);
  const visibleMembers = members.slice(0, 4);

  return (
    <section
      className={cn(cardClass, "flex flex-col overflow-hidden p-3.5 sm:p-4")}
    >
      <h2 className="text-[15px] font-semibold">Ekip Durumu</h2>
      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        Şube ekibi ve müsaitlik durumu
      </p>

      <ul className="mt-2.5 space-y-1.5">
        {visibleMembers.map((member) => {
          const meta = teamStatusMeta[member.status];
          return (
            <li key={member.id}>
              <button
                type="button"
                onClick={
                  onOpenMember ? () => onOpenMember(member.id) : undefined
                }
                disabled={!onOpenMember}
                title={onOpenMember ? "Ekip detayını aç" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-1 py-1 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  onOpenMember &&
                    "cursor-pointer hover:bg-neutral-50 dark:hover:bg-white/5",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white",
                    companyAvatarGradients[
                      member.id % companyAvatarGradients.length
                    ],
                  )}
                >
                  {companyInitials(member.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium leading-tight">
                    {member.name}
                  </span>
                  <span className="block truncate text-[11px] leading-tight text-neutral-500 dark:text-neutral-400">
                    {member.role} • {member.branch}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  <span className={cn("size-2 rounded-full", meta.dotClass)} />
                  {meta.label}
                </span>
                {onOpenMember ? (
                  <ChevronRight className="size-3.5 shrink-0 text-neutral-300 dark:text-neutral-600" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
