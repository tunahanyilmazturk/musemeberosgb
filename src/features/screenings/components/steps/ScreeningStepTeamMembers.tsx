import { useState } from "react";

import { Search, SearchX, Star, Users, X } from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { Input } from "@/components/ui/input";
import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import {
  teamStatusMeta,
  type TeamMember,
  type TeamMemberStatus,
} from "@/features/team/data/team-data";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | TeamMemberStatus;

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "aktif", label: "Aktif" },
  { id: "izinli", label: "İzinli" },
  { id: "pasif", label: "Pasif" },
];

export function ScreeningStepTeamMembers({
  teamMembers,
  selectedTeamNames,
  conflicts,
  onToggleTeamMember,
  onSetResponsible,
  onSelectMembers,
  onClearSelection,
}: {
  teamMembers: TeamMember[];
  selectedTeamNames: string[];
  conflicts: Record<string, string>;
  onToggleTeamMember: (member: TeamMember) => void;
  onSetResponsible: (name: string) => void;
  onSelectMembers: (members: TeamMember[]) => void;
  onClearSelection: () => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const counts = statusFilters.map((filter) => ({
    ...filter,
    count:
      filter.id === "all"
        ? teamMembers.length
        : teamMembers.filter((member) => member.status === filter.id).length,
  }));

  const query = search.trim().toLocaleLowerCase("tr-TR");
  const filtered = teamMembers.filter((member) => {
    if (statusFilter !== "all" && member.status !== statusFilter) {
      return false;
    }
    if (!query) {
      return true;
    }
    return `${member.name} ${member.role} ${member.branch} ${member.phone}`
      .toLocaleLowerCase("tr-TR")
      .includes(query);
  });

  const selectableFiltered = filtered.filter(
    (member) =>
      member.status === "aktif" && !selectedTeamNames.includes(member.name),
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2">
        <h2 className="text-[15px] font-semibold">Ekip Seçimi</h2>
        <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {selectedTeamNames.length} kişi
        </span>
      </div>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Taramada görev alacak ekip üyelerini seçin. Yıldız ikonuyla dilediğiniz
        üyeyi sorumlu yapabilirsiniz.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="İsim, unvan, şube veya telefon ara"
            aria-label="Ekip üyesi ara"
            className="h-9 rounded-xl pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {counts.map((filter) => {
            const isActive = statusFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                aria-pressed={isActive}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40",
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "bg-neutral-600/10 text-neutral-600 hover:bg-blue-600/10 hover:text-blue-700 dark:bg-white/10 dark:text-neutral-300 dark:hover:text-blue-300",
                )}
              >
                {filter.label} ({filter.count})
              </button>
            );
          })}
        </div>
      </div>

      {selectedTeamNames.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Seçilenler:
          </span>
          {selectedTeamNames.map((name, index) => {
            const member = teamMembers.find((entry) => entry.name === name);
            return (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 py-0.5 pl-2 pr-1 text-[11px] font-medium text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
              >
                {name}
                {index === 0 ? " • Sorumlu" : ""}
                {member && conflicts[name] ? (
                  <span className="font-semibold text-amber-600 dark:text-amber-300">
                    (çakışıyor)
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => member && onToggleTeamMember(member)}
                  aria-label={`${name} seçimini kaldır`}
                  className="flex size-4 items-center justify-center rounded-full transition hover:bg-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50"
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}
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
            <Users className="size-4" />
          </span>
          <p className="text-sm font-semibold">Ekip Listesi</p>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {filtered.length} kişi listeleniyor
          </span>
          {selectableFiltered.length > 0 ? (
            <button
              type="button"
              onClick={() => onSelectMembers(selectableFiltered)}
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
                Aramanız veya filtrenizle eşleşen ekip üyesi yok.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-1 text-xs font-medium text-blue-600 hover:underline focus-visible:outline-none dark:text-blue-300"
              >
                Filtreleri temizle
              </button>
            </div>
          ) : (
            filtered.map((member) => {
              const isSelected = selectedTeamNames.includes(member.name);
              const isAvailable = member.status === "aktif";
              const isResponsible =
                isSelected && selectedTeamNames[0] === member.name;
              const meta = teamStatusMeta[member.status];
              const conflictCompany = conflicts[member.name];
              return (
                <div
                  key={member.id}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 transition",
                    !isAvailable && "opacity-55",
                    isSelected && "bg-blue-600/[0.04] dark:bg-blue-400/[0.05]",
                  )}
                >
                  <SelectionCheckbox
                    checked={isSelected}
                    disabled={!isAvailable}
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
                      {member.role} • {member.branch} • {member.phone}
                    </span>
                  </span>
                  {conflictCompany ? (
                    <span
                      title={`Aynı saatlerde ${conflictCompany} taramasında görevli`}
                      className="hidden shrink-0 rounded-full bg-amber-600/10 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 sm:inline-flex"
                    >
                      Çakışıyor
                    </span>
                  ) : null}
                  {isResponsible ? (
                    <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      Sorumlu
                    </span>
                  ) : isSelected ? (
                    <button
                      type="button"
                      onClick={() => onSetResponsible(member.name)}
                      title="Sorumlu yap"
                      aria-label={`${member.name} kişisini sorumlu yap`}
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-blue-600/10 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300"
                    >
                      <Star className="size-4" />
                    </button>
                  ) : null}
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
                      meta.chipClass,
                    )}
                  >
                    <span
                      className={cn("size-1.5 rounded-full", meta.dotClass)}
                    />
                    {meta.label}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
          {selectedTeamNames.length > 0 ? (
            <>
              Sorumlu: {selectedTeamNames[0]} • {selectedTeamNames.length} kişi
              seçildi
              {!selectedTeamNames.some(
                (name) =>
                  teamMembers.find((member) => member.name === name)?.role ===
                  "İşyeri Hekimi",
              ) ? (
                <span className="font-medium text-amber-600 dark:text-amber-300">
                  {" "}
                  • İşyeri hekimi seçilmedi
                </span>
              ) : null}
            </>
          ) : (
            "Devam etmek için en az bir aktif ekip üyesi seçin."
          )}
        </div>
      </div>
    </div>
  );
}
