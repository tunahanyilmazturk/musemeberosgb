import { cardClass } from "@/features/dashboard/dashboard.styles";
import { team } from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

export function TeamCard() {
  return (
    <section
      className={cn(cardClass, "flex flex-col overflow-hidden p-3.5 sm:p-4")}
    >
      <h2 className="text-[15px] font-semibold">Ekip Durumu</h2>
      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        Şube ekibi ve müsaitlik durumu
      </p>

      <ul className="mt-2.5 space-y-1.5">
        {team.map((member) => (
          <li key={member.initials} className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
                member.avatarClass,
              )}
            >
              {member.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium leading-tight">
                {member.name}
              </span>
              <span className="block truncate text-[11px] leading-tight text-neutral-500 dark:text-neutral-400">
                {member.role}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              <span
                className={cn(
                  "size-2 rounded-full",
                  member.online
                    ? "bg-blue-500"
                    : "bg-neutral-300 dark:bg-neutral-600",
                )}
              />
              {member.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
