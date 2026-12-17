import { useCardPage } from "../useCardPage";
import { CardPager } from "./CardPager";
import { availability, todaysSessions } from "../data/availability";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { todayIso } from "@/lib/format";
import { useState, useEffect } from "react";

import { ChevronRight } from "lucide-react";

import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";

import { loadTeam } from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

export function TeamCard({
  onOpenMember,
}: {
  onOpenMember?: (memberId: number) => void;
} = {}) {
  const [members] = useState(loadTeam);
  const [screenings] = useState(loadScreenings);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  const day = todayIso();
  const { ref, visible, page, pages, setCurrent } = useCardPage(members, 40);
  const sessions = todaysSessions(screenings, day);

  return (
    <section className="overview-card overview-team">
      <div className="flex items-center justify-between">
        <h2>Ekip durumu</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {members.length} üye
          </span>
          <CardPager
            label="Ekip"
            page={page}
            pages={pages}
            setCurrent={setCurrent}
          />
        </div>
      </div>
      <div ref={ref} className="team-list card-rows mt-1">
        {visible.map((member) => {
          const meta = availability(
            member,
            sessions,
            day + "T" + now.toTimeString().slice(0, 5),
          );
          return (
            <div key={member.id}>
              <button
                type="button"
                onClick={
                  onOpenMember ? () => onOpenMember(member.id) : undefined
                }
                disabled={!onOpenMember}
                title={onOpenMember ? "Ekip detayını aç" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-1 py-1.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                  onOpenMember &&
                    "cursor-pointer hover:bg-neutral-50 dark:hover:bg-white/5",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white",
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
            </div>
          );
        })}
      </div>
    </section>
  );
}
