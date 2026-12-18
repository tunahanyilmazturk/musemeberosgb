import { DocumentToolbar } from "@/components/layout/OperationHeader";
import { useState } from "react";

import {
  Building2,
  FlaskConical,
  LayoutDashboard,
  NotebookPen,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { loadCompanies } from "@/features/companies/data/companies-data";
import {
  downloadScreeningPdf,
  openScreeningPdf,
} from "@/features/screenings/components/screening-pdf";
import { ScreeningCompanyTab } from "@/features/screenings/components/detail/ScreeningCompanyTab";
import { ScreeningNotesTab } from "@/features/screenings/components/detail/ScreeningNotesTab";
import { ScreeningOverviewTab } from "@/features/screenings/components/detail/ScreeningOverviewTab";
import { ScreeningProfileCard } from "@/features/screenings/components/detail/ScreeningProfileCard";
import { ScreeningTeamTab } from "@/features/screenings/components/detail/ScreeningTeamTab";
import { ScreeningTestsTab } from "@/features/screenings/components/detail/ScreeningTestsTab";
import {
  screeningTestCosts,
  type Screening,
} from "@/features/screenings/data/screenings-data";
import { cn } from "@/lib/utils";

type DetailTab = "genel" | "testler" | "ekip" | "firma" | "notlar";

export function ScreeningDetailPage({
  screening,
  onBack,
  onEdit,
  onComplete,
  onDelete,
  onUpdate,
  onOpenCompany,
  onOpenTeamMember,
  onOpenEquipment,
  onOpenTest,
}: {
  screening: Screening;
  onBack: () => void;
  onEdit: (screening: Screening) => void;
  onComplete: (screening: Screening) => void;
  onDelete: (screening: Screening) => void;
  onUpdate?: (screening: Screening) => void;
  onOpenCompany?: (companyId: number) => void;
  onOpenTeamMember?: (memberId: number) => void;
  onOpenEquipment?: (equipmentId: number) => void;
  onOpenTest?: (testId: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("genel");
  const [companies] = useState(loadCompanies);

  const cost = screeningTestCosts(screening);
  const company =
    companies.find((entry) => entry.id === screening.companyId) ??
    companies.find((entry) => entry.name === screening.companyName) ??
    null;
  const teamCount = (screening.teamMembers ?? []).length;
  const equipmentCount = (screening.equipmentNames ?? []).length;

  async function handleOpenPdf() {
    try {
      setPdfBusy(true);
      await openScreeningPdf(screening);
    } catch {
      toast.error("PDF oluşturulamadı");
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleDownloadPdf() {
    try {
      setPdfBusy(true);
      await downloadScreeningPdf(screening);
    } catch {
      toast.error("PDF oluşturulamadı");
    } finally {
      setPdfBusy(false);
    }
  }

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    onDelete(screening);
  }

  const tabs: {
    id: DetailTab;
    label: string;
    icon: typeof NotebookPen;
    badge?: string;
  }[] = [
    { id: "genel", label: "Genel Bakış", icon: LayoutDashboard },
    ...(cost.testCount > 0 || activeTab === "testler"
      ? [
          {
            id: "testler" as DetailTab,
            label: "Testler",
            icon: FlaskConical,
            badge: String(cost.testCount),
          },
        ]
      : []),
    {
      id: "ekip",
      label: "Ekip & Ekipman",
      icon: Users,
      badge: String(teamCount + equipmentCount),
    },
    { id: "firma", label: "Firma", icon: Building2 },
    { id: "notlar", label: "Notlar", icon: NotebookPen },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-3 flex flex-col duration-500 lg:min-h-0 lg:flex-1">
      <DocumentToolbar
        label="Taramalara Dön"
        code={screening.code}
        onBack={onBack}
        busy={pdfBusy}
        preview={handleOpenPdf}
        download={handleDownloadPdf}
      />
      <div className="grid grid-cols-1 flex-1 gap-3 overflow-y-auto lg:min-h-0 lg:overflow-y-visible lg:grid-cols-[300px_minmax(0,1fr)]">
        <ScreeningProfileCard
          screening={screening}
          cost={cost}
          onOpenCompany={
            onOpenCompany && company
              ? () => onOpenCompany(company.id)
              : undefined
          }
          onEdit={onEdit}
          onComplete={onComplete}
          onDelete={handleDelete}
          confirmDelete={confirmDelete}
        />

        <div className="flex min-w-0 min-h-0 flex-col gap-3">
          <div
            role="tablist"
            aria-label="Tarama detay sekmeleri"
            className="flex shrink-0 gap-1 overflow-x-auto rounded-2xl border border-neutral-200 bg-white p-1 dark:border-white/10 dark:bg-neutral-900"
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
                  {tab.badge ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                        isActive
                          ? "bg-white/25 text-white"
                          : "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
                      )}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeTab === "genel" ? (
            <ScreeningOverviewTab
              screening={screening}
              cost={cost}
              company={company}
              notesLength={screening.notes.length}
              onOpenTab={setActiveTab}
            />
          ) : null}

          {activeTab === "testler" ? (
            <ScreeningTestsTab
              screening={screening}
              cost={cost}
              onEdit={() => onEdit(screening)}
              onOpenTest={onOpenTest}
            />
          ) : null}

          {activeTab === "ekip" ? (
            <ScreeningTeamTab
              screening={screening}
              onEdit={() => onEdit(screening)}
              onOpenTeamMember={onOpenTeamMember}
              onOpenEquipment={onOpenEquipment}
            />
          ) : null}

          {activeTab === "firma" ? (
            <ScreeningCompanyTab
              company={company}
              onOpenCompany={
                onOpenCompany && company
                  ? () => onOpenCompany(company.id)
                  : undefined
              }
            />
          ) : null}

          {activeTab === "notlar" ? (
            <ScreeningNotesTab
              screening={screening}
              onNotesChange={(notes) => onUpdate?.({ ...screening, notes })}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
