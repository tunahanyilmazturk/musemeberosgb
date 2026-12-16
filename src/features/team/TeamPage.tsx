import { useEffect, useMemo, useRef, useState } from "react";

import { Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import {
  BulkActionBar,
  bulkActionButtonClass,
} from "@/components/data-list/BulkActionBar";
import { Pagination } from "@/components/data-list/Pagination";
import { CheckboxVisual } from "@/components/data-list/SelectionCheckbox";
import { useListPagination } from "@/components/data-list/useListPagination";
import { useSort, type SortColumn } from "@/components/data-list/useSort";
import { useSelection } from "@/components/data-list/useSelection";
import { ViewToggle, type ViewMode } from "@/components/data-list/ViewToggle";
import { TeamCard } from "@/features/team/components/TeamCard";
import { TeamTable } from "@/features/team/components/TeamTable";
import { TeamDetailPage } from "@/features/team/components/TeamDetailPage";
import { TeamFormModal } from "@/features/team/components/TeamFormModal";
import {
  loadTeam,
  saveTeam,
  teamStatusMeta,
  type TeamMember,
  type TeamMemberStatus,
} from "@/features/team/data/team-data";
import type {
  DetailNavigationRequest,
  InitialSelectionProps,
} from "@/lib/detail-navigation";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | TeamMemberStatus;

type TeamSortKey = "name" | "branch" | "phone" | "assigned" | "status";

const statusFilters: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "aktif", label: "Aktif" },
  { id: "izinli", label: "İzinli" },
  { id: "pasif", label: "Pasif" },
];

export function TeamPage({
  initialSelectedId = null,
  initialSelectionNonce,
  onInitialSelectionConsumed,
  onOpenDetail,
}: InitialSelectionProps & { onOpenDetail?: DetailNavigationRequest } = {}) {
  const [members, setMembers] = useState<TeamMember[]>(loadTeam);
  const [screenings] = useState(loadScreenings);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(() =>
    initialSelectedId != null
      ? (members.find((member) => member.id === initialSelectedId) ?? null)
      : null,
  );
  const initialConsumedRef = useRef(false);
  useEffect(() => {
    if (initialSelectedId != null && !initialConsumedRef.current) {
      initialConsumedRef.current = true;
      onInitialSelectionConsumed?.();
    }
  }, [initialSelectedId, initialSelectionNonce, onInitialSelectionConsumed]);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    readStorage("osgbhub-team-view") === "grid" ? "grid" : "list",
  );

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return members.filter((member) => {
      if (statusFilter !== "all" && member.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return `${member.name} ${member.role} ${member.branch}`
        .toLocaleLowerCase("tr-TR")
        .includes(query);
    });
  }, [members, searchQuery, statusFilter]);

  const teamSortColumns: SortColumn<TeamMember, TeamSortKey>[] = [
    { key: "name", label: "Üye", value: (member) => member.name },
    { key: "branch", label: "Şube", value: (member) => member.branch },
    { key: "phone", label: "Telefon", value: (member) => member.phone },
    {
      key: "assigned",
      label: "Atanmış Tarama",
      value: (member) =>
        screenings.filter((screening) => screening.assignedTeam === member.name)
          .length,
    },
    {
      key: "status",
      label: "Durum",
      value: (member) => teamStatusMeta[member.status].label,
    },
  ];

  const {
    sortedItems: sortedMembers,
    toggleSort,
    getSortDirection,
  } = useSort(filtered, teamSortColumns);

  const [listContainer, setListContainer] = useState<HTMLDivElement | null>(
    null,
  );

  const {
    page: safePage,
    pageCount,
    pageSize,
    effectivePageSize,
    setPage,
    setPageSize,
    pagedItems: pagedMembers,
  } = useListPagination(sortedMembers, {
    containerElement: listContainer,
    itemSelector: viewMode === "list" ? "tbody tr" : "article",
  });

  function handleSort(key: string) {
    toggleSort(key as TeamSortKey);
    setPage(1);
  }

  function handleSortDirection(key: string) {
    return getSortDirection(key as TeamSortKey);
  }

  const {
    selectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  } = useSelection(pagedMembers);

  function assignedFor(member: TeamMember) {
    return screenings.filter(
      (screening) => screening.assignedTeam === member.name,
    );
  }

  function changeViewMode(next: ViewMode) {
    setViewMode(next);
    setPage(1);
    writeStorage("osgbhub-team-view", next);
  }

  function bulkSetStatus(status: TeamMemberStatus) {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = members.map((member) =>
      selectedIds.has(member.id) ? { ...member, status } : member,
    );
    setMembers(next);
    saveTeam(next);
    clearSelection();
    toast.success(`${count} üyenin durumu güncellendi`);
  }

  function bulkDelete() {
    if (selectedIds.size === 0) {
      return;
    }
    const count = selectedIds.size;
    const next = members.filter((member) => !selectedIds.has(member.id));
    setMembers(next);
    saveTeam(next);
    if (selectedMember && selectedIds.has(selectedMember.id)) {
      setSelectedMember(null);
    }
    clearSelection();
    toast.success(`${count} üye silindi`);
  }

  function handleSave(
    values: Parameters<React.ComponentProps<typeof TeamFormModal>["onSave"]>[0],
  ) {
    if (editingMember) {
      const updated: TeamMember = {
        ...editingMember,
        name: values.name,
        role: values.role,
        phone: values.phone,
        email: values.email,
        branch: values.branch,
        status: values.status,
        username: values.username,
        password: values.password,
      };
      const next = members.map((member) =>
        member.id === updated.id ? updated : member,
      );
      setMembers(next);
      saveTeam(next);
      setSelectedMember((current) =>
        current?.id === updated.id ? updated : current,
      );
      toast.success("Ekip üyesi güncellendi");
    } else {
      const created: TeamMember = {
        id: Date.now(),
        name: values.name,
        role: values.role,
        phone: values.phone,
        email: values.email,
        branch: values.branch,
        status: values.status,
        username: values.username,
        password: values.password,
      };
      const next = [created, ...members];
      setMembers(next);
      saveTeam(next);
      toast.success("Ekip üyesi kaydedildi", {
        description: `${created.name} ekibe eklendi.`,
      });
    }

    setFormOpen(false);
    setEditingMember(null);
  }

  function handleDelete(member: TeamMember) {
    const next = members.filter((item) => item.id !== member.id);
    setMembers(next);
    saveTeam(next);
    setSelectedMember(null);
    toast.success("Ekip üyesi silindi", {
      description: `${member.name} listeden kaldırıldı.`,
    });
  }

  function openEdit(member: TeamMember) {
    setEditingMember(member);
    setSelectedMember(member);
    setFormOpen(true);
  }

  if (selectedMember && !formOpen) {
    return (
      <TeamDetailPage
        member={selectedMember}
        assignedScreenings={assignedFor(selectedMember)}
        onOpenScreening={
          onOpenDetail ? (id) => onOpenDetail("screenings", id) : undefined
        }
        onOpenCompany={
          onOpenDetail ? (id) => onOpenDetail("companies", id) : undefined
        }
        onBack={() => setSelectedMember(null)}
        onEdit={openEdit}
        onDelete={handleDelete}
      />
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Ekip</h1>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Tarama ekiplerinizi ve görevli durumlarını yönetin.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingMember(null);
            setFormOpen(true);
          }}
          className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
        >
          <Plus />
          Yeni Üye
        </Button>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSelectPage}
          disabled={pagedMembers.length === 0}
          aria-pressed={allPageSelected}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
        >
          <CheckboxVisual checked={allPageSelected} />
          {allPageSelected ? "Seçimi kaldır" : "Sayfayı seç"}
        </button>

        <div className="relative w-full max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Üye, unvan veya şube ara..."
            aria-label="Ekip üyesi ara"
            className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => {
                setStatusFilter(filter.id);
                setPage(1);
              }}
              aria-pressed={statusFilter === filter.id}
              className={cn(
                "h-8 shrink-0 rounded-full px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                statusFilter === filter.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <p className="ml-auto shrink-0 text-[11px] text-neutral-500 dark:text-neutral-400">
          {filtered.length} üye listeleniyor
        </p>

        <ViewToggle view={viewMode} onChange={changeViewMode} />
      </div>

      <BulkActionBar
        key={[...selectedIds].sort((a, b) => a - b).join(",")}
        count={selectedIds.size}
        itemLabel="üye"
        onClear={clearSelection}
        onDelete={bulkDelete}
      >
        <span className="hidden text-[11px] text-neutral-500 sm:inline dark:text-neutral-400">
          Durum:
        </span>
        {(["aktif", "izinli", "pasif"] as TeamMemberStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => bulkSetStatus(status)}
            className={bulkActionButtonClass}
          >
            {status === "aktif"
              ? "Aktif"
              : status === "izinli"
                ? "İzinli"
                : "Pasif"}
          </button>
        ))}
      </BulkActionBar>

      <div
        ref={setListContainer}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
      >
        {filtered.length > 0 ? (
          viewMode === "list" ? (
            <TeamTable
              members={pagedMembers}
              columns={teamSortColumns}
              onSort={handleSort}
              getSortDirection={handleSortDirection}
              screenings={screenings}
              selectedIds={selectedIds}
              allPageSelected={allPageSelected}
              onToggleSelect={toggleSelect}
              onToggleSelectPage={toggleSelectPage}
              onView={setSelectedMember}
              onEdit={openEdit}
            />
          ) : (
            <div className="grid gap-3 pb-1 sm:grid-cols-2 xl:grid-cols-3">
              {pagedMembers.map((member, index) => (
                <TeamCard
                  key={member.id}
                  member={member}
                  index={index}
                  assignedCount={assignedFor(member).length}
                  selected={selectedIds.has(member.id)}
                  onToggleSelect={toggleSelect}
                  onView={setSelectedMember}
                  onEdit={openEdit}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center dark:border-white/15">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
              <Users className="size-7" />
            </span>
            <h2 className="mt-4 font-semibold">Üye bulunamadı</h2>
            <p className="mt-1.5 max-w-sm text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              Arama veya filtrelere uyan ekip üyesi bulunamadı.
            </p>
          </div>
        )}
      </div>

      {filtered.length > 0 ? (
        <Pagination
          page={safePage}
          pageCount={pageCount}
          pageSize={pageSize}
          effectivePageSize={effectivePageSize}
          total={filtered.length}
          itemLabel="üye"
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      {formOpen ? (
        <TeamFormModal
          initialMember={editingMember}
          onClose={() => {
            setFormOpen(false);
            setEditingMember(null);
          }}
          onSave={handleSave}
        />
      ) : null}
    </div>
  );
}
