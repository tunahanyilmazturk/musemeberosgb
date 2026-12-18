import { useState, type ReactNode } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Toaster } from "sonner";

import { useTheme } from "@/app/providers/theme-context";
import { MobileBottomBar } from "@/features/dashboard/components/MobileBottomBar";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { Topbar } from "@/features/dashboard/components/Topbar";
import { sections } from "@/features/dashboard/data/dashboard-data";
import type { DetailNavigationRequest } from "@/lib/detail-navigation";
import { cn } from "@/lib/utils";

export function AppLayout({
  username,
  onLogout,
  activeSection,
  onNavigate,
  allowedSectionIds,
  onOpenDetail,
  children,
}: {
  username: string;
  onLogout: () => void;
  activeSection: string;
  onNavigate: (id: string) => void;
  allowedSectionIds?: string[] | null;
  onOpenDetail?: DetailNavigationRequest;
  children: ReactNode;
}) {
  const { isDark, sidebarCollapsedDefault, sidebarWidth } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    sidebarCollapsedDefault,
  );
  const [prevCollapsedDefault, setPrevCollapsedDefault] = useState(
    sidebarCollapsedDefault,
  );
  if (prevCollapsedDefault !== sidebarCollapsedDefault) {
    setPrevCollapsedDefault(sidebarCollapsedDefault);
    setSidebarCollapsed(sidebarCollapsedDefault);
  }

  const activeLabel =
    sections.find((section) => section.id === activeSection)?.label ??
    sections[0].label;

  function navigate(id: string) {
    onNavigate(id);
    setMenuOpen(false);
  }

  return (
    <div
      className={cn(
        "flex h-dvh overflow-hidden bg-neutral-100 text-neutral-900 dark:bg-neutral-950 dark:text-white",
        (activeSection === "overview" ||
          activeSection === "calendar" ||
          activeSection === "offers" ||
          activeSection === "screenings" ||
          ["companies", "tests", "team", "equipment", "statistics"].includes(
            activeSection,
          )) &&
          "overview-shell",
      )}
    >
      {/* Masaüstü yan menü: geniş modda tam boy panel, dar modda yüzen dock */}
      <aside
        className={cn(
          "relative z-40 hidden shrink-0 p-2 transition-all duration-300 lg:flex",
          sidebarCollapsed
            ? "w-[96px]"
            : sidebarWidth === "dar"
              ? "w-[200px]"
              : "w-[240px]",
        )}
      >
        <div className="relative flex-1 rounded-[28px] border border-neutral-200 bg-white shadow-xl shadow-neutral-900/5 transition-all duration-300 dark:border-white/10 dark:bg-neutral-900 dark:shadow-black/30">
          <Sidebar
            activeSection={activeSection}
            onNavigate={navigate}
            username={username}
            onLogout={onLogout}
            collapsed={sidebarCollapsed}
            allowedSectionIds={allowedSectionIds}
          />

          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={
              sidebarCollapsed
                ? "Kenar çubuğunu genişlet"
                : "Kenar çubuğunu daralt"
            }
            aria-expanded={!sidebarCollapsed}
            className="group absolute -right-3.5 top-1/2 z-50 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 shadow-md transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/50 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300 dark:focus-visible:ring-blue-300/60"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="size-4 transition-transform group-hover:translate-x-px" />
            ) : (
              <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-px" />
            )}
            <span className="pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-white dark:text-neutral-900">
              {sidebarCollapsed ? "Genişlet" : "Daralt"}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobil çekmece menü */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-neutral-950/50 backdrop-blur-sm"
          />
          <div className="animate-in slide-in-from-left absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-neutral-200 bg-white duration-300 dark:border-white/10 dark:bg-neutral-900">
            <Sidebar
              activeSection={activeSection}
              onNavigate={navigate}
              username={username}
              onLogout={onLogout}
              onClose={() => setMenuOpen(false)}
              allowedSectionIds={allowedSectionIds}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 min-h-0 flex-1 flex-col gap-2 p-2">
        <Topbar
          activeLabel={activeLabel}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenDetail={onOpenDetail}
          onLogout={onLogout}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        <div aria-hidden="true" className="h-[4.75rem] shrink-0 lg:hidden" />
      </div>

      <MobileBottomBar
        activeSection={activeSection}
        onNavigate={onNavigate}
        onOpenMenu={() => setMenuOpen(true)}
        allowedSectionIds={allowedSectionIds}
      />

      <Toaster
        richColors
        position="top-center"
        theme={isDark ? "dark" : "light"}
      />
    </div>
  );
}
