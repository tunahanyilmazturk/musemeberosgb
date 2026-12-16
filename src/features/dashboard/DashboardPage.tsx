import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import {
  Building2,
  ChevronRight,
  FileText,
  Stethoscope,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { ActivityChart } from "@/features/dashboard/components/ActivityChart";
import { AppLayout } from "@/features/dashboard/components/AppLayout";
import { PlaceholderSection } from "@/features/dashboard/components/PlaceholderSection";
import { RiskDonut } from "@/features/dashboard/components/RiskDonut";
import { TasksCard } from "@/features/dashboard/components/TasksCard";
import { TeamCard } from "@/features/dashboard/components/TeamCard";
import { WelcomeHeader } from "@/features/dashboard/components/WelcomeHeader";
import {
  extraTaskTitles,
  initialTasks,
  sections,
  type Task,
} from "@/features/dashboard/data/dashboard-data";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { loadTeam, memberPermissions } from "@/features/team/data/team-data";
import { todayIso } from "@/lib/format";
import type { DetailSection } from "@/lib/detail-navigation";
import { readStorage, writeStorage } from "@/lib/storage";

const ACTIVE_SECTION_STORAGE_KEY = "osgbhub-active-section";

const CalendarPage = lazy(() =>
  import("@/features/calendar/CalendarPage").then((m) => ({
    default: m.CalendarPage,
  })),
);
const CompaniesPage = lazy(() =>
  import("@/features/companies/CompaniesPage").then((m) => ({
    default: m.CompaniesPage,
  })),
);
const EquipmentPage = lazy(() =>
  import("@/features/equipment/EquipmentPage").then((m) => ({
    default: m.EquipmentPage,
  })),
);
const OffersPage = lazy(() =>
  import("@/features/offers/OffersPage").then((m) => ({
    default: m.OffersPage,
  })),
);
const ScreeningsPage = lazy(() =>
  import("@/features/screenings/ScreeningsPage").then((m) => ({
    default: m.ScreeningsPage,
  })),
);
const StatisticsPage = lazy(() =>
  import("@/features/statistics/StatisticsPage").then((m) => ({
    default: m.StatisticsPage,
  })),
);
const TeamPage = lazy(() =>
  import("@/features/team/TeamPage").then((m) => ({ default: m.TeamPage })),
);
const TestsPage = lazy(() =>
  import("@/features/tests/TestsPage").then((m) => ({
    default: m.TestsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("@/features/settings/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

function SectionFallback() {
  return (
    <div
      role="status"
      aria-label="Sayfa yükleniyor"
      className="flex flex-1 items-center justify-center py-16"
    >
      <span className="size-6 animate-spin rounded-full border-2 border-neutral-400/40 border-t-blue-600 dark:border-white/15 dark:border-t-blue-400" />
    </div>
  );
}

export function DashboardPage({
  username,
  sessionMemberId = null,
  onLogout,
}: {
  username: string;
  sessionMemberId?: number | null;
  onLogout: () => void;
}) {
  const [activeSection, setActiveSection] = useState(() => {
    const saved = readStorage(ACTIVE_SECTION_STORAGE_KEY);
    return sections.some((section) => section.id === saved)
      ? (saved as string)
      : "overview";
  });
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [pendingDetail, setPendingDetail] = useState<{
    section: DetailSection;
    id: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const label =
      sections.find((section) => section.id === activeSection)?.label ??
      "Genel Bakış";
    document.title = `${label} | osgbhub`;
  }, [activeSection]);

  function handleNavigate(id: string) {
    setActiveSection(id);
    writeStorage(ACTIVE_SECTION_STORAGE_KEY, id);
  }

  const [allMembers] = useState(loadTeam);
  const allowedSectionIds = useMemo<string[] | null>(() => {
    if (sessionMemberId == null) {
      return null;
    }
    const member = allMembers.find((entry) => entry.id === sessionMemberId);
    return member ? memberPermissions(member) : null;
  }, [allMembers, sessionMemberId]);

  const allowedKey = allowedSectionIds ? allowedSectionIds.join(",") : "";
  const [prevAccessState, setPrevAccessState] = useState({
    section: activeSection,
    allowedKey,
  });
  if (
    prevAccessState.section !== activeSection ||
    prevAccessState.allowedKey !== allowedKey
  ) {
    setPrevAccessState({ section: activeSection, allowedKey });
    if (allowedSectionIds && !allowedSectionIds.includes(activeSection)) {
      const firstAllowed = sections.find((section) =>
        allowedSectionIds.includes(section.id),
      );
      if (firstAllowed) {
        handleNavigate(firstAllowed.id);
      }
    }
  }

  function handleOpenDetail(section: DetailSection, id: number) {
    setPendingDetail({ section, id, nonce: Date.now() });
    handleNavigate(section);
  }

  function consumePendingDetail() {
    setPendingDetail(null);
  }

  const active =
    sections.find((section) => section.id === activeSection) ?? sections[0];

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  }

  function completeAllTasks() {
    setTasks((current) => current.map((task) => ({ ...task, done: true })));
  }

  function clearCompletedTasks() {
    setTasks((current) => current.filter((task) => !task.done));
  }

  const [companies] = useState(loadCompanies);
  const [allScreenings] = useState(loadScreenings);
  const [allOffers] = useState(loadOffers);
  const [teamMembers] = useState(loadTeam);
  const todayKey = todayIso();
  const kpis = [
    {
      id: "companies",
      label: "Toplam Firma",
      value: companies.length,
      sub: `${companies.filter((company) => company.status === "aktif").length} aktif`,
      icon: Building2,
    },
    {
      id: "screenings",
      label: "Aktif Tarama",
      value: allScreenings.filter(
        (screening) =>
          screening.status === "planlandi" || screening.status === "devam",
      ).length,
      sub: `${allScreenings.filter((screening) => screening.date === todayKey).length} bugün`,
      icon: Stethoscope,
    },
    {
      id: "offers",
      label: "Bekleyen Teklif",
      value: allOffers.filter((offer) => offer.status === "beklemede").length,
      sub: `${allOffers.filter((offer) => offer.status === "beklemede" && offer.validUntil < todayKey).length} süresi dolmuş`,
      icon: FileText,
    },
    {
      id: "team",
      label: "Ekip Üyesi",
      value: teamMembers.filter((member) => member.status === "aktif").length,
      sub: `${teamMembers.length} toplam üye`,
      icon: Users,
    },
  ];

  function addInspection() {
    const title =
      extraTaskTitles[
        (tasks.length - initialTasks.length) % extraTaskTitles.length
      ];
    const newTask: Task = {
      id: Date.now(),
      done: false,
      title,
      meta: "Şube Ofisi • Planlandı",
      when: "Planlandı",
    };
    setTasks((current) => [...current, newTask]);
    toast.success("Yeni denetim oluşturuldu", {
      description: `${title} (demo)`,
    });
  }

  return (
    <AppLayout
      username={username}
      onLogout={onLogout}
      activeSection={activeSection}
      onNavigate={handleNavigate}
      allowedSectionIds={allowedSectionIds}
      onOpenDetail={handleOpenDetail}
    >
      <div className="flex w-full flex-col px-1 pb-1.5 pt-0.5 lg:h-full">
        <Suspense fallback={<SectionFallback />}>
          <div className="contents">
            {activeSection === "overview" ? (
              <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
                <WelcomeHeader
                  username={username}
                  onAddInspection={addInspection}
                  onNavigate={handleNavigate}
                />

                <div className="grid shrink-0 grid-cols-2 gap-2.5 xl:grid-cols-4">
                  {kpis.map((kpi) => {
                    const KpiIcon = kpi.icon;
                    return (
                      <button
                        key={kpi.id}
                        type="button"
                        onClick={() => handleNavigate(kpi.id)}
                        title={`${kpi.label} bölümüne git`}
                        className="group flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3.5 text-left shadow-sm shadow-neutral-900/[0.04] transition duration-300 hover:-translate-y-0.5 hover:border-blue-600/30 hover:shadow-lg hover:shadow-neutral-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-neutral-900 dark:shadow-none dark:hover:border-blue-400/30 dark:hover:shadow-black/30 dark:focus-visible:ring-blue-300/60"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25">
                          <KpiIcon className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-lg font-bold leading-tight tabular-nums">
                            {kpi.value}
                          </span>
                          <span className="block truncate text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                            {kpi.label}
                          </span>
                          <span className="block truncate text-[11px] text-neutral-400 dark:text-neutral-500">
                            {kpi.sub}
                          </span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-neutral-600 dark:group-hover:text-blue-300" />
                      </button>
                    );
                  })}
                </div>

                {/* Grafik + risk dağılımı */}
                <div className="grid gap-3 xl:min-h-0 xl:flex-1 xl:grid-cols-3">
                  <ActivityChart />
                  <RiskDonut />
                </div>

                {/* Görevler + ekip */}
                <div className="grid shrink-0 gap-3 xl:grid-cols-3">
                  <TasksCard
                    tasks={tasks}
                    onToggleTask={toggleTask}
                    onCompleteAll={completeAllTasks}
                    onClearCompleted={clearCompletedTasks}
                  />
                  <TeamCard
                    onOpenMember={(id) => handleOpenDetail("team", id)}
                  />
                </div>
              </div>
            ) : activeSection === "companies" ? (
              <CompaniesPage
                initialSelectedId={
                  pendingDetail?.section === "companies"
                    ? pendingDetail.id
                    : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "companies"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
                onOpenDetail={handleOpenDetail}
              />
            ) : activeSection === "offers" ? (
              <OffersPage
                initialSelectedId={
                  pendingDetail?.section === "offers" ? pendingDetail.id : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "offers"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
                onOpenDetail={handleOpenDetail}
              />
            ) : activeSection === "screenings" ? (
              <ScreeningsPage
                onOpenDetail={handleOpenDetail}
                initialSelectedId={
                  pendingDetail?.section === "screenings"
                    ? pendingDetail.id
                    : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "screenings"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
              />
            ) : activeSection === "calendar" ? (
              <CalendarPage
                onOpenScreening={(id) => handleOpenDetail("screenings", id)}
              />
            ) : activeSection === "team" ? (
              <TeamPage
                initialSelectedId={
                  pendingDetail?.section === "team" ? pendingDetail.id : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "team"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
                onOpenDetail={handleOpenDetail}
              />
            ) : activeSection === "tests" ? (
              <TestsPage
                initialSelectedId={
                  pendingDetail?.section === "tests" ? pendingDetail.id : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "tests"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
                onOpenDetail={handleOpenDetail}
              />
            ) : activeSection === "equipment" ? (
              <EquipmentPage
                initialSelectedId={
                  pendingDetail?.section === "equipment"
                    ? pendingDetail.id
                    : null
                }
                initialSelectionNonce={
                  pendingDetail?.section === "equipment"
                    ? pendingDetail.nonce
                    : undefined
                }
                onInitialSelectionConsumed={consumePendingDetail}
                onOpenDetail={handleOpenDetail}
              />
            ) : activeSection === "statistics" ? (
              <StatisticsPage
                onOpenCompany={(id) => handleOpenDetail("companies", id)}
              />
            ) : activeSection === "settings" ? (
              <SettingsPage username={username} />
            ) : (
              <PlaceholderSection
                section={active}
                onBack={() => handleNavigate("overview")}
              />
            )}
          </div>
        </Suspense>
      </div>
    </AppLayout>
  );
}
