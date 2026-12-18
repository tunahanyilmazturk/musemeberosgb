import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  SettingsRow,
  ToggleSwitch,
  settingsSelectClass,
  settingsInputClass,
} from "@/features/settings/components/SettingsControls";
import {
  SCREENINGS_SETTINGS_KEY,
  defaultScreeningsSettings,
  loadSettings,
  saveSettings,
  type ScreeningsSettings as ScreeningsSettingsType,
} from "@/features/settings/data/settings-data";

export function ScreeningsSettings() {
  const [form, setForm] = useState<ScreeningsSettingsType>(() =>
    loadSettings(SCREENINGS_SETTINGS_KEY, defaultScreeningsSettings),
  );

  function update(key: keyof ScreeningsSettingsType, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(SCREENINGS_SETTINGS_KEY, form);
    toast.success("Tarama ayarları kaydedildi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Tarama Ayarları</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Taramalar modülünün varsayılan süre ve kapasite tercihlerini yönetin.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField
            label="Varsayılan tarama süresi (dakika)"
            htmlFor="settings-screening-duration"
          >
            <Input
              id="settings-screening-duration"
              inputMode="numeric"
              value={form.defaultDuration}
              onChange={(event) =>
                update("defaultDuration", event.target.value)
              }
              placeholder="120"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField
            label="Günlük kapasite (kişi)"
            htmlFor="settings-screening-capacity"
          >
            <Input
              id="settings-screening-capacity"
              inputMode="numeric"
              value={form.dailyCapacity}
              onChange={(event) => update("dailyCapacity", event.target.value)}
              placeholder="60"
              className={settingsInputClass}
            />
          </SettingsField>
        </div>

        <div className="mt-4">
          <SettingsField
            label="İstatistiklerde başlangıç dönemi"
            htmlFor="stats-range"
          >
            <select
              className={settingsSelectClass}
              id="stats-range"
              value={form.statsRange ?? "6A"}
              onChange={(e) => update("statsRange", e.target.value)}
            >
              <option value="6A">Son 6 ay</option>
              <option value="12A">Son 12 ay</option>
            </select>
          </SettingsField>
        </div>
        <div className="mt-5">
          <SettingsRow
            title="Otomatik ekip atama"
            description="Uygun ekipler yeni taramalara otomatik önerilir."
          >
            <ToggleSwitch
              label="Otomatik ekip atama"
              checked={form.autoAssignTeam}
              onChange={(value) => update("autoAssignTeam", value)}
            />
          </SettingsRow>
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Kaydet
          </Button>
        </div>
      </form>

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Varsayılan tarama süresi yeni tarama formunda önceden doldurulur.
      </p>
    </div>
  );
}
