import { todaysSessions } from "./data/availability";
import { TaskDialog } from "./components/TaskDialog";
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
  ArrowUpRight,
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
import { AgendaCard } from "./components/AgendaCard";
import "@fontsource-variable/manrope";
import "./overview.css";
import { TasksCard } from "@/features/dashboard/components/TasksCard";
import { TeamCard } from "@/features/dashboard/components/TeamCard";
import { WelcomeHeader } from "@/features/dashboard/components/WelcomeHeader";
import {
  DASHBOARD_TASKS_RESET_EVENT,
  loadDashboardSectionOrder,
  loadTasks,
  saveDashboardSectionOrder,
  saveTasks,
  sections,
  type DashboardSectionId,
  type Task,
} from "@/features/dashboard/data/dashboard-data";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { loadOffers, type Offer } from "@/features/offers/data/offers-data";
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
const SpreadsheetPage = lazy(() =>
  import("@/features/spreadsheet/SpreadsheetPage").then((m) => ({
    default: m.SpreadsheetPage,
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
  const [offerCompanyId, setOfferCompanyId] = useState<number | null>(null);
  const [screeningCreateRequest, setScreeningCreateRequest] = useState<{
    date: string;
    offer?: Offer;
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

  const companies = activeSection === "overview" ? loadCompanies() : [];
  const allScreenings = activeSection === "overview" ? loadScreenings() : [];
  const allOffers = activeSection === "overview" ? loadOffers() : [];
  const teamMembers = activeSection === "overview" ? loadTeam() : [];
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (activeSection !== "overview") return;
    const refresh = () => setNow(new Date());
    const initial = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [activeSection]);
  const canAccess = (id: string) =>
    !allowedSectionIds || allowedSectionIds.includes(id);
  const todayKey = todayIso();
  const kpis = [
    {
      id: "companies",
      label: "Firmalar",
      value: companies.length,
      sub: `${companies.filter((company) => company.status === "aktif").length} aktif`,
      icon: Building2,
    },
    {
      id: "screenings",
      label: "Aktif taramalar",
      value: allScreenings.filter(
        (screening) =>
          screening.status === "planlandi" || screening.status === "devam",
      ).length,
      sub: `${new Set(todaysSessions(allScreenings, todayKey).map((item) => item.screening.id)).size} bugün`,
      icon: Stethoscope,
    },
    {
      id: "offers",
      label: "Bekleyen teklifler",
      value: allOffers.filter((offer) => offer.status === "beklemede").length,
      sub: `${allOffers.filter((offer) => offer.status === "beklemede" && offer.validUntil < todayKey).length} geciken`,
      icon: FileText,
    },
    {
      id: "team",
      label: "Aktif ekip",
      value: teamMembers.filter((member) => member.status === "aktif").length,
      sub: `${teamMembers.length} üye`,
      icon: Users,
    },
  ];

  const [taskOpen, setTaskOpen] = useState(false);
  return (
    <AppLayout
      username={username}
      onLogout={onLogout}
      activeSection={activeSection}
      onNavigate={handleNavigate}
      allowedSectionIds={allowedSectionIds}
      onOpenDetail={handleOpenDetail}
    >
      {taskOpen && (
        <TaskDialog
          onClose={() => setTaskOpen(false)}
          onAdd={(task) => {
            setTasks((prev) => [task, ...prev]);
            toast.success("Görev eklendi");
          }}
        />
      )}
      <div className="flex w-full flex-col px-1 pb-1.5 pt-0.5 lg:h-full">
        <Suspense fallback={<SectionFallback />}>
          <div className="contents">
            {activeSection === "overview" ? (
              <div className="overview animate-in fade-in duration-500">
                <WelcomeHeader
                  now={now}
                  username={username}
                  onAddTask={() => setTaskOpen(true)}
                  onCreateScreening={
                    canAccess("screenings")
                      ? () => handleCreateScreeningFromCalendar(todayIso())
                      : undefined
                  }
                  layoutEditMode={layoutEditMode}
                  onToggleLayout={() => setLayoutEditMode((v) => !v)}
                />

                <div
                  {...sectionDragProps("kpis")}
                  style={{ order: sectionOrder.indexOf("kpis") }}
                  className={cn(
                    "relative overview-stats",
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
                        className="overview-stat"
                        disabled={!canAccess(kpi.id)}
                      >
                        <span className="stat-icon">
                          <KpiIcon size={21} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                            {kpi.label}
                          </span>
                          <span className="stat-reading">
                            <strong>{kpi.value}</strong>
                            <span>{kpi.sub}</span>
                          </span>
                        </span>
                        <ArrowUpRight className="stat-link" size={15} />
                      </button>
                    );
                  })}
                </div>

                {/* Saha programı ve grafikler */}
                <div
                  {...sectionDragProps("charts")}
                  style={{ order: sectionOrder.indexOf("charts") }}
                  className={cn(
                    "relative overview-row overview-main",
                    layoutEditMode &&
                      "rounded-3xl outline-2 outline-dashed outline-blue-600/40 dark:outline-blue-400/40",
                    dragOverSection === "charts" &&
                      "outline-blue-600 dark:outline-blue-300",
                  )}
                >
                  {renderSectionToolbar("charts")}
                  <AgendaCard
                    screenings={allScreenings}
                    now={todayKey + "T" + now.toTimeString().slice(0, 5)}
                    onOpen={
                      canAccess("screenings")
                        ? (id) => handleOpenDetail("screenings", id)
                        : undefined
                    }
                    onCalendar={
                      canAccess("calendar")
                        ? () => handleNavigate("calendar")
                        : undefined
                    }
                  />
                  <ActivityChart screenings={allScreenings} now={now} />
                </div>

                {/* Görevler + ekip */}
                <div
                  {...sectionDragProps("tasks")}
                  style={{ order: sectionOrder.indexOf("tasks") }}
                  className={cn(
                    "relative overview-row overview-bottom",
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
                    onOpenMember={
                      canAccess("team")
                        ? (id) => handleOpenDetail("team", id)
                        : undefined
                    }
                  />
                </div>
              </div>
            ) : activeSection === "companies" ? (
              <CompaniesPage
                onCreateOffer={
                  !allowedSectionIds || allowedSectionIds.includes("offers")
                    ? (id) => {
                        setOfferCompanyId(id);
                        handleNavigate("offers");
                      }
                    : undefined
                }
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
                initialCompanyId={offerCompanyId}
                onCreateConsumed={() => setOfferCompanyId(null)}
                onConvert={
                  !allowedSectionIds || allowedSectionIds.includes("screenings")
                    ? (offer) => {
                        setScreeningCreateRequest({
                          date: todayIso(),
                          offer,
                          nonce: nextNonce(),
                        });
                        handleNavigate("screenings");
                      }
                    : undefined
                }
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
                onCreateConsumed={() => setScreeningCreateRequest(null)}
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
                onOpenScreening={
                  canAccess("screenings")
                    ? (id) => handleOpenDetail("screenings", id)
                    : undefined
                }
                onCreateScreening={
                  canAccess("screenings")
                    ? handleCreateScreeningFromCalendar
                    : undefined
                }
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
            ) : activeSection === "spreadsheet" ? (
              <SpreadsheetPage />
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
