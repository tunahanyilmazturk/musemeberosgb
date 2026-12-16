import { useState } from "react";

import { AppearanceSettings } from "@/features/settings/components/AppearanceSettings";
import { CompaniesSettings } from "@/features/settings/components/CompaniesSettings";
import { EquipmentSettings } from "@/features/settings/components/EquipmentSettings";
import { OffersSettings } from "@/features/settings/components/OffersSettings";
import { ScreeningsSettings } from "@/features/settings/components/ScreeningsSettings";
import { TestsSettings } from "@/features/settings/components/TestsSettings";
import { DataSettings } from "@/features/settings/components/DataSettings";
import { NotificationSettings } from "@/features/settings/components/NotificationSettings";
import { OrganizationSettings } from "@/features/settings/components/OrganizationSettings";
import { PermissionsSettings } from "@/features/settings/components/PermissionsSettings";
import { ProfileSettings } from "@/features/settings/components/ProfileSettings";
import { SecuritySettings } from "@/features/settings/components/SecuritySettings";
import {
  SettingsTabs,
  type SettingsTabId,
} from "@/features/settings/components/SettingsTabs";
import { cardClass } from "@/features/dashboard/dashboard.styles";
import { cn } from "@/lib/utils";

export function SettingsPage({ username }: { username: string }) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>("profile");

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-4 duration-500 lg:min-h-0 lg:flex-1">
      <div className="shrink-0">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          Ayarlar
        </h1>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
          Profil, görünüm, bildirim ve güvenlik tercihlerinizi yönetin.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row">
        <SettingsTabs activeTab={activeTab} onChange={setActiveTab} />

        <section
          className={cn(cardClass, "min-h-0 flex-1 overflow-y-auto p-4 sm:p-5")}
        >
          {activeTab === "profile" ? (
            <ProfileSettings username={username} />
          ) : activeTab === "appearance" ? (
            <AppearanceSettings />
          ) : activeTab === "notifications" ? (
            <NotificationSettings />
          ) : activeTab === "security" ? (
            <SecuritySettings />
          ) : activeTab === "organization" ? (
            <OrganizationSettings />
          ) : activeTab === "permissions" ? (
            <PermissionsSettings />
          ) : activeTab === "companies" ? (
            <CompaniesSettings />
          ) : activeTab === "offers" ? (
            <OffersSettings />
          ) : activeTab === "screenings" ? (
            <ScreeningsSettings />
          ) : activeTab === "tests" ? (
            <TestsSettings />
          ) : activeTab === "equipment" ? (
            <EquipmentSettings />
          ) : (
            <DataSettings />
          )}
        </section>
      </div>
    </div>
  );
}
