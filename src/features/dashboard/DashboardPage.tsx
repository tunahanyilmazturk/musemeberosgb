import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react";

import {
  Building2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  GripVertical,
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
  DASHBOARD_TASKS_RESET_EVENT,
  initialTasks,
  loadDashboardSectionOrder,
  loadTasks,
  saveDashboardSectionOrder,
  saveTasks,
  sections,
  type DashboardSectionId,
  type Task,
} from "@/features/dashboard/data/dashboard-data";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { loadOffers } from "@/features/offers/data/offers-data";
import { loadScreenings } from "@/features/screenings/data/screenings-data";
import { loadTeam, memberPermissions } from "@/features/team/data/team-data";
import { todayIso } from "@/lib/format";
import type { DetailSection } from "@/lib/detail-navigation";
import { readStorage, writeStorage } from "@/lib/storage";
import { cn } from "@/lib/utils";

const ACTIVE_SECTION_STORAGE_KEY = "osgbhub-active-section";

function readSectionFromHash(hash: string): string | null {
  if (!hash.startsWith("#/")) {
    return null;
  }
  const id = hash.slice(2);
  return sections.some((section) => section.id === id) ? id : null;
}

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
  const [requestedSection, setRequestedSection] = useState(() => {
    const sectionFromHash = readSectionFromHash(window.location.hash);
    if (sectionFromHash) {
      return sectionFromHash;
    }
    const saved = readStorage(ACTIVE_SECTION_STORAGE_KEY);
    return sections.some((section) => section.id === saved)
      ? (saved as string)
      : "overview";
  });
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [sectionOrder, setSectionOrder] = useState<DashboardSectionId[]>(() =>
    loadDashboardSectionOrder(),
  );
  const [layoutEditMode, setLayoutEditMode] = useState(false);
  const [draggedSection, setDraggedSection] =
    useState<DashboardSectionId | null>(null);
  const [dragOverSection, setDragOverSection] =
    useState<DashboardSectionId | null>(null);
  const [pendingDetail, setPendingDetail] = useState<{
    section: DetailSection;
    id: number;
    nonce: number;
  } | null>(null);
  const [screeningCreateRequest, setScreeningCreateRequest] = useState<{
    date: string;
    nonce: number;
  } | null>(null);

  const nonceRef = useRef(0);

  function nextNonce(): number {
    nonceRef.current += 1;
    return nonceRef.current;
  }

  function handleCreateScreeningFromCalendar(dateIso: string) {
    setScreeningCreateRequest({ date: dateIso, nonce: nextNonce() });
    handleNavigate("screenings");
  }

  const [allMembers] = useState(loadTeam);
  const allowedSectionIds = useMemo<string[] | null>(() => {
    if (sessionMemberId == null) {
      return null;
    }
    const member = allMembers.find((entry) => entry.id === sessionMemberId);
    return member ? memberPermissions(member) : null;
  }, [allMembers, sessionMemberId]);
  const firstAllowedSection = allowedSectionIds
    ? sections.find((section) => allowedSectionIds.includes(section.id))?.id
    : undefined;
  const activeSection =
    allowedSectionIds && !allowedSectionIds.includes(requestedSection)
      ? (firstAllowedSection ?? "overview")
      : requestedSection;

  useEffect(() => {
    const label =
      sections.find((section) => section.id === activeSection)?.label ??
      "Genel Bakış";
    document.title = `${label} | osgbhub`;
  }, [activeSection]);

  useEffect(() => {
    const hash = `#/${activeSection}`;
    if (window.location.hash !== hash) {
      const route = `${window.location.pathname}${window.location.search}${hash}`;
      window.history.replaceState(window.history.state, "", route);
    }
    writeStorage(ACTIVE_SECTION_STORAGE_KEY, activeSection);
  }, [activeSection]);

  useEffect(() => {
    function syncSectionFromHash() {
      const section = readSectionFromHash(window.location.hash);
      if (!section) {
        return;
      }
      setRequestedSection(section);
    }

    window.addEventListener("hashchange", syncSectionFromHash);
    return () => window.removeEventListener("hashchange", syncSectionFromHash);
  }, []);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveDashboardSectionOrder(sectionOrder);
  }, [sectionOrder]);

  function moveSection(id: DashboardSectionId, direction: -1 | 1) {
    setSectionOrder((current) => {
      const index = current.indexOf(id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) {
        return current;
      }
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function handleSectionDrop(targetId: DashboardSectionId) {
    if (!draggedSection || draggedSection === targetId) {
      return;
    }
    setSectionOrder((current) => {
      const from = current.indexOf(draggedSection);
      const to = current.indexOf(targetId);
      if (from < 0 || to < 0) {
        return current;
      }
      const next = [...current];
      next.splice(from, 1);
      next.splice(to, 0, draggedSection);
      return next;
    });
  }

  function sectionDragProps(id: DashboardSectionId) {
    return {
      draggable: layoutEditMode,
      onDragStart: () => setDraggedSection(id),
      onDragEnd: () => {
        setDraggedSection(null);
        setDragOverSection(null);
      },
      onDragOver: (event: DragEvent) => {
        event.preventDefault();
        setDragOverSection(id);
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        handleSectionDrop(id);
        setDraggedSection(null);
        setDragOverSection(null);
      },
    };
  }

  function renderSectionToolbar(id: DashboardSectionId) {
    if (!layoutEditMode) {
      return null;
    }
    const index = sectionOrder.indexOf(id);
    const toolbarButtonClass =
      "flex size-6 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-300 dark:hover:bg-white/10 dark:focus-visible:ring-blue-300/60";
    return (
      <div className="absolute -top-3 right-3 z-20 flex items-center gap-0.5 rounded-full border border-neutral-200 bg-white px-1.5 py-1 shadow-lg dark:border-white/10 dark:bg-neutral-900">
        <GripVertical className="size-4 cursor-grab text-neutral-400" />
        <button
          type="button"
          aria-label="Bölümü yukarı taşı"
          disabled={index === 0}
          onClick={() => moveSection(id, -1)}
          className={toolbarButtonClass}
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Bölümü aşağı taşı"
          disabled={index === sectionOrder.length - 1}
          onClick={() => moveSection(id, 1)}
          className={toolbarButtonClass}
        >
          <ChevronDown className="size-4" />
        </button>
      </div>
    );
  }

  useEffect(() => {
    function resetTasks() {
      setTasks(loadTasks());
    }

    window.addEventListener(DASHBOARD_TASKS_RESET_EVENT, resetTasks);
    return () =>
      window.removeEventListener(DASHBOARD_TASKS_RESET_EVENT, resetTasks);
  }, []);

  const handleNavigate = useCallback(
    (id: string) => {
      if (
        !sections.some((section) => section.id === id) ||
        (allowedSectionIds && !allowedSectionIds.includes(id))
      ) {
        return;
      }
      setRequestedSection(id);
      if (window.location.hash !== `#/${id}`) {
        window.location.hash = `/${id}`;
      }
    },
    [allowedSectionIds],
  );

  function handleOpenDetail(section: DetailSection, id: number) {
    setPendingDetail({ section, id, nonce: nextNonce() });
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
                  layoutEditMode={layoutEditMode}
                  onToggleLayout={() => setLayoutEditMode((v) => !v)}
                />

                <div
                  {...sectionDragProps("kpis")}
                  style={{ order: sectionOrder.indexOf("kpis") }}
                  className={cn(
                    "relative grid shrink-0 grid-cols-2 gap-2.5 xl:grid-cols-4",
                    layoutEditMode &&
                      "rounded-3xl outline-2 outline-dashed outline-blue-600/40 dark:outline-blue-400/40",
                    dragOverSection === "kpis" &&
                      "outline-blue-600 dark:outline-blue-300",
                  )}
                >
                  {renderSectionToolbar("kpis")}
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
                <div
                  {...sectionDragProps("charts")}
                  style={{ order: sectionOrder.indexOf("charts") }}
                  className={cn(
                    "relative grid gap-3 xl:min-h-0 xl:flex-1 xl:grid-cols-3",
                    layoutEditMode &&
                      "rounded-3xl outline-2 outline-dashed outline-blue-600/40 dark:outline-blue-400/40",
                    dragOverSection === "charts" &&
                      "outline-blue-600 dark:outline-blue-300",
                  )}
                >
                  {renderSectionToolbar("charts")}
                  <ActivityChart />
                  <RiskDonut />
                </div>

                {/* Görevler + ekip */}
                <div
                  {...sectionDragProps("tasks")}
                  style={{ order: sectionOrder.indexOf("tasks") }}
                  className={cn(
                    "relative grid shrink-0 gap-3 xl:grid-cols-3",
                    layoutEditMode &&
                      "rounded-3xl outline-2 outline-dashed outline-blue-600/40 dark:outline-blue-400/40",
                    dragOverSection === "tasks" &&
                      "outline-blue-600 dark:outline-blue-300",
                  )}
                >
                  {renderSectionToolbar("tasks")}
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
                createRequest={screeningCreateRequest}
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
                onCreateScreening={handleCreateScreeningFromCalendar}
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
