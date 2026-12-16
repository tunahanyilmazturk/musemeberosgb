import { lazy, Suspense, useMemo, useState } from "react";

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
import { loadTeam, memberPermissions } from "@/features/team/data/team-data";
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
                />

                {/* Grafik + risk dağılımı */}
                <div className="grid gap-3 xl:min-h-0 xl:flex-1 xl:grid-cols-3">
                  <ActivityChart />
                  <RiskDonut />
                </div>

                {/* Görevler + ekip */}
                <div className="grid shrink-0 gap-3 xl:grid-cols-3">
                  <TasksCard tasks={tasks} onToggleTask={toggleTask} />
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
