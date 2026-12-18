import { isAssignedTo } from "@/features/screenings/data/screenings-data";
import { Eye, Pencil } from "lucide-react";

import {
  CheckboxVisual,
  SelectionCheckbox,
} from "@/components/data-list/SelectionCheckbox";
import { SortableHeader } from "@/components/data-list/SortableHeader";
import type { SortDirection } from "@/components/data-list/useSort";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import type { Screening } from "@/features/screenings/data/screenings-data";
import {
  teamStatusMeta,
  type TeamMember,
} from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

const rowActionClass =
  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300";

export function TeamTable({
  members,
  columns,
  onSort,
  getSortDirection,
  screenings,
  selectedIds,
  allPageSelected,
  onToggleSelect,
  onToggleSelectPage,
  onView,
  onEdit,
}: {
  members: TeamMember[];
  columns: { key: string; label: string }[];
  onSort: (key: string) => void;
  getSortDirection: (key: string) => SortDirection | null;
  screenings: Screening[];
  selectedIds: Set<number>;
  allPageSelected: boolean;
  onToggleSelect: (member: TeamMember) => void;
  onToggleSelectPage: () => void;
  onView: (member: TeamMember) => void;
  onEdit: (member: TeamMember) => void;
}) {
  return (
    <div className={cn(cardClass, "overflow-x-auto")}>
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-neutral-200 dark:border-white/10">
            <th scope="col" className="w-12 px-4 py-3">
              <button
                type="button"
                onClick={onToggleSelectPage}
                aria-pressed={allPageSelected}
                aria-label="Sayfadaki tüm üyeleri seç"
                className="flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
              >
                <CheckboxVisual checked={allPageSelected} />
              </button>
            </th>
            {columns.map((column) => (
              <SortableHeader
                key={column.key}
                label={column.label}
                direction={getSortDirection(column.key)}
                onSort={() => onSort(column.key)}
              />
            ))}
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">İşlemler</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
          {members.map((member, index) => {
            const meta = teamStatusMeta[member.status];
            const assignedCount = screenings.filter((screening) =>
              isAssignedTo(screening, member.name),
            ).length;
            return (
              <tr
                key={member.id}
                className={cn(
                  "transition hover:bg-neutral-50 dark:hover:bg-white/5",
                  selectedIds.has(member.id) &&
                    "bg-blue-600/5 dark:bg-blue-400/5",
                )}
              >
                <td className="w-12 px-4 py-3">
                  <SelectionCheckbox
                    checked={selectedIds.has(member.id)}
                    onToggle={() => onToggleSelect(member)}
                    label={`Üyeyi seç: ${member.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(member)}
                    title="Detayı görüntüle"
                    className="group flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:focus-visible:ring-blue-300/60"
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                        companyAvatarGradients[
                          index % companyAvatarGradients.length
                        ],
                      )}
                    >
                      {companyInitials(member.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold transition group-hover:text-blue-700 dark:group-hover:text-blue-300">
                        {member.name}
                      </span>
                      <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {member.role}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                  {member.branch || "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-600 dark:text-neutral-300">
                  {member.phone || "—"}
                </td>
                <td className="px-4 py-3 font-medium">{assignedCount}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                      meta.chipClass,
                    )}
                  >
                    <span
                      className={cn("size-1.5 rounded-full", meta.dotClass)}
                    />
                    {meta.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(member)}
                      aria-label="Görüntüle"
                      title="Görüntüle"
                      className={rowActionClass}
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(member)}
                      aria-label="Üyeyi düzenle"
                      title="Düzenle"
                      className={rowActionClass}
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
  );
}
