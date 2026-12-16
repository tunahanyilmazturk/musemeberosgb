import { useMemo, useState } from "react";

import { Wrench } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  SettingsRow,
  ToggleSwitch,
  settingsInputClass,
} from "@/features/settings/components/SettingsControls";
import {
  loadEquipment,
  loadEquipmentCategories,
  saveEquipmentCategories,
} from "@/features/equipment/data/equipment-data";
import { CategoryManager } from "@/features/settings/components/CategoryManager";
import {
  EQUIPMENT_SETTINGS_KEY,
  defaultEquipmentSettings,
  loadSettings,
  saveSettings,
  type EquipmentSettings as EquipmentSettingsType,
} from "@/features/settings/data/settings-data";

export function EquipmentSettings() {
  const [form, setForm] = useState<EquipmentSettingsType>(() =>
    loadSettings(EQUIPMENT_SETTINGS_KEY, defaultEquipmentSettings),
  );

  function update(key: keyof EquipmentSettingsType, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(EQUIPMENT_SETTINGS_KEY, form);
    toast.success("Ekipman ayarları kaydedildi");
  }

  const [categories, setCategories] = useState(loadEquipmentCategories);
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    loadEquipment().forEach((item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    });
    return counts;
  }, []);

  function handleCategoriesSave(next: string[]) {
    setCategories(next);
    saveEquipmentCategories(next);
    toast.success("Ekipman kategorileri güncellendi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Ekipman Ayarları</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Kalibrasyon ve bakım hatırlatma tercihlerinizi yönetin.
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
            label="Kalibrasyon hatırlatma süresi (gün önce)"
            htmlFor="settings-calibration-reminder"
          >
            <Input
              id="settings-calibration-reminder"
              inputMode="numeric"
              value={form.calibrationReminderDays}
              onChange={(event) =>
                update("calibrationReminderDays", event.target.value)
              }
              placeholder="30"
              className={settingsInputClass}
            />
          </SettingsField>
        </div>

        <div className="mt-5">
          <SettingsRow
            title="Bakım uyarıları"
            description="Bakım zamanı gelen ekipmanlar için uyarı gösterilir."
          >
            <ToggleSwitch
              label="Bakım uyarıları"
              checked={form.maintenanceAlerts}
              onChange={(value) => update("maintenanceAlerts", value)}
            />
          </SettingsRow>

          <SettingsRow
            title="Yedek parça stoğu uyarıları"
            description="Kritik yedek parça stoğu azaldığında uyarı gösterilir."
          >
            <ToggleSwitch
              label="Yedek parça stoğu uyarıları"
              checked={form.sparePartAlerts}
              onChange={(value) => update("sparePartAlerts", value)}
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
          title="Ekipman Kategorileri"
          description="Ekipman formlarında ve filtrelerde kullanılan kategoriler"
          icon={<Wrench className="size-4" />}
          categories={categories}
          counts={categoryCounts}
          addPlaceholder="Yeni kategori adı"
          onSave={handleCategoriesSave}
        />
      </div>

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Kalibrasyon hatırlatma süresi Ekipmanlar listesinde "Yaklaşıyor" etiketi
        olarak uygulanır.
      </p>
    </div>
  );
}
