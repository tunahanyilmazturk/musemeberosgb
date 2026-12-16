import { useState } from "react";

import {
  SettingsRow,
  ToggleSwitch,
} from "@/features/settings/components/SettingsControls";
import {
  NOTIFICATIONS_STORAGE_KEY,
  defaultNotifications,
  loadSettings,
  saveSettings,
  type NotificationSettings as NotificationSettingsType,
} from "@/features/settings/data/settings-data";

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsType>(() =>
    loadSettings(NOTIFICATIONS_STORAGE_KEY, defaultNotifications),
  );

  function update(key: keyof NotificationSettingsType, value: boolean) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSettings(NOTIFICATIONS_STORAGE_KEY, next);
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Bildirimler</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Hangi bildirimleri almak istediğinizi seçin. Değişiklikler anında
        kaydedilir.
      </p>

      <div className="mt-4">
        <SettingsRow
          title="E-posta bildirimleri"
          description="Denetim ve eğitim özetleri e-posta ile gönderilir."
        >
          <ToggleSwitch
            label="E-posta bildirimleri"
            checked={settings.email}
            onChange={(value) => update("email", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Anlık bildirimler"
          description="Uygulama içi ve mobil anlık bildirimler gönderilir."
        >
          <ToggleSwitch
            label="Anlık bildirimler"
            checked={settings.push}
            onChange={(value) => update("push", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Haftalık rapor"
          description="Her pazartesi özet rapor e-posta adresinize gönderilir."
        >
          <ToggleSwitch
            label="Haftalık rapor"
            checked={settings.weeklyReport}
            onChange={(value) => update("weeklyReport", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Denetim hatırlatmaları"
          description="Yaklaşan denetimlerden bir gün önce hatırlatılırsınız."
        >
          <ToggleSwitch
            label="Denetim hatırlatmaları"
            checked={settings.inspectionReminders}
            onChange={(value) => update("inspectionReminders", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Risk uyarıları"
          description="Yeni kritik risk tespit edildiğinde anında bildirilirsiniz."
        >
          <ToggleSwitch
            label="Risk uyarıları"
            checked={settings.riskAlerts}
            onChange={(value) => update("riskAlerts", value)}
          />
        </SettingsRow>
      </div>

      <h3 className="mt-6 text-sm font-semibold">Bildirim Kategorileri</h3>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
        Üstbardaki bildirim panelinde hangi konuların görüneceğini seçin.
      </p>
      <div className="mt-2">
        <SettingsRow
          title="Tarama bildirimleri"
          description="Gecikmiş ve bugün yapılacak taramalar hakkında uyarılar."
        >
          <ToggleSwitch
            label="Tarama bildirimleri"
            checked={settings.screenings}
            onChange={(value) => update("screenings", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Kalibrasyon bildirimleri"
          description="Kalibrasyonu yaklaşan veya gecikmiş ekipmanlar hakkında uyarılar."
        >
          <ToggleSwitch
            label="Kalibrasyon bildirimleri"
            checked={settings.calibration}
            onChange={(value) => update("calibration", value)}
          />
        </SettingsRow>

        <SettingsRow
          title="Teklif bildirimleri"
          description="Süresi dolmuş ve onayı uzun süredir bekleyen teklifler hakkında uyarılar."
        >
          <ToggleSwitch
            label="Teklif bildirimleri"
            checked={settings.offers}
            onChange={(value) => update("offers", value)}
          />
        </SettingsRow>
      </div>
    </div>
  );
}
