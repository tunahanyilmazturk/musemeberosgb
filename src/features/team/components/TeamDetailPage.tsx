import photo from "@/assets/field-day.webp";
import { useState } from "react";

import { ArrowLeft, CalendarDays, NotebookPen, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { companyInitials } from "@/features/companies/data/companies-data";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import {
  formatScreeningDate,
  screeningStatusMeta,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";
import {
  teamStatusMeta,
  type TeamMember,
} from "@/features/team/data/team-data";

type DetailTab = "genel" | "taramalar";

function InfoItem({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-xl bg-neutral-50 p-3 dark:bg-white/5", className)}
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium">{value}</p>
    </div>
  );
}

export function TeamDetailPage({
  member,
  assignedScreenings,
  onBack,
  onEdit,
  onDelete,
  onOpenScreening,
  onOpenCompany,
}: {
  member: TeamMember;
  assignedScreenings: Screening[];
  onBack: () => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  onOpenScreening?: (screeningId: number) => void;
  onOpenCompany?: (companyId: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("genel");
  const meta = teamStatusMeta[member.status];

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(member);
  }

  const tabs: {
    id: DetailTab;
    label: string;
    icon: typeof NotebookPen;
    count?: number;
  }[] = [
    { id: "genel", label: "Genel Bakış", icon: NotebookPen },
    {
      id: "taramalar",
      label: "Atanan Taramalar",
      icon: CalendarDays,
      count: assignedScreenings.length,
    },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      {/* Geri düğmesi */}
      <div className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="h-9 rounded-xl"
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Ekibe Dön</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 flex-1 gap-3 lg:min-h-0 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Sol: Profil kartı */}
        <aside
          className={cn(cardClass, "min-h-0 p-4 lg:overflow-y-auto")}
          aria-label="Üye profili"
        >
          <div
            className="-mx-4 -mt-4 -mb-8 h-20 rounded-t-2xl bg-cover bg-center"
            style={{
              backgroundImage:
                "linear-gradient(100deg,#05091099,#2563eb33),url(" +
                photo +
                ")",
            }}
          />
          <div className="relative flex flex-col items-center text-center">
            <span className="flex size-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white shadow-lg shadow-blue-600/25">
              {companyInitials(member.name)}
            </span>
            <h1 className="mt-3.5 w-full truncate text-lg font-bold tracking-tight">
              {member.name}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {member.role} • {member.branch}
            </p>
            <span
              className={cn(
                "mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                meta.chipClass,
              )}
            >
              <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
              {meta.label}
            </span>
          </div>

          {/* Atanan tarama özeti */}
          <div className="mt-5 rounded-2xl bg-neutral-50 p-3.5 dark:bg-white/5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Atanan tarama
            </p>
            <p className="mt-1.5 text-xl font-bold leading-tight tracking-tight">
              {assignedScreenings.length} tarama
            </p>
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Sorumlu veya ekip üyesi olarak
            </p>
          </div>

          {/* Hızlı istatistikler */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoItem label="Rol" value={member.role} />
            <InfoItem label="Şube" value={member.branch || "—"} />
            <InfoItem label="Telefon" value={member.phone || "—"} />
            <InfoItem label="Durum" value={meta.label} />
          </div>

          {/* Aksiyonlar */}
          <div className="mt-5 flex flex-col gap-2.5">
            <Button
              type="button"
              onClick={() => onEdit(member)}
              className="h-10 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
            >
              <Pencil />
              Düzenle
            </Button>
          </div>

          {/* Tehlikeli bölge */}
          <div className="mt-5 border-t border-red-200 pt-4 dark:border-red-400/20">
            <p className="text-xs font-semibold text-red-700 dark:text-red-300">
              Tehlikeli Bölge
            </p>
            <p className="mt-1 text-[11px] leading-5 text-red-600/90 dark:text-red-300/80">
              Üyeyi silmek bu kaydı kaldırır. Bu işlem geri alınamaz (demo).
            </p>
            <button
              type="button"
              onClick={handleDelete}
              className={cn(
                "mt-3 h-9 w-full rounded-xl border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40",
                confirmDelete
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600 hover:text-white dark:border-red-400/30 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white",
              )}
            >
              {confirmDelete ? "Emin misiniz? Tekrar tıklayın" : "Üyeyi Sil"}
            </button>
          </div>
        </aside>

        {/* Sağ: Sekmeli içerik */}
        <div className="flex min-w-0 min-h-0 flex-col gap-3 lg:overflow-y-auto">
          <div
            role="tablist"
            aria-label="Üye detay sekmeleri"
            className="sticky top-0 z-10 flex shrink-0 gap-1 overflow-x-auto rounded-2xl border border-neutral-200 bg-white p-1 dark:border-white/10 dark:bg-neutral-900"
          >
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex h-9 flex-auto shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "text-neutral-600 hover:bg-blue-50 hover:text-blue-700 dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-blue-300",
                  )}
                >
                  <tab.icon className="size-4" />
                  {tab.label}
                  {tab.count !== undefined ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                      )}
                    >
                      {tab.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeTab === "genel" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <div className="mb-4 grid grid-cols-3 gap-2">
                {[
                  [
                    "Sorumlu",
                    assignedScreenings.filter(
                      (s) => s.assignedTeam === member.name,
                    ).length,
                  ],
                  [
                    "Planlanan",
                    assignedScreenings.filter((s) => s.status === "planlandi")
                      .length,
                  ],
                  [
                    "Tamamlanan",
                    assignedScreenings.filter((s) => s.status === "tamamlandi")
                      .length,
                  ],
                ].map(([label, value]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveTab("taramalar")}
                    className="rounded-2xl bg-blue-50 p-3 text-left text-[11px] font-medium text-blue-800 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-200 dark:hover:bg-blue-500/20"
                  >
                    {label}
                    <strong className="block text-xl">{value}</strong>
                  </button>
                ))}
              </div>
              <h2 className="text-[15px] font-semibold">İletişim Bilgileri</h2>
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                <InfoItem label="Telefon" value={member.phone || "—"} />
                <InfoItem label="Şube" value={member.branch || "—"} />
                <InfoItem
                  label="E-posta"
                  value={member.email || "—"}
                  className="sm:col-span-2"
                />
                <InfoItem label="Rol" value={member.role} />
                <InfoItem label="Durum" value={meta.label} />
                {member.username ? (
                  <InfoItem
                    label="Kullanıcı adı"
                    value={member.username}
                    className="sm:col-span-2"
                  />
                ) : null}
              </div>
            </section>
          ) : null}

          {activeTab === "taramalar" ? (
            <section role="tabpanel" className={cn(cardClass, "p-4 sm:p-5")}>
              <h2 className="text-[15px] font-semibold">
                Atanan Taramalar ({assignedScreenings.length})
              </h2>
              {assignedScreenings.length > 0 ? (
                <ul className="mt-3.5 space-y-2">
                  {assignedScreenings.map((screening) => {
                    const screeningMeta = screeningStatusMeta[screening.status];
                    return (
                      <li
                        key={screening.id}
                        onClick={
                          onOpenScreening
                            ? () => onOpenScreening(screening.id)
                            : undefined
                        }
                        title={
                          onOpenScreening ? "Tarama detayını aç" : undefined
                        }
                        className={cn(
                          "flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-2.5 dark:border-white/10",
                          onOpenScreening &&
                            "cursor-pointer transition hover:border-blue-600/40 dark:hover:border-blue-400/40",
                        )}
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          <CalendarDays className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">
                            {screening.title}
                          </span>
                          {onOpenCompany && screening.companyId > 0 ? (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                onOpenCompany(screening.companyId);
                              }}
                              title="Firma detayını aç"
                              className="block max-w-full truncate rounded text-left text-[11px] text-neutral-500 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
                            >
                              {screening.companyName}
                            </button>
                          ) : (
                            <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {screening.companyName}
                            </span>
                          )}
                        </span>
                        <span
                          className={cn(
                            "hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold sm:inline-flex",
                            screeningMeta.chipClass,
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              screeningMeta.dotClass,
                            )}
                          />
                          {screeningMeta.label}
                        </span>
                        <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                          {formatScreeningDate(screening.date)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl bg-neutral-50 p-3.5 text-sm text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                  Bu ekip üyesine atanmış tarama bulunmuyor.
                </p>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
