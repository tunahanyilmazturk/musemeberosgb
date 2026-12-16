import { useMemo, useState } from "react";

import { Building2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  SettingsRow,
  ToggleSwitch,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import {
  loadCompanies,
  loadCompanySectors,
  saveCompanySectors,
} from "@/features/companies/data/companies-data";
import { CategoryManager } from "@/features/settings/components/CategoryManager";
import {
  COMPANIES_SETTINGS_KEY,
  defaultCompaniesSettings,
  loadSettings,
  saveSettings,
  type CompaniesSettings as CompaniesSettingsType,
} from "@/features/settings/data/settings-data";
import { cn } from "@/lib/utils";

export function CompaniesSettings() {
  const [form, setForm] = useState<CompaniesSettingsType>(() =>
    loadSettings(COMPANIES_SETTINGS_KEY, defaultCompaniesSettings),
  );

  function update(key: keyof CompaniesSettingsType, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(COMPANIES_SETTINGS_KEY, form);
    toast.success("Firma ayarları kaydedildi");
  }

  const [sectors, setSectors] = useState(loadCompanySectors);
  const sectorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    loadCompanies().forEach((company) => {
      counts[company.sector] = (counts[company.sector] ?? 0) + 1;
    });
    return counts;
  }, []);

  function handleSectorsSave(next: string[]) {
    setSectors(next);
    saveCompanySectors(next);
    toast.success("Sektörler güncellendi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Firma Ayarları</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Firmalar modülünün varsayılan davranışlarını yönetin.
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
            label="Yeni firmada varsayılan durum"
            htmlFor="settings-company-default-status"
          >
            <select
              id="settings-company-default-status"
              value={form.defaultStatus}
              onChange={(event) => update("defaultStatus", event.target.value)}
              className={settingsSelectClass}
            >
              <option value="aktif">Aktif</option>
              <option value="teklif">Teklif Aşamasında</option>
              <option value="pasif">Pasif</option>
            </select>
          </SettingsField>

          <SettingsField
            label="Teklif geçerlilik süresi (gün)"
            htmlFor="settings-offer-validity"
          >
            <Input
              id="settings-offer-validity"
              inputMode="numeric"
              value={form.offerValidityDays}
              onChange={(event) =>
                update("offerValidityDays", event.target.value)
              }
              placeholder="30"
              className={settingsInputClass}
            />
          </SettingsField>

          <SettingsField
            label="Varsayılan liste görünümü"
            htmlFor="settings-default-view"
          >
            <select
              id="settings-default-view"
              value={form.defaultView}
              onChange={(event) => update("defaultView", event.target.value)}
              className={settingsSelectClass}
            >
              <option value="grid">Kart Görünümü</option>
              <option value="list">Liste Görünümü</option>
            </select>
          </SettingsField>

          <SettingsField
            label="Tarama hatırlatma süresi (gün önce)"
            htmlFor="settings-reminder-days"
          >
            <Input
              id="settings-reminder-days"
              inputMode="numeric"
              value={form.reminderDays}
              onChange={(event) => update("reminderDays", event.target.value)}
              placeholder="7"
              className={settingsInputClass}
            />
          </SettingsField>
        </div>

        <div className="mt-5">
          <SettingsRow
            title="Karşılama e-postası"
            description="Yeni firma eklendiğinde yetkiliye tanıtım e-postası gönderilir."
          >
            <ToggleSwitch
              label="Karşılama e-postası"
              checked={form.welcomeEmail}
              onChange={(value) => update("welcomeEmail", value)}
            />
          </SettingsRow>

          <SettingsRow
            title="Pasif firmaları gizle"
            description="Pasif durumdaki firmalar liste görünümünde varsayılan olarak gösterilmez."
          >
            <ToggleSwitch
              label="Pasif firmaları gizle"
              checked={form.hidePassive}
              onChange={(value) => update("hidePassive", value)}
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

      <div className="mt-6">
        <CategoryManager
          title="Sektörler"
          description="Firma formlarında ve filtrelerde kullanılan sektörler"
          icon={<Building2 className="size-4" />}
          categories={sectors}
          counts={sectorCounts}
          addPlaceholder="Yeni sektör adı"
          onSave={handleSectorsSave}
        />
      </div>

      <p
        className={cn(
          "mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400",
        )}
      >
        Varsayılan durum, yeni firma formunda önceden seçili gelir. Teklif
        geçerlilik ve hatırlatma süreleri Teklifler ve Taramalar modüllerinde
        kullanılacaktır.
      </p>
    </div>
  );
}
