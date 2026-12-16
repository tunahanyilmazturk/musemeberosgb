import {
  Bell,
  Building2,
  Database,
  FileText,
  FlaskConical,
  Landmark,
  Lock,
  Palette,
  ShieldCheck,
  Stethoscope,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type SettingsTabId =
  | "profile"
  | "appearance"
  | "notifications"
  | "security"
  | "organization"
  | "permissions"
  | "companies"
  | "offers"
  | "screenings"
  | "tests"
  | "equipment"
  | "data";

const tabs: { id: SettingsTabId; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profil", icon: User },
  { id: "appearance", label: "Görünüm", icon: Palette },
  { id: "notifications", label: "Bildirimler", icon: Bell },
  { id: "security", label: "Güvenlik", icon: Lock },
  { id: "organization", label: "Kurum Bilgileri", icon: Landmark },
  { id: "permissions", label: "Yetki Yönetimi", icon: ShieldCheck },
  { id: "companies", label: "Firmalar", icon: Building2 },
  { id: "offers", label: "Teklifler", icon: FileText },
  { id: "screenings", label: "Taramalar", icon: Stethoscope },
  { id: "tests", label: "Testler", icon: FlaskConical },
  { id: "equipment", label: "Ekipmanlar", icon: Wrench },
  { id: "data", label: "Veri", icon: Database },
];

export function SettingsTabs({
  activeTab,
  onChange,
}: {
  activeTab: SettingsTabId;
  onChange: (id: SettingsTabId) => void;
}) {
  return (
    <div
      className="flex gap-1 overflow-x-auto pb-1 lg:w-52 lg:shrink-0 lg:flex-col lg:overflow-visible lg:rounded-3xl lg:border lg:border-neutral-200 lg:bg-white lg:p-2 lg:pb-2 dark:lg:border-white/10 dark:lg:bg-neutral-900"
      role="tablist"
      aria-label="Ayar kategorileri"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
              isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white",
            )}
          >
            <tab.icon className="size-4 shrink-0" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
