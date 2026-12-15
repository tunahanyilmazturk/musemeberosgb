import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import {
  ORGANIZATION_STORAGE_KEY,
  defaultOrganization,
  loadSettings,
  saveSettings,
  type OrganizationSettings as OrganizationSettingsType,
} from "@/features/settings/data/settings-data";

const sectorOptions = [
  "İnşaat",
  "Üretim",
  "Sağlık",
  "Lojistik",
  "Perakende",
  "Diğer",
];

export function OrganizationSettings() {
  const [form, setForm] = useState<OrganizationSettingsType>(() =>
    loadSettings(ORGANIZATION_STORAGE_KEY, defaultOrganization),
  );

  function update(key: keyof OrganizationSettingsType, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(ORGANIZATION_STORAGE_KEY, form);
    toast.success("Organizasyon ayarları kaydedildi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Organizasyon</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Firmanızın ve şubenizin temel bilgilerini düzenleyin.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField label="Firma adı" htmlFor="settings-company">
            <Input
              id="settings-company"
              value={form.company}
              onChange={(event) => update("company", event.target.value)}
              placeholder="Firma unvanı"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Sektör" htmlFor="settings-sector">
            <select
              id="settings-sector"
              value={form.sector}
              onChange={(event) => update("sector", event.target.value)}
              className={settingsSelectClass}
            >
              {sectorOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </SettingsField>

          <SettingsField label="Vergi numarası" htmlFor="settings-tax-no">
            <Input
              id="settings-tax-no"
              inputMode="numeric"
              value={form.taxNo}
              onChange={(event) => update("taxNo", event.target.value)}
              placeholder="10 haneli vergi numarası"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField label="Çalışan sayısı" htmlFor="settings-employees">
            <Input
              id="settings-employees"
              inputMode="numeric"
              value={form.employeeCount}
              onChange={(event) => update("employeeCount", event.target.value)}
              placeholder="248"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField
            label="Şube adresi"
            htmlFor="settings-address"
            className="sm:col-span-2"
          >
            <textarea
              id="settings-address"
              rows={3}
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              placeholder="Şubenin açık adresi"
              className={settingsTextareaClass}
            />
          </SettingsField>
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
    </div>
  );
}
